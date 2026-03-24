import api from './api';

export const labService = {
    getOrders: () => api.get('/lab/orders'),
    acceptOrder: (id) => api.patch(`/lab/orders/${id}/accept`),
    rejectOrder: (id) => api.patch(`/lab/orders/${id}/reject`),
    scheduleOrder: (id, data) => api.patch(`/lab/orders/${id}/schedule`, data),
    processOrder: (id) => api.patch(`/lab/orders/${id}/process`),
    uploadReport: (id, data) => api.post(`/lab/orders/${id}/upload-report`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    getReports: () => api.get('/lab/reports')
};
