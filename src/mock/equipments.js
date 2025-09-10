export const defaultEquipments = JSON.parse(localStorage.getItem('equipments')) || [
  {
    id: 'EQ001',
    name: 'Laptop Dell Inspiron 15',
    user: 'Juan Pérez',
    responsibleUser: 'Gerente IT',
    status: 'activo',
    purchaseDate: '2022-03-15',
    renewalDate: '2026-03-15',
    serialNumber: 'SN-DELL-12345',
    brand: 'Dell',
    model: 'Inspiron 15',
    createdAt: new Date('2022-03-15')
  },
  {
    id: 'EQ002',
    name: 'Desktop HP ProDesk 400',
    user: 'María González',
    responsibleUser: 'Gerente IT',
    status: 'activo',
    purchaseDate: '2021-08-20',
    renewalDate: '2025-08-20',
    serialNumber: 'SN-HP-67890',
    brand: 'HP',
    model: 'ProDesk 400',
    createdAt: new Date('2021-08-20')
  },
  {
    id: 'EQ003',
    name: 'Monitor Samsung 24"',
    user: 'Carlos Rodríguez',
    responsibleUser: 'Gerente IT',
    status: 'de baja',
    purchaseDate: '2020-01-10',
    renewalDate: '2024-01-10',
    serialNumber: 'SN-SAMS-11223',
    brand: 'Samsung',
    model: '24"',
    createdAt: new Date('2020-01-10')
  },
  {
    id: 'EQ004',
    name: 'Impresora Canon Pixma',
    user: 'Ana López',
    responsibleUser: 'Gerente IT',
    status: 'activo',
    purchaseDate: '2023-06-05',
    renewalDate: '2027-06-05',
    serialNumber: 'SN-CANN-44556',
    brand: 'Canon',
    model: 'Pixma',
    createdAt: new Date('2023-06-05')
  }
];

export const defaultMaintenances = JSON.parse(localStorage.getItem('maintenances')) || [
  {
    id: 'MNT001',
    equipmentId: 'EQ001',
    maintenanceDate: '2024-01-15',
    observations: 'Limpieza general y actualización de software',
    softwareCheck: true,
    hardwareCheck: true,
    storageCheck: true,
    remainingStorage: '75%',
    status: 'completado',
    nextMaintenanceDate: '2024-07-15'
  },
  {
    id: 'MNT002',
    equipmentId: 'EQ002',
    maintenanceDate: '2024-02-20',
    observations: 'Reemplazo de ventilador y limpieza interna',
    softwareCheck: true,
    hardwareCheck: false,
    storageCheck: true,
    remainingStorage: '60%',
    status: 'completado',
    nextMaintenanceDate: '2024-08-20'
  },
  {
    id: 'MNT003',
    equipmentId: 'EQ004',
    maintenanceDate: '2024-03-10',
    observations: 'Pendiente de revisión',
    softwareCheck: false,
    hardwareCheck: false,
    storageCheck: false,
    remainingStorage: '0%',
    status: 'pendiente',
    nextMaintenanceDate: '2024-03-10'
  }
];

export const defaultOwnershipHistory = JSON.parse(localStorage.getItem('ownershipHistory')) || [
  {
    serialNumber: 'SN-DELL-12345',
    changes: [
      {
        changeDate: '2022-03-15',
        oldUser: null,
        newUser: 'Juan Pérez',
        oldResponsibleUser: null,
        newResponsibleUser: 'Gerente IT',
        reason: 'Compra inicial'
      },
      {
        changeDate: '2023-01-20',
        oldUser: 'Juan Pérez',
        newUser: 'Pedro Gómez',
        oldResponsibleUser: 'Gerente IT',
        newResponsibleUser: 'Gerente IT',
        reason: 'Reasignación por cambio de departamento'
      },
      {
        changeDate: '2024-02-10',
        oldUser: 'Pedro Gómez',
        newUser: 'Juan Pérez',
        oldResponsibleUser: 'Gerente IT',
        newResponsibleUser: 'Gerente IT',
        reason: 'Reasignación a usuario original'
      }
    ]
  },
  {
    serialNumber: 'SN-HP-67890',
    changes: [
      {
        changeDate: '2021-08-20',
        oldUser: null,
        newUser: 'María González',
        oldResponsibleUser: null,
        newResponsibleUser: 'Gerente IT',
        reason: 'Compra inicial'
      }
    ]
  }
];