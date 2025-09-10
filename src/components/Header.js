import React from 'react';
import { motion } from 'framer-motion';
import { Monitor, Settings, BarChart3, FileText } from 'lucide-react';

const Header = ({ activeTab, onTabChange, equipments = [], maintenances = [] }) => {
  const activeEquipments = equipments.filter(eq => eq.status === 'activo').length;
  const pendingMaintenances = maintenances.filter(m => m.status === 'pendiente').length;
  const completedMaintenances = maintenances.filter(m => m.status === 'completado').length;

  const tabs = [
    { 
      id: 'equipments', 
      label: 'Equipos', 
      icon: Monitor,
      count: equipments.length 
    },
    { 
      id: 'maintenance', 
      label: 'Mantenimiento', 
      icon: Settings,
      count: maintenances.length 
    },
    {
      id: 'reports',
      label: 'Reportes',
      icon: FileText,
      count: 0 // No specific count for reports tab
    }
  ];

  return (
    <motion.div 
      className="bg-white/80 backdrop-blur-xl border border-gray-200/50 rounded-3xl p-8 mb-8 shadow-xl"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="flex items-center gap-4">
          <motion.div 
            className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Monitor className="w-8 h-8 text-white" />
          </motion.div>
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
              ITInventory
            </h1>
            <p className="text-gray-500 font-medium">Sistema de Gestión de Inventario IT</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
          <div className="flex gap-4">
            <motion.div 
              className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200/50"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              <BarChart3 className="w-4 h-4 text-green-600" />
              <span className="text-green-700 font-semibold text-sm">{activeEquipments} Activos</span>
            </motion.div>

            <motion.div 
              className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl border border-amber-200/50"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3, duration: 0.5 }}
            >
              <Settings className="w-4 h-4 text-amber-600" />
              <span className="text-amber-700 font-semibold text-sm">{pendingMaintenances} Pendientes</span>
            </motion.div>
          </div>

          <div className="flex bg-gray-100 rounded-2xl p-1 gap-1 w-full sm:w-auto">
            {tabs.map((tab, index) => {
              const Icon = tab.icon;
              return (
                <motion.button
                  key={tab.id}
                  onClick={() => onTabChange(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-sm transition-all duration-300 flex-1 sm:flex-none ${
                    activeTab === tab.id
                      ? 'bg-white text-gray-900 shadow-md'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 + 0.4 }}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                  {tab.count > 0 && (
                    <span className="ml-1 px-2 py-0.5 bg-gray-200 rounded-lg text-xs">
                      {tab.count}
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Header;