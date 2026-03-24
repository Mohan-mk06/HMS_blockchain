import api from './api';

export const notificationService = {
    // Patient notifications (current backend support)
    getNotifications: () => api.get('/patient/notifications'),
    markAsRead: (id) => api.patch(`/patient/notifications/${id}/read`),
};

