import api from './api';

export const patientService = {
    getProfile: () => api.get('/patient/profile'),
    getHealthSummary: () => api.get('/patient/health-summary'),
    getRecords: () => api.get('/patient/records'),
    getAppointments: () => api.get('/patient/appointments'),
    bookAppointment: (data) => api.post('/patient/appointments', data),
    updateAppointmentStatus: (id, status) => api.patch(`/patient/appointments/${id}`, { status }),
    getAccessRequests: () => api.get('/patient/access-requests'),
    respondToAccessRequest: (id, status, expiresInDays) => api.patch(`/patient/access-requests/${id}/respond`, { status, expiresInDays }),
    getLabOrders: () => api.get('/patient/lab-orders'),
    selectLabForOrder: (id, data) => api.patch(`/patient/lab-orders/${id}/select-lab`, data),
    getInsuranceClaims: () => api.get('/patient/insurance-claims'),
    submitInsuranceClaim: (data) => api.post('/patient/insurance-claims', data),
    getHealthCamps: () => api.get('/patient/health-camps'),
    registerForCamp: (id) => api.post(`/patient/health-camps/${id}/register`),
    getMedicineConfirmations: () => api.get('/patient/medicine-confirmations'),
    respondToMedicineConfirmation: (id, status) => api.patch(`/patient/medicine-confirmations/${id}/respond`, { status }),
    getEmergencyLogs: () => api.get('/patient/emergency-logs'),
    updateProfile: (data) => api.patch('/patient/profile', data)
};
