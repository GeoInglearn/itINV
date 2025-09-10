import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Monitor, User, Calendar, AlertCircle, Hash, Tag, Box, Briefcase, Minus, ChevronDown, ChevronUp } from 'lucide-react';
import { calculateRenewalDate } from '../utils/helpers';

const EquipmentForm = ({ onAddEquipment = () => {} }) => {
  const [formData, setFormData] = useState({
    name: '',
    user: '', // User assigned to the equipment
    responsibleUser: '', // New field: Responsible user for the PC
    purchaseDate: '',
    serialNumber: '',
    brand: '',
    model: ''
  });
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.name.trim() && formData.user.trim() && formData.responsibleUser.trim() && formData.purchaseDate && formData.serialNumber.trim() && formData.brand.trim() && formData.model.trim()) {
      const newEquipment = {
        id: '', // ID will be generated in App.js
        name: formData.name.trim(),
        user: formData.user.trim(),
        responsibleUser: formData.responsibleUser.trim(), // Save new field
        status: 'activo',
        purchaseDate: formData.purchaseDate,
        renewalDate: calculateRenewalDate(formData.purchaseDate),
        serialNumber: formData.serialNumber.trim(),
        brand: formData.brand.trim(),
        model: formData.model.trim(),
        createdAt: new Date()
      };
      
      onAddEquipment(newEquipment);
      setFormData({ name: '', user: '', responsibleUser: '', purchaseDate: '', serialNumber: '', brand: '', model: '' });
      setIsExpanded(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const isFormValid = formData.name.trim() && formData.user.trim() && formData.responsibleUser.trim() && formData.purchaseDate && formData.serialNumber.trim() && formData.brand.trim() && formData.model.trim();

  return (
    <motion.div 
      className="bg-gradient-to-br from-white/90 to-gray-50/80 backdrop-blur-xl border border-gray-200/50 rounded-3xl p-6 mb-8 shadow-xl hover:shadow-2xl transition-all duration-300"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      <div className="flex items-center justify-between mb-4 cursor-pointer" onClick={() => setIsExpanded(!isExpanded)}>
        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
          <Monitor className="w-6 h-6 text-blue-600" />
          {isExpanded ? 'Registrar Nuevo Equipo' : 'Agregar Equipo'}
        </h2>
        <motion.button
          className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          {isExpanded ? <ChevronUp className="w-5 h-5 text-gray-600" /> : <ChevronDown className="w-5 h-5 text-gray-600" />}
        </motion.button>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden pt-4 border-t border-gray-200/50"
          >
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-gray-700 font-medium text-sm">
                    <User className="w-4 h-4" />
                    Usuario Asignado
                  </label>
                  <input
                    type="text"
                    value={formData.user}
                    onChange={(e) => handleChange('user', e.target.value)}
                    placeholder="Nombre del usuario"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all duration-300"
                  />
                </div>

                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-gray-700 font-medium text-sm">
                    <Briefcase className="w-4 h-4" />
                    Usuario Responsable
                  </label>
                  <input
                    type="text"
                    value={formData.responsibleUser}
                    onChange={(e) => handleChange('responsibleUser', e.target.value)}
                    placeholder="Nombre del usuario responsable"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all duration-300"
                  />
                </div>

                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-gray-700 font-medium text-sm">
                    <Calendar className="w-4 h-4" />
                    Fecha de Compra
                  </label>
                  <input
                    type="date"
                    value={formData.purchaseDate}
                    onChange={(e) => handleChange('purchaseDate', e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all duration-300"
                  />
                </div>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-gray-700 font-medium text-sm">
                    <Hash className="w-4 h-4" />
                    Número de Serie
                  </label>
                  <input
                    type="text"
                    value={formData.serialNumber}
                    onChange={(e) => handleChange('serialNumber', e.target.value)}
                    placeholder="Ej: SN123456789"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all duration-300"
                  />
                </div>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-gray-700 font-medium text-sm">
                    <Tag className="w-4 h-4" />
                    Marca
                  </label>
                  <input
                    type="text"
                    value={formData.brand}
                    onChange={(e) => handleChange('brand', e.target.value)}
                    placeholder="Ej: Dell, HP, Samsung"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all duration-300"
                  />
                </div>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-gray-700 font-medium text-sm">
                    <Box className="w-4 h-4" />
                    Modelo
                  </label>
                  <input
                    type="text"
                    value={formData.model}
                    onChange={(e) => handleChange('model', e.target.value)}
                    placeholder="Ej: Inspiron 15, ProDesk 400"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all duration-300"
                  />
                </div>
              </div>

              {formData.purchaseDate && (
                <motion.div 
                  className="flex items-center gap-2 px-4 py-3 bg-blue-50 border border-blue-200 rounded-xl"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <AlertCircle className="w-4 h-4 text-blue-600" />
                  <span className="text-blue-700 text-sm font-medium">
                    Fecha de renovación automática: {calculateRenewalDate(formData.purchaseDate)}
                  </span>
                </motion.div>
              )}
              <motion.button
                type="submit"
                disabled={!isFormValid}
                className={`w-full px-6 py-4 rounded-2xl font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${
                  isFormValid
                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg hover:shadow-xl hover:scale-105'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
                whileHover={isFormValid ? { scale: 1.05 } : {}}
                whileTap={isFormValid ? { scale: 0.95 } : {}}
              >
                <Plus className="w-5 h-5" />
                <span>Agregar Equipo</span>
              </motion.button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default EquipmentForm;