import api from './api';

export const doctorService = {
    searchPatients: (dhid) => api.get(`/doctor/patients/search?dhid=${dhid}`),
    requestAccess: (data) => api.post('/doctor/access-requests', data),
    getAccessRequests: () => api.get('/doctor/access-requests'),
    getApprovedPatients: () => api.get('/doctor/approved-patients'),
    createConsultation: (data) => api.post('/doctor/consultations', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    getConsultations: () => api.get('/doctor/consultations'),
    orderLabTest: (data) => api.post('/doctor/lab-orders', data),
    getLabOrders: () => api.get('/doctor/lab-orders'),
    getLabResults: () => api.get('/doctor/lab-results'),
    getAppointments: () => api.get('/doctor/appointments'),
    updateAppointmentStatus: (id, status) => api.patch(`/doctor/appointments/${id}/status`, { status }),
    requestEmergencyAccess: (data) => api.post('/doctor/emergency-access', data),
    getAvailability: () => api.get('/doctor/availability'),
    setAvailability: (data) => api.post('/doctor/availability', data),
    getEmergencyAccessLogs: () => api.get('/doctor/emergency-access'),
};
