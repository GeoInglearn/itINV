import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Settings, Calendar, FileText, CheckCircle, XCircle, AlertTriangle, HardDrive } from 'lucide-react';
import { formatDate, getStatusColor, isMaintenanceDue } from '../utils/helpers';

const MaintenanceList = ({ maintenances = [], equipments = [] }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dueDateFilter, setDueDateFilter] = useState('all');

  const getEquipmentName = (equipmentId) => {
    const equipment = equipments.find(eq => eq.id === equipmentId);
    return equipment ? `${equipment.name} (${equipment.user})` : 'Equipo no encontrado';
  };

  const filteredMaintenances = maintenances.filter(maintenance => {
    const equipmentName = getEquipmentName(maintenance.equipmentId);
    const matchesSearch = equipmentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         maintenance.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         maintenance.observations.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || maintenance.status === statusFilter;
    
    const matchesDueDate = dueDateFilter === 'all' || 
                          (dueDateFilter === 'due' && isMaintenanceDue(maintenance.nextMaintenanceDate)) ||
                          (dueDateFilter === 'overdue' && new Date(maintenance.nextMaintenanceDate) < new Date());
    
    return matchesSearch && matchesStatus && matchesDueDate;
  });

  const getMaintenanceStatusInfo = (maintenance) => {
    if (maintenance.status === 'pendiente') {
      return { status: 'pendiente', label: 'PENDIENTE', icon: AlertTriangle };
    }
    
    if (isMaintenanceDue(maintenance.nextMaintenanceDate)) {
      return { status: 'próximo', label: 'PRÓXIMO', icon: AlertTriangle };
    }
    
    return { status: 'completado', label: 'COMPLETADO', icon: CheckCircle };
  };

  if (maintenances.length === 0) {
    return (
      <motion.div 
        className="bg-white/80 backdrop-blur-xl border border-gray-200/50 rounded-3xl p-12 text-center shadow-xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Settings className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-gray-800 mb-2">No hay mantenimientos registrados</h3>
        <p className="text-gray-500">Registra el primer mantenimiento para comenzar el seguimiento.</p>
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div 
        className="bg-white/90 backdrop-blur-xl border border-gray-200/50 rounded-2xl p-6 shadow-lg"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por equipo, ID o observaciones..."
              className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all duration-300"
            />
          </div>

          <div className="flex gap-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all duration-300"
            >
              <option value="all">Todos los estados</option>
              <option value="completado">Completados</option>
              <option value="pendiente">Pendientes</option>
            </select>

            <select
              value={dueDateFilter}
              onChange={(e) => setDueDateFilter(e.target.value)}
              className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all duration-300"
            >
              <option value="all">Todas las fechas</option>
              <option value="due">Próximos</option>
              <option value="overdue">Vencidos</option>
            </select>
          </div>
        </div>
      </motion.div>

      <div className="grid gap-4">
        <AnimatePresence mode="popLayout">
          {filteredMaintenances.map((maintenance, index) => {
            const statusInfo = getMaintenanceStatusInfo(maintenance);
            const StatusIcon = statusInfo.icon;
            
            return (
              <motion.div
                key={maintenance.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="bg-white/90 backdrop-blur-sm border border-gray-200/50 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-gray-900 mb-1">
                        {getEquipmentName(maintenance.equipmentId)}
                      </h3>
                      <p className="text-sm text-gray-500 font-medium">ID Mantenimiento: {maintenance.id}</p>
                    </div>
                    
                    <motion.div 
                      className={`px-3 py-1 rounded-full text-xs font-semibold text-white bg-gradient-to-r ${getStatusColor(statusInfo.status)} flex items-center gap-1`}
                      whileHover={{ scale: 1.05 }}
                    >
                      <StatusIcon className="w-3 h-3" />
                      {statusInfo.label}
                    </motion.div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-600">Realizado:</span>
                      <span className="font-medium text-gray-900">{formatDate(maintenance.maintenanceDate)}</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-600">Próximo:</span>
                      <span className={`font-medium ${isMaintenanceDue(maintenance.nextMaintenanceDate) ? 'text-amber-600' : 'text-gray-900'}`}>
                        {formatDate(maintenance.nextMaintenanceDate)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <HardDrive className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-600">Almacenamiento:</span>
                      <span className="font-medium text-gray-900">{maintenance.remainingStorage}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-600">Estado:</span>
                      <span className="font-medium text-gray-900">{maintenance.status}</span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-gray-600 font-medium">Checklist:</span>
                      <div className="flex gap-4">
                        {[
                          { key: 'softwareCheck', label: 'Software', icon: '💻' },
                          { key: 'hardwareCheck', label: 'Hardware', icon: '🔧' },
                          { key: 'storageCheck', label: 'Almacenamiento', icon: '💾' }
                        ].map(item => (
                          <div key={item.key} className="flex items-center gap-1">
                            <span className="text-sm">{item.icon}</span>
                            {maintenance[item.key] ? (
                              <CheckCircle className="w-4 h-4 text-green-500" />
                            ) : (
                              <XCircle className="w-4 h-4 text-red-500" />
                            )}
                            <span className="text-xs text-gray-600">{item.label}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {maintenance.observations && (
                      <div className="bg-gray-50 rounded-xl p-4">
                        <h4 className="text-sm font-medium text-gray-700 mb-2">Observaciones:</h4>
                        <p className="text-sm text-gray-600">{maintenance.observations}</p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {filteredMaintenances.length === 0 && maintenances.length > 0 && (
        <motion.div 
          className="bg-white/80 backdrop-blur-xl border border-gray-200/50 rounded-3xl p-8 text-center shadow-xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Filter className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-800 mb-2">No se encontraron mantenimientos</h3>
          <p className="text-gray-500">Intenta ajustar los filtros de búsqueda.</p>
        </motion.div>
      )}
    </div>
  );
};

export default MaintenanceList;