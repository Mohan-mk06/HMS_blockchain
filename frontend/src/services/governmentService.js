import api from './api';

export const governmentService = {
    createCamp: (data) => api.post('/government/health-camps', data),
    getCamps: () => api.get('/government/health-camps'),

    recordDistribution: (data) => api.post('/government/medicine-distribution', data),
    getDistributions: () => api.get('/government/medicine-distribution'),

    getAnalytics: () => api.get('/government/analytics'),
    getAuditLogs: () => api.get('/government/audit-logs'),
    getEmergencyLogs: () => api.get('/government/emergency-logs')
};
