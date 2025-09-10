import React from 'react';
import { motion } from 'framer-motion';
import { PieChart, BarChart, FileText, Monitor, Settings, Users, Calendar, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { isRenewalSoon, isMaintenanceDue } from '../utils/helpers';

const ReportsDashboard = ({ equipments = [], maintenances = [] }) => {
  // Equipment Stats
  const totalEquipments = equipments.length;
  const activeEquipments = equipments.filter(eq => eq.status === 'activo').length;
  const inactiveEquipments = totalEquipments - activeEquipments;
  const equipmentsDueForRenewal = equipments.filter(eq => isRenewalSoon(eq.renewalDate)).length;
  const equipmentsExpiredRenewal = equipments.filter(eq => new Date(eq.renewalDate) < new Date()).length;

  // Maintenance Stats
  const totalMaintenances = maintenances.length;
  const completedMaintenances = maintenances.filter(m => m.status === 'completado').length;
  const pendingMaintenances = maintenances.filter(m => m.status === 'pendiente').length;
  const maintenancesDueSoon = maintenances.filter(m => isMaintenanceDue(m.nextMaintenanceDate)).length;

  // Group by user (simple example)
  const equipmentsByUser = equipments.reduce((acc, eq) => {
    acc[eq.user] = (acc[eq.user] || 0) + 1;
    return acc;
  }, {});

  return (
    <motion.div 
      className="bg-white/80 backdrop-blur-xl border border-gray-200/50 rounded-3xl p-8 shadow-xl"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <h2 className="text-3xl font-bold text-gray-800 mb-8 flex items-center gap-3">
        <FileText className="w-8 h-8 text-blue-600" />
        Reportes del Inventario
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <motion.div 
          className="bg-blue-50 border border-blue-200 rounded-2xl p-6 flex items-center gap-4"
          whileHover={{ scale: 1.02 }}
          transition={{ duration: 0.3 }}
        >
          <Monitor className="w-10 h-10 text-blue-600" />
          <div>
            <p className="text-blue-700 text-sm font-medium">Total Equipos</p>
            <h3 className="text-3xl font-bold text-blue-800">{totalEquipments}</h3>
          </div>
        </motion.div>
        <motion.div 
          className="bg-green-50 border border-green-200 rounded-2xl p-6 flex items-center gap-4"
          whileHover={{ scale: 1.02 }}
          transition={{ duration: 0.3 }}
        >
          <CheckCircle className="w-10 h-10 text-green-600" />
          <div>
            <p className="text-green-700 text-sm font-medium">Equipos Activos</p>
            <h3 className="text-3xl font-bold text-green-800">{activeEquipments}</h3>
          </div>
        </motion.div>
        <motion.div 
          className="bg-amber-50 border border-amber-200 rounded-2xl p-6 flex items-center gap-4"
          whileHover={{ scale: 1.02 }}
          transition={{ duration: 0.3 }}
        >
          <AlertTriangle className="w-10 h-10 text-amber-600" />
          <div>
            <p className="text-amber-700 text-sm font-medium">Renovación Próxima</p>
            <h3 className="text-3xl font-bold text-amber-800">{equipmentsDueForRenewal}</h3>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <motion.div 
          className="bg-gray-50 border border-gray-200 rounded-2xl p-6 shadow-md"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Monitor className="w-6 h-6 text-gray-600" />
            Estado de Equipos
          </h3>
          <ul className="space-y-3">
            <li className="flex justify-between items-center text-gray-700">
              <span className="flex items-center gap-2"><CheckCircle className="w-5 h-5 text-green-500" /> Activos:</span>
              <span className="font-semibold">{activeEquipments}</span>
            </li>
            <li className="flex justify-between items-center text-gray-700">
              <span className="flex items-center gap-2"><XCircle className="w-5 h-5 text-red-500" /> De Baja:</span>
              <span className="font-semibold">{inactiveEquipments}</span>
            </li>
            <li className="flex justify-between items-center text-gray-700">
              <span className="flex items-center gap-2"><Calendar className="w-5 h-5 text-amber-500" /> Renovación Próxima:</span>
              <span className="font-semibold">{equipmentsDueForRenewal}</span>
            </li>
            <li className="flex justify-between items-center text-gray-700">
              <span className="flex items-center gap-2"><Calendar className="w-5 h-5 text-red-500" /> Renovación Vencida:</span>
              <span className="font-semibold">{equipmentsExpiredRenewal}</span>
            </li>
          </ul>
        </motion.div>

        <motion.div 
          className="bg-gray-50 border border-gray-200 rounded-2xl p-6 shadow-md"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Settings className="w-6 h-6 text-gray-600" />
            Estado de Mantenimientos
          </h3>
          <ul className="space-y-3">
            <li className="flex justify-between items-center text-gray-700">
              <span className="flex items-center gap-2"><CheckCircle className="w-5 h-5 text-blue-500" /> Completados:</span>
              <span className="font-semibold">{completedMaintenances}</span>
            </li>
            <li className="flex justify-between items-center text-gray-700">
              <span className="flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-amber-500" /> Pendientes:</span>
              <span className="font-semibold">{pendingMaintenances}</span>
            </li>
            <li className="flex justify-between items-center text-gray-700">
              <span className="flex items-center gap-2"><Calendar className="w-5 h-5 text-purple-500" /> Próximos a Realizarse:</span>
              <span className="font-semibold">{maintenancesDueSoon}</span>
            </li>
            <li className="flex justify-between items-center text-gray-700">
              <span className="flex items-center gap-2"><Settings className="w-5 h-5 text-gray-500" /> Total Mantenimientos:</span>
              <span className="font-semibold">{totalMaintenances}</span>
            </li>
          </ul>
        </motion.div>
      </div>

      <motion.div 
        className="bg-gray-50 border border-gray-200 rounded-2xl p-6 shadow-md mt-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.5 }}
      >
        <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Users className="w-6 h-6 text-gray-600" />
          Equipos por Usuario (Resumen)
        </h3>
        {Object.keys(equipmentsByUser).length > 0 ? (
          <ul className="space-y-2">
            {Object.entries(equipmentsByUser).map(([user, count]) => (
              <li key={user} className="flex justify-between items-center text-gray-700">
                <span>{user}:</span>
                <span className="font-semibold">{count} equipo(s)</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-500">No hay equipos asignados a usuarios.</p>
        )}
      </motion.div>
    </motion.div>
  );
};

export default ReportsDashboard;