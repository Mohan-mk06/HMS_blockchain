const Notification = require('../models/Notification');

const notificationService = {
    /**
     * Creates a notification for a user.
     */
    createNotification: async (userId, type, message, referenceId = null) => {
        try {
            const notification = new Notification({
                userId,
                type,
                message,
                referenceId
            });
            await notification.save();
            // Optional: Since we are not building WebSockets in this scoped project,
            // the front-end will just poll /api/patient/notifications etc.
            return notification;
        } catch (error) {
            console.error('[Notification] Error creating notification:', error);
        }
    },

    /**
     * Helper abstractions to trigger common events
     */
    notifyAccessRequest: async (patientId, doctorName, requestId) => {
        return notificationService.createNotification(
            patientId,
            'access_request',
            `Dr. ${doctorName} requested access to your medical records.`,
            requestId
        );
    },

    notifyLabReportUploaded: async (patientId, doctorId, labName, testName, recordId) => {
        const msg = `${labName} uploaded a report for your ${testName} test.`;

        // Notify Patient
        await notificationService.createNotification(patientId, 'lab_report_uploaded', msg, recordId);

        // Notify Doctor
        if (doctorId) {
            await notificationService.createNotification(doctorId, 'lab_report_uploaded', msg, recordId);
        }
    },

    notifyClaimStatusUpdate: async (patientId, insuranceName, status, claimId) => {
        const msg = `${insuranceName} updated your claim status to: ${status.replace('_', ' ')}.`;
        return notificationService.createNotification(patientId, 'claim_status_update', msg, claimId);
    },

    notifyHealthCampAnnouncement: async (patientIdArray, campName, location, campId) => {
        const msg = `New Health Camp: ${campName} at ${location}. Register now.`;

        // Bulk insert for patients
        const notifications = patientIdArray.map(pid => ({
            userId: pid,
            type: 'health_camp_announcement',
            message: msg,
            referenceId: campId
        }));

        try {
            await Notification.insertMany(notifications);
        } catch (err) {
            console.error('[Notification] Bulk insert failed:', err);
        }
    },

    notifyMedicineConfirmation: async (patientId, campName, medicineName, distributionId) => {
        const msg = `Please confirm receipt of ${medicineName} at ${campName}.`;
        return notificationService.createNotification(patientId, 'medicine_confirmation_request', msg, distributionId);
    },

    notifyEmergencyAccess: async (patientId, doctorName, hospitalName, accessLogId) => {
        const msg = `EMERGENCY ALERT: Dr. ${doctorName} (${hospitalName}) accessed your critical records.`;
        return notificationService.createNotification(patientId, 'emergency_access_alert', msg, accessLogId);
    }

};

module.exports = notificationService;
