import api from './api';

export const adminService = {
    getPendingDoctors: () => api.get('/admin/pending/doctors'),
    approveDoctor: (id) => api.patch(`/admin/doctors/${id}/approve`),
    rejectDoctor: (id) => api.patch(`/admin/doctors/${id}/reject`),

    getPendingLabs: () => api.get('/admin/pending/labs'),
    approveLab: (id) => api.patch(`/admin/labs/${id}/approve`),
    rejectLab: (id) => api.patch(`/admin/labs/${id}/reject`),

    getPendingInsurance: () => api.get('/admin/pending/insurance'),
    approveInsurance: (id) => api.patch(`/admin/insurance/${id}/approve`),
    rejectInsurance: (id) => api.patch(`/admin/insurance/${id}/reject`),

    getUsers: () => api.get('/admin/users'),
    updateUserStatus: (id, status) => api.patch(`/admin/users/${id}/status`, { status }),

    getLogs: () => api.get('/admin/logs'),
    getStats: () => api.get('/admin/statistics'),
    createGovernmentAccount: (data) => api.post('/admin/government-accounts', data)
};
