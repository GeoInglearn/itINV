import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Header from './components/Header';
import EquipmentForm from './components/EquipmentForm';
import EquipmentList from './components/EquipmentList';
import MaintenanceForm from './components/MaintenanceForm';
import MaintenanceList from './components/MaintenanceList';
import ReportsDashboard from './components/ReportsDashboard';
import { defaultEquipments, defaultMaintenances, defaultOwnershipHistory } from './mock/equipments';
import { generateEquipmentId } from './utils/helpers';

const App = () => {
  const [activeTab, setActiveTab] = useState('equipments');
  const [equipments, setEquipments] = useState(defaultEquipments);
  const [maintenances, setMaintenances] = useState(defaultMaintenances);
  const [ownershipHistory, setOwnershipHistory] = useState(defaultOwnershipHistory);

  // Save to localStorage whenever equipments, maintenances, or history change
  useEffect(() => {
    localStorage.setItem('equipments', JSON.stringify(equipments));
  }, [equipments]);

  useEffect(() => {
    localStorage.setItem('maintenances', JSON.stringify(maintenances));
  }, [maintenances]);

  useEffect(() => {
    localStorage.setItem('ownershipHistory', JSON.stringify(ownershipHistory));
  }, [ownershipHistory]);

  const handleAddEquipment = (newEquipmentData) => {
    const newId = generateEquipmentId(equipments);
    const newEquipment = { ...newEquipmentData, id: newId };
    setEquipments(prev => [newEquipment, ...prev]);

    // Add initial ownership history entry
    handleAddOwnershipHistoryEntry(newEquipment.serialNumber, {
      changeDate: newEquipment.createdAt.toISOString().split('T')[0],
      oldUser: null,
      newUser: newEquipment.user,
      oldResponsibleUser: null,
      newResponsibleUser: newEquipment.responsibleUser,
      reason: 'Registro inicial del equipo'
    });
  };

  const handleUpdateEquipment = (equipmentId, updates) => {
    setEquipments(prev =>
      prev.map(equipment =>
        equipment.id === equipmentId ? { ...equipment, ...updates } : equipment
      )
    );
  };

  const handleDeleteEquipment = (equipmentId) => {
    const equipmentToDelete = equipments.find(eq => eq.id === equipmentId);
    if (equipmentToDelete) {
      setOwnershipHistory(prev => prev.filter(entry => entry.serialNumber !== equipmentToDelete.serialNumber));
    }
    setEquipments(prev => prev.filter(equipment => equipment.id !== equipmentId));
    setMaintenances(prev => prev.filter(maintenance => maintenance.equipmentId !== equipmentId));
  };

  const handleImportEquipments = (importedData) => {
    const newEquipments = importedData.map(item => {
      if (!item.id) {
        item.id = generateEquipmentId(equipments);
      }
      // Add initial ownership history for imported items if not present
      const existingHistory = ownershipHistory.find(h => h.serialNumber === item.serialNumber);
      if (!existingHistory) {
        handleAddOwnershipHistoryEntry(item.serialNumber, {
          changeDate: item.createdAt ? new Date(item.createdAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
          oldUser: null,
          newUser: item.user,
          oldResponsibleUser: null,
          newResponsibleUser: item.responsibleUser,
          reason: 'Importación inicial del equipo'
        });
      }
      return item;
    });
    setEquipments(prev => {
      const existingIds = new Set(prev.map(eq => eq.id));
      const uniqueNewEquipments = newEquipments.filter(eq => !existingIds.has(eq.id));
      return [...prev, ...uniqueNewEquipments];
    });
  };

  const handleAddMaintenance = (newMaintenance) => {
    setMaintenances(prev => [newMaintenance, ...prev]);
  };

  const handleAddOwnershipHistoryEntry = (serialNumber, entryData) => {
    setOwnershipHistory(prev => {
      const existingEntryIndex = prev.findIndex(h => h.serialNumber === serialNumber);
      if (existingEntryIndex > -1) {
        const updatedHistory = [...prev];
        updatedHistory[existingEntryIndex] = {
          ...updatedHistory[existingEntryIndex],
          changes: [...updatedHistory[existingEntryIndex].changes, entryData]
        };
        return updatedHistory;
      } else {
        return [...prev, { serialNumber, changes: [entryData] }];
      }
    });
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
          <Header 
            activeTab={activeTab}
            onTabChange={handleTabChange}
            equipments={equipments}
            maintenances={maintenances}
          />
          
          {activeTab === 'equipments' && (
            <motion.div
              key="equipments"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.5 }}
            >
              <EquipmentForm 
                onAddEquipment={handleAddEquipment} 
              />
              <EquipmentList 
                equipments={equipments}
                onUpdateEquipment={handleUpdateEquipment}
                onDeleteEquipment={handleDeleteEquipment}
                onImportEquipments={handleImportEquipments}
                ownershipHistory={ownershipHistory}
                onAddOwnershipHistoryEntry={handleAddOwnershipHistoryEntry}
              />
            </motion.div>
          )}

          {activeTab === 'maintenance' && (
            <motion.div
              key="maintenance"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.5 }}
            >
              <MaintenanceForm 
                equipments={equipments}
                onAddMaintenance={handleAddMaintenance}
              />
              <MaintenanceList 
                maintenances={maintenances}
                equipments={equipments}
              />
            </motion.div>
          )}

          {activeTab === 'reports' && (
            <motion.div
              key="reports"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
            >
              <ReportsDashboard 
                equipments={equipments}
                maintenances={maintenances}
              />
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default App;