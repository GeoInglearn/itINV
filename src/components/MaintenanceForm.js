import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Settings, Calendar, FileText, CheckCircle, HardDrive } from 'lucide-react';
import { generateMaintenanceId } from '../utils/helpers';

const MaintenanceForm = ({ equipments = [], onAddMaintenance = () => {} }) => {
  const [formData, setFormData] = useState({
    equipmentId: '',
    maintenanceDate: '',
    observations: '',
    softwareCheck: false,
    hardwareCheck: false,
    storageCheck: false,
    remainingStorage: ''
  });
  const [isExpanded, setIsExpanded] = useState(false);

  const activeEquipments = equipments.filter(eq => eq.status === 'activo');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.equipmentId && formData.maintenanceDate) {
      const nextMaintenanceDate = new Date(formData.maintenanceDate);
      nextMaintenanceDate.setMonth(nextMaintenanceDate.getMonth() + 6);

      const newMaintenance = {
        id: generateMaintenanceId(),
        equipmentId: formData.equipmentId,
        maintenanceDate: formData.maintenanceDate,
        observations: formData.observations || 'Sin observaciones',
        softwareCheck: formData.softwareCheck,
        hardwareCheck: formData.hardwareCheck,
        storageCheck: formData.storageCheck,
        remainingStorage: formData.remainingStorage || '0%',
        status: 'completado',
        nextMaintenanceDate: nextMaintenanceDate.toISOString().split('T')[0],
        createdAt: new Date()
      };
      
      onAddMaintenance(newMaintenance);
      setFormData({
        equipmentId: '',
        maintenanceDate: '',
        observations: '',
        softwareCheck: false,
        hardwareCheck: false,
        storageCheck: false,
        remainingStorage: ''
      });
      setIsExpanded(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const isFormValid = formData.equipmentId && formData.maintenanceDate;

  if (activeEquipments.length === 0) {
    return (
      <motion.div 
        className="bg-amber-50/80 backdrop-blur-xl border border-amber-200/50 rounded-3xl p-8 text-center shadow-xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Settings className="w-12 h-12 text-amber-500 mx-auto mb-4" />
        <h3 className="text-lg font-bold text-amber-800 mb-2">No hay equipos activos</h3>
        <p className="text-amber-600">Necesitas tener equipos activos para registrar mantenimientos.</p>
      </motion.div>
    );
  }

  return (
    <motion.div 
      className="bg-white/90 backdrop-blur-xl border border-gray-200/50 rounded-3xl p-6 mb-8 shadow-xl"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex gap-3">
          <motion.div 
            className="flex-1"
            layout
            transition={{ duration: 0.3 }}
          >
            <select
              value={formData.equipmentId}
              onChange={(e) => handleChange('equipmentId', e.target.value)}
              onFocus={() => setIsExpanded(true)}
              className="w-full px-6 py-4 bg-gray-50/80 border border-gray-200 rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all duration-300 text-gray-900 font-medium"
            >
              <option value="">Seleccionar equipo para mantenimiento</option>
              {activeEquipments.map(equipment => (
                <option key={equipment.id} value={equipment.id}>
                  {equipment.id} - {equipment.name} ({equipment.user})
                </option>
              ))}
            </select>
          </motion.div>

          <motion.button
            type="submit"
            disabled={!isFormValid}
            className={`px-6 py-4 rounded-2xl font-semibold transition-all duration-300 flex items-center gap-2 ${
              isFormValid
                ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg hover:shadow-xl hover:scale-105'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
            whileHover={isFormValid ? { scale: 1.05 } : {}}
            whileTap={isFormValid ? { scale: 0.95 } : {}}
          >
            <Plus className="w-5 h-5" />
            <span className="hidden sm:block">Registrar</span>
          </motion.button>
        </div>

        <motion.div
          initial={false}
          animate={{ 
            height: isExpanded ? 'auto' : 0,
            opacity: isExpanded ? 1 : 0
          }}
          transition={{ duration: 0.3 }}
          className="overflow-hidden"
        >
          <div className="pt-4 border-t border-gray-200/50 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-gray-700 font-medium text-sm">
                  <Calendar className="w-4 h-4" />
                  Fecha de Mantenimiento
                </label>
                <input
                  type="date"
                  value={formData.maintenanceDate}
                  onChange={(e) => handleChange('maintenanceDate', e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all duration-300"
                />
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-gray-700 font-medium text-sm">
                  <HardDrive className="w-4 h-4" />
                  Almacenamiento Restante
                </label>
                <select
                  value={formData.remainingStorage}
                  onChange={(e) => handleChange('remainingStorage', e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all duration-300"
                >
                  <option value="">Seleccionar porcentaje</option>
                  <option value="90%">90% - Excelente</option>
                  <option value="75%">75% - Bueno</option>
                  <option value="50%">50% - Regular</option>
                  <option value="25%">25% - Crítico</option>
                  <option value="10%">10% - Muy Crítico</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-gray-700 font-medium text-sm">
                <FileText className="w-4 h-4" />
                Observaciones
              </label>
              <textarea
                value={formData.observations}
                onChange={(e) => handleChange('observations', e.target.value)}
                placeholder="Describe el mantenimiento realizado, problemas encontrados, etc."
                rows={3}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all duration-300 resize-none"
              />
            </div>

            <div className="space-y-3">
              <h4 className="flex items-center gap-2 text-gray-700 font-medium text-sm">
                <CheckCircle className="w-4 h-4" />
                Checklist de Funcionamiento
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { key: 'softwareCheck', label: 'Software', icon: '💻' },
                  { key: 'hardwareCheck', label: 'Hardware', icon: '🔧' },
                  { key: 'storageCheck', label: 'Almacenamiento', icon: '💾' }
                ].map(item => (
                  <motion.label
                    key={item.key}
                    className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 ${
                      formData[item.key]
                        ? 'bg-green-50 border-green-200 text-green-700'
                        : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                    }`}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <input
                      type="checkbox"
                      checked={formData[item.key]}
                      onChange={(e) => handleChange(item.key, e.target.checked)}
                      className="w-5 h-5 text-green-600 rounded focus:ring-green-500"
                    />
                    <span className="text-lg">{item.icon}</span>
                    <span className="font-medium">{item.label}</span>
                  </motion.label>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </form>
    </motion.div>
  );
};

export default MaintenanceForm;