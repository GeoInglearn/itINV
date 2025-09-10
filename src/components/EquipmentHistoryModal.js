import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, History, User, Calendar, ArrowRight, Briefcase, Info } from 'lucide-react';
import { formatDate } from '../utils/helpers';

const EquipmentHistoryModal = ({ isOpen, onClose, equipment, history = [] }) => {
  if (!isOpen) return null;

  const equipmentHistory = history.find(h => h.serialNumber === equipment.serialNumber);
  const sortedChanges = equipmentHistory ? [...equipmentHistory.changes].sort((a, b) => new Date(b.changeDate) - new Date(a.changeDate)) : [];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="bg-gradient-to-br from-white/90 to-gray-50/80 backdrop-blur-xl rounded-3xl shadow-2xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto relative border border-gray-200/50"
            initial={{ scale: 0.9, y: 50 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 50 }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>

            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
              <History className="w-7 h-7 text-blue-600" />
              Historial de Propiedad
            </h2>
            <p className="text-gray-600 mb-6">
              <span className="font-semibold">{equipment.name}</span> (Número de Serie: {equipment.serialNumber})
            </p>

            {sortedChanges.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <History className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p className="text-lg font-medium">No hay historial de cambios para este equipo.</p>
                <p className="text-sm">Los cambios de usuario y responsable se registrarán aquí.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {sortedChanges.map((entry, index) => (
                  <motion.div
                    key={index}
                    className="bg-gray-50 border border-gray-200 rounded-xl p-5 shadow-sm"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-medium text-gray-600 flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        {formatDate(entry.changeDate)}
                      </span>
                      <span className="text-xs px-3 py-1 bg-blue-100 text-blue-700 rounded-full font-semibold">
                        Cambio #{sortedChanges.length - index}
                      </span>
                    </div>
                    
                    <div className="space-y-2">
                      {entry.oldUser !== undefined && entry.newUser !== undefined && (
                        <div className="flex items-center gap-2 text-gray-700">
                          <User className="w-5 h-5 text-purple-500" />
                          <span className="font-medium">Usuario Asignado:</span>
                          {entry.oldUser ? (
                            <>
                              <span className="line-through text-gray-500">{entry.oldUser}</span>
                              <ArrowRight className="w-4 h-4 text-gray-400" />
                            </>
                          ) : (
                            <span className="text-gray-500">N/A</span>
                          )}
                          <span className="font-semibold text-gray-900">{entry.newUser || 'N/A'}</span>
                        </div>
                      )}
                      {entry.oldResponsibleUser !== undefined && entry.newResponsibleUser !== undefined && (
                        <div className="flex items-center gap-2 text-gray-700">
                          <Briefcase className="w-5 h-5 text-orange-500" />
                          <span className="font-medium">Usuario Responsable:</span>
                          {entry.oldResponsibleUser ? (
                            <>
                              <span className="line-through text-gray-500">{entry.oldResponsibleUser}</span>
                              <ArrowRight className="w-4 h-4 text-gray-400" />
                            </>
                          ) : (
                            <span className="text-gray-500">N/A</span>
                          )}
                          <span className="font-semibold text-gray-900">{entry.newResponsibleUser || 'N/A'}</span>
                        </div>
                      )}
                      {entry.reason && (
                        <div className="flex items-start gap-2 text-gray-700">
                          <Info className="w-4 h-4 text-gray-500 mt-1" />
                          <span className="font-medium">Razón:</span>
                          <p className="text-gray-800 flex-1">{entry.reason}</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default EquipmentHistoryModal;