import api from './api';

export const insuranceService = {
    getClaims: () => api.get('/insurance/claims'),
    requestRecordAccess: (data) => api.post('/insurance/access-requests', data),
    getClaimRecords: (id) => api.get(`/insurance/claims/${id}/records`),
    updateClaimDecision: (id, status) => api.patch(`/insurance/claims/${id}/decision`, { status }),
    getAnalytics: () => api.get('/insurance/analytics')
};
