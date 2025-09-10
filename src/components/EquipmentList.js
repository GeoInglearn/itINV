import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Monitor, User, Calendar, AlertTriangle, CheckCircle, XCircle, Edit, Trash2, Hash, FileUp, FileDown, Tag, Box, Briefcase, History, ChevronLeft, ChevronRight, Minus, Plus, ChevronDown, ChevronUp } from 'lucide-react';
import { formatDate, isRenewalSoon, getStatusColor, calculateRenewalDate } from '../utils/helpers';
import * as XLSX from 'xlsx';
import EquipmentHistoryModal from './EquipmentHistoryModal';

const EquipmentList = ({ equipments = [], onUpdateEquipment = () => {}, onDeleteEquipment = () => {}, onImportEquipments = () => {}, ownershipHistory = [], onAddOwnershipHistoryEntry = () => {} }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [renewalFilter, setRenewalFilter] = useState('all');
  const [brandFilter, setBrandFilter] = useState('all');
  const [modelFilter, setModelFilter] = useState('all');
  const [responsibleUserFilter, setResponsibleUserFilter] = useState('all');
  const [editingEquipmentId, setEditingEquipmentId] = useState(null);
  const [editedEquipment, setEditedEquipment] = useState({});
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [selectedEquipmentForHistory, setSelectedEquipmentForHistory] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10); // Display 10 items per page
  const [isFilterExpanded, setIsFilterExpanded] = useState(true);
  const [isSearchExpanded, setIsSearchExpanded] = useState(true); // New state for search bar

  const allBrands = [...new Set(equipments.map(eq => eq.brand))];
  const allModels = [...new Set(equipments.map(eq => eq.model))];
  const allResponsibleUsers = [...new Set(equipments.map(eq => eq.responsibleUser))];

  const filteredEquipments = equipments.filter(equipment => {
    const matchesSearch = equipment.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         equipment.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         equipment.responsibleUser.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         equipment.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         equipment.serialNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         equipment.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         equipment.model.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || equipment.status === statusFilter;
    
    const isExpired = new Date(equipment.renewalDate) < new Date();
    const matchesRenewal = renewalFilter === 'all' || 
                          (renewalFilter === 'soon' && isRenewalSoon(equipment.renewalDate) && !isExpired) ||
                          (renewalFilter === 'expired' && isExpired);

    const matchesBrand = brandFilter === 'all' || equipment.brand === brandFilter;
    const matchesModel = modelFilter === 'all' || equipment.model === modelFilter;
    const matchesResponsibleUser = responsibleUserFilter === 'all' || equipment.responsibleUser === responsibleUserFilter;
    
    return matchesSearch && matchesStatus && matchesRenewal && matchesBrand && matchesModel && matchesResponsibleUser;
  });

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredEquipments.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredEquipments.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const handleStatusChange = (equipmentId, newStatus) => {
    onUpdateEquipment(equipmentId, { status: newStatus });
  };

  const handleEditClick = (equipment) => {
    setEditingEquipmentId(equipment.id);
    setEditedEquipment({ ...equipment });
  };

  const handleSaveEdit = () => {
    const originalEquipment = equipments.find(eq => eq.id === editingEquipmentId);
    const updatedEquipment = { ...editedEquipment };

    // Recalculate renewal date if purchase date changed
    if (editedEquipment.purchaseDate !== originalEquipment.purchaseDate) {
      updatedEquipment.renewalDate = calculateRenewalDate(editedEquipment.purchaseDate);
    }

    // Add history entry if user or responsibleUser changed
    if (originalEquipment.user !== updatedEquipment.user || originalEquipment.responsibleUser !== updatedEquipment.responsibleUser) {
      onAddOwnershipHistoryEntry(originalEquipment.serialNumber, {
        oldUser: originalEquipment.user,
        newUser: updatedEquipment.user,
        oldResponsibleUser: originalEquipment.responsibleUser,
        newResponsibleUser: updatedEquipment.responsibleUser,
        changeDate: new Date().toISOString().split('T')[0],
        reason: 'Actualización de datos del equipo' // Default reason
      });
    }

    onUpdateEquipment(editingEquipmentId, updatedEquipment);
    setEditingEquipmentId(null);
    setEditedEquipment({});
  };

  const handleCancelEdit = () => {
    setEditingEquipmentId(null);
    setEditedEquipment({});
  };

  const handleEditedInputChange = (field, value) => {
    setEditedEquipment(prev => ({ ...prev, [field]: value }));
  };

  const handleExport = () => {
    const dataToExport = equipments.map(({ createdAt, ...rest }) => ({
      ...rest,
      purchaseDate: formatDate(rest.purchaseDate),
      renewalDate: formatDate(rest.renewalDate),
    }));
    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Equipos");
    XLSX.writeFile(wb, "inventario_equipos.xlsx");
  };

  const handleImport = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const json = XLSX.utils.sheet_to_json(worksheet);
        
        const importedEquipments = json.map(item => ({
          id: item.id || '', // Assuming ID might be in import, otherwise will be generated
          name: item.name || '',
          user: item.user || '',
          responsibleUser: item.responsibleUser || '',
          status: item.status || 'activo',
          purchaseDate: item.purchaseDate ? new Date(item.purchaseDate).toISOString().split('T')[0] : '',
          renewalDate: item.renewalDate ? new Date(item.renewalDate).toISOString().split('T')[0] : '',
          serialNumber: item.serialNumber || '',
          brand: item.brand || '',
          model: item.model || '',
          createdAt: new Date()
        }));
        onImportEquipments(importedEquipments);
      };
      reader.readAsArrayBuffer(file);
    }
  };

  const openHistoryModal = (equipment) => {
    setSelectedEquipmentForHistory(equipment);
    setIsHistoryModalOpen(true);
  };

  const closeHistoryModal = () => {
    setIsHistoryModalOpen(false);
    setSelectedEquipmentForHistory(null);
  };

  if (equipments.length === 0) {
    return (
      <motion.div 
        className="bg-gradient-to-br from-white/90 to-gray-50/80 backdrop-blur-xl border border-gray-200/50 rounded-3xl p-12 text-center shadow-xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Monitor className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-gray-800 mb-2">No hay equipos registrados</h3>
        <p className="text-gray-500">Agrega tu primer equipo para comenzar a gestionar el inventario.</p>
        <div className="mt-6">
          <label htmlFor="import-excel" className="cursor-pointer px-6 py-3 rounded-xl font-semibold text-sm bg-green-500 text-white hover:bg-green-600 transition-all duration-300 flex items-center justify-center gap-2">
            <FileUp className="w-5 h-5" /> Importar desde Excel
            <input id="import-excel" type="file" accept=".xlsx, .xls" onChange={handleImport} className="hidden" />
          </label>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <motion.div 
        className="bg-gradient-to-br from-white/90 to-gray-50/80 backdrop-blur-xl border border-gray-200/50 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center justify-between mb-4 cursor-pointer" onClick={() => setIsSearchExpanded(!isSearchExpanded)}>
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <Search className="w-6 h-6 text-blue-600" />
            {isSearchExpanded ? 'Búsqueda Rápida' : 'Mostrar Búsqueda'}
          </h2>
          <motion.button
            className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            {isSearchExpanded ? <ChevronUp className="w-5 h-5 text-gray-600" /> : <ChevronDown className="w-5 h-5 text-gray-600" />}
          </motion.button>
        </div>
        <AnimatePresence>
          {isSearchExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden pt-4 border-t border-gray-200/50"
            >
              <div className="relative mt-4">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Buscar por nombre, usuario, ID, serie, marca, modelo o responsable..."
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all duration-300"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Filters and Import/Export */}
      <motion.div 
        className="bg-gradient-to-br from-white/90 to-gray-50/80 backdrop-blur-xl border border-gray-200/50 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center justify-between mb-4 cursor-pointer" onClick={() => setIsFilterExpanded(!isFilterExpanded)}>
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <Filter className="w-6 h-6 text-blue-600" />
            {isFilterExpanded ? 'Filtros Avanzados' : 'Mostrar Filtros'}
          </h2>
          <motion.button
            className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            {isFilterExpanded ? <ChevronUp className="w-5 h-5 text-gray-600" /> : <ChevronDown className="w-5 h-5 text-gray-600" />}
          </motion.button>
        </div>

        <AnimatePresence>
          {isFilterExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden pt-4 border-t border-gray-200/50"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 flex-wrap">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all duration-300"
                >
                  <option value="all">Todos los estados</option>
                  <option value="activo">Activos</option>
                  <option value="de baja">De baja</option>
                </select>

                <select
                  value={renewalFilter}
                  onChange={(e) => setRenewalFilter(e.target.value)}
                  className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all duration-300"
                >
                  <option value="all">Todas las renovaciones</option>
                  <option value="soon">Próximas a vencer</option>
                  <option value="expired">Vencidas</option>
                </select>

                <select
                  value={brandFilter}
                  onChange={(e) => setBrandFilter(e.target.value)}
                  className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all duration-300"
                >
                  <option value="all">Todas las marcas</option>
                  {[...new Set(equipments.map(eq => eq.brand))].map(brand => <option key={brand} value={brand}>{brand}</option>)}
                </select>

                <select
                  value={modelFilter}
                  onChange={(e) => setModelFilter(e.target.value)}
                  className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all duration-300"
                >
                  <option value="all">Todos los modelos</option>
                  {[...new Set(equipments.map(eq => eq.model))].map(model => <option key={model} value={model}>{model}</option>)}
                </select>

                <select
                  value={responsibleUserFilter}
                  onChange={(e) => setResponsibleUserFilter(e.target.value)}
                  className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all duration-300"
                >
                  <option value="all">Todos los responsables</option>
                  {[...new Set(equipments.map(eq => eq.responsibleUser))].map(user => <option key={user} value={user}>{user}</option>)}
                </select>

                <motion.button
                  onClick={handleExport}
                  className="px-4 py-2 rounded-xl font-medium text-sm bg-green-50 text-green-600 hover:bg-green-100 border border-green-200 transition-all duration-300 flex items-center justify-center gap-2"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <FileDown className="w-4 h-4" /> Exportar
                </motion.button>
                <label htmlFor="import-excel-btn" className="cursor-pointer px-4 py-2 rounded-xl font-medium text-sm bg-purple-50 text-purple-600 hover:bg-purple-100 border border-purple-200 transition-all duration-300 flex items-center justify-center gap-2">
                  <FileUp className="w-4 h-4" /> Importar
                  <input id="import-excel-btn" type="file" accept=".xlsx, .xls" onChange={handleImport} className="hidden" />
                </label>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <div className="grid gap-4">
        <AnimatePresence mode="popLayout">
          {currentItems.map((equipment, index) => (
            <motion.div
              key={equipment.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              className="bg-gradient-to-br from-white/90 to-gray-50/80 backdrop-blur-sm border border-gray-200/50 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300"
            >
              {editingEquipmentId === equipment.id ? (
                <div className="space-y-4">
                  <h3 className="text-lg font-bold text-gray-900">Editar Equipo: {equipment.name}</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Nombre</label>
                      <input
                        type="text"
                        value={editedEquipment.name || ''}
                        onChange={(e) => handleEditedInputChange('name', e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Usuario</label>
                      <input
                        type="text"
                        value={editedEquipment.user || ''}
                        onChange={(e) => handleEditedInputChange('user', e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Usuario Responsable</label>
                      <input
                        type="text"
                        value={editedEquipment.responsibleUser || ''}
                        onChange={(e) => handleEditedInputChange('responsibleUser', e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Fecha de Compra</label>
                      <input
                        type="date"
                        value={editedEquipment.purchaseDate || ''}
                        onChange={(e) => handleEditedInputChange('purchaseDate', e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Fecha de Renovación</label>
                      <input
                        type="date"
                        value={editedEquipment.renewalDate || ''}
                        onChange={(e) => handleEditedInputChange('renewalDate', e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Número de Serie</label>
                      <input
                        type="text"
                        value={editedEquipment.serialNumber || ''}
                        onChange={(e) => handleEditedInputChange('serialNumber', e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Marca</label>
                      <input
                        type="text"
                        value={editedEquipment.brand || ''}
                        onChange={(e) => handleEditedInputChange('brand', e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Modelo</label>
                      <input
                        type="text"
                        value={editedEquipment.model || ''}
                        onChange={(e) => handleEditedInputChange('model', e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Estado</label>
                      <select
                        value={editedEquipment.status || ''}
                        onChange={(e) => handleEditedInputChange('status', e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      >
                        <option value="activo">Activo</option>
                        <option value="de baja">De Baja</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex justify-end gap-3 mt-4">
                    <motion.button
                      onClick={handleCancelEdit}
                      className="px-4 py-2 rounded-xl font-medium text-sm bg-gray-200 text-gray-700 hover:bg-gray-300 transition-all duration-300"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      Cancelar
                    </motion.button>
                    <motion.button
                      onClick={handleSaveEdit}
                      className="px-4 py-2 rounded-xl font-medium text-sm bg-blue-500 text-white hover:bg-blue-600 transition-all duration-300"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      Guardar
                    </motion.button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                  <div className="flex-1 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">{equipment.name}</h3>
                        <p className="text-sm text-gray-500 font-medium">ID: {equipment.id}</p>
                        <p className="text-sm text-gray-500 font-medium flex items-center gap-1">
                          <Hash className="w-4 h-4" /> {equipment.serialNumber}
                        </p>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <motion.div 
                          className={`px-3 py-1 rounded-full text-xs font-semibold text-white bg-gradient-to-r ${getStatusColor(equipment.status)}`}
                          whileHover={{ scale: 1.05 }}
                        >
                          {equipment.status === 'activo' ? (
                            <CheckCircle className="w-3 h-3 inline mr-1" />
                          ) : (
                            <XCircle className="w-3 h-3 inline mr-1" />
                          )}
                          {equipment.status.toUpperCase()}
                        </motion.div>
                        
                        {new Date(equipment.renewalDate) < new Date() && (
                          <motion.div 
                            className="px-2 py-1 bg-red-100 text-red-700 rounded-full"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ duration: 0.3 }}
                          >
                            <AlertTriangle className="w-3 h-3" />
                          </motion.div>
                        )}
                        {isRenewalSoon(equipment.renewalDate) && new Date(equipment.renewalDate) >= new Date() && (
                          <motion.div 
                            className="px-2 py-1 bg-amber-100 text-amber-700 rounded-full"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ duration: 0.3 }}
                          >
                            <AlertTriangle className="w-3 h-3" />
                          </motion.div>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">Usuario:</span>
                        <span className="font-medium text-gray-900">{equipment.user}</span>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Briefcase className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">Responsable:</span>
                        <span className="font-medium text-gray-900">{equipment.responsibleUser}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Tag className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">Marca:</span>
                        <span className="font-medium text-gray-900">{equipment.brand}</span>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Box className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">Modelo:</span>
                        <span className="font-medium text-gray-900">{equipment.model}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">Compra:</span>
                        <span className="font-medium text-gray-900">{formatDate(equipment.purchaseDate)}</span>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">Renovación:</span>
                        <span className={`font-medium ${new Date(equipment.renewalDate) < new Date() ? 'text-red-600' : (isRenewalSoon(equipment.renewalDate) ? 'text-amber-600' : 'text-gray-900')}`}>
                          {formatDate(equipment.renewalDate)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap lg:flex-col gap-2 mt-4 lg:mt-0">
                    <motion.button
                      onClick={() => handleEditClick(equipment)}
                      className="px-4 py-2 rounded-xl font-medium text-sm bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200 transition-all duration-300 flex-1 lg:flex-none"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Edit className="w-4 h-4 inline mr-1" /> Editar
                    </motion.button>
                    <motion.button
                      onClick={() => handleStatusChange(equipment.id, equipment.status === 'activo' ? 'de baja' : 'activo')}
                      className={`px-4 py-2 rounded-xl font-medium text-sm transition-all duration-300 flex-1 lg:flex-none ${
                        equipment.status === 'activo'
                          ? 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200'
                          : 'bg-green-50 text-green-600 hover:bg-green-100 border border-green-200'
                      }`}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      {equipment.status === 'activo' ? 'Dar de Baja' : 'Reactivar'}
                    </motion.button>
                    <motion.button
                      onClick={() => onDeleteEquipment(equipment.id)}
                      className="px-4 py-2 rounded-xl font-medium text-sm bg-red-500 text-white hover:bg-red-600 transition-all duration-300 flex-1 lg:flex-none"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Trash2 className="w-4 h-4 inline mr-1" /> Eliminar
                    </motion.button>
                    <motion.button
                      onClick={() => openHistoryModal(equipment)}
                      className="px-4 py-2 rounded-xl font-medium text-sm bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-200 transition-all duration-300 flex-1 lg:flex-none"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <History className="w-4 h-4 inline mr-1" /> Historial
                    </motion.button>
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filteredEquipments.length > 0 && (
        <div className="flex justify-center items-center gap-4 mt-8">
          <motion.button
            onClick={() => paginate(currentPage - 1)}
            disabled={currentPage === 1}
            className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </motion.button>
          <span className="text-gray-700 font-medium">
            Página {currentPage} de {totalPages}
          </span>
          <motion.button
            onClick={() => paginate(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <ChevronRight className="w-5 h-5 text-gray-600" />
          </motion.button>
        </div>
      )}

      {filteredEquipments.length === 0 && equipments.length > 0 && (
        <motion.div 
          className="bg-gradient-to-br from-white/90 to-gray-50/80 backdrop-blur-xl border border-gray-200/50 rounded-3xl p-8 text-center shadow-xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Filter className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-800 mb-2">No se encontraron equipos</h3>
          <p className="text-gray-500">Intenta ajustar los filtros de búsqueda.</p>
        </motion.div>
      )}

      {selectedEquipmentForHistory && (
        <EquipmentHistoryModal
          isOpen={isHistoryModalOpen}
          onClose={closeHistoryModal}
          equipment={selectedEquipmentForHistory}
          history={ownershipHistory}
        />
      )}
    </div>
  );
};

export default EquipmentList;