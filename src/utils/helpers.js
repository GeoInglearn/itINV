export const generateEquipmentId = (currentEquipments) => {
  const maxIdNum = currentEquipments.reduce((max, eq) => {
    const num = parseInt(eq.id.replace('EQ', ''), 10);
    return isNaN(num) ? max : Math.max(max, num);
  }, 0);
  const nextIdNum = maxIdNum + 1;
  return `EQ${String(nextIdNum).padStart(3, '0')}`;
};

export const generateMaintenanceId = () => {
  const timestamp = Date.now().toString().slice(-6);
  return `MNT${timestamp}`;
};

export const calculateRenewalDate = (purchaseDate) => {
  const date = new Date(purchaseDate);
  date.setFullYear(date.getFullYear() + 4);
  return date.toISOString().split('T')[0];
};

export const isRenewalSoon = (renewalDate, monthsAhead = 6) => {
  const renewal = new Date(renewalDate);
  const today = new Date();
  const monthsFromNow = new Date();
  monthsFromNow.setMonth(today.getMonth() + monthsAhead);
  
  return renewal <= monthsFromNow && renewal >= today;
};

export const isMaintenanceDue = (nextMaintenanceDate) => {
  const maintenance = new Date(nextMaintenanceDate);
  const today = new Date();
  const oneMonthFromNow = new Date();
  oneMonthFromNow.setMonth(today.getMonth() + 1);
  
  return maintenance <= oneMonthFromNow;
};

export const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

export const getStatusColor = (status) => {
  const colors = {
    'activo': 'from-green-500 to-emerald-500',
    'de baja': 'from-red-500 to-pink-500',
    'completado': 'from-blue-500 to-indigo-500',
    'pendiente': 'from-amber-500 to-orange-500',
    'próximo': 'from-purple-500 to-violet-500'
  };
  return colors[status] || 'from-gray-500 to-slate-500';
};