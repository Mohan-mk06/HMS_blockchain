const express = require('express');
const router = express.Router();
const patientController = require('../controllers/patientController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

// All patient routes require authentication and 'patient' role
router.use(protect);
router.use(authorize('patient'));

// Profile
router.get('/profile', patientController.getProfile);
router.patch('/profile', patientController.updateProfile);
router.get('/health-summary', patientController.getHealthSummary);

// Records
router.get('/records', patientController.getRecords);

// Appointments
router.get('/appointments', patientController.getAppointments);
router.post('/appointments', patientController.bookAppointment);
router.patch('/appointments/:id', patientController.updateAppointmentStatus);

// Access Requests
router.get('/access-requests', patientController.getAccessRequests);
router.patch('/access-requests/:id/respond', patientController.respondToAccessRequest);

// Lab Orders
router.get('/lab-orders', patientController.getLabOrders);
router.patch('/lab-orders/:id/select-lab', patientController.selectLabForOrder);

// Insurance Claims
router.get('/insurance-claims', patientController.getInsuranceClaims);
router.post('/insurance-claims', patientController.submitInsuranceClaim);

// Notifications
router.get('/notifications', patientController.getNotifications);
router.patch('/notifications/:id/read', patientController.markNotificationRead);

// Health Camps & Medicine
router.get('/health-camps', patientController.getHealthCamps);
router.post('/health-camps/:id/register', patientController.registerForCamp);
router.get('/medicine-confirmations', patientController.getMedicineConfirmations);
router.patch('/medicine-confirmations/:id/respond', patientController.respondToMedicineConfirmation);

// Emergency Access Logs
router.get('/emergency-logs', patientController.getEmergencyLogs);

module.exports = router;
