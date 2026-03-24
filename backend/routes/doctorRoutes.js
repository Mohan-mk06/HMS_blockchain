const express = require('express');
const router = express.Router();
const doctorController = require('../controllers/doctorController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

const multer = require('multer');
// 10MB memory storage for encryption before IPFS
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 }
});

// All doctor routes require authentication and 'doctor' role
router.use(protect);
router.use(authorize('doctor'));

// Patients
router.get('/patients/search', doctorController.searchPatient);

// Access Requests
router.post('/access-requests', doctorController.requestAccess);
router.get('/access-requests', doctorController.getSentRequests);
router.get('/approved-patients', doctorController.getApprovedPatients);

// Consultations & Records
router.post('/consultations', upload.single('file'), doctorController.createConsultation);
router.get('/consultations', doctorController.getAllConsultations);
router.get('/consultations/:dhid', doctorController.getConsultationsForPatient);
router.get('/patients/:dhid/emergency-summary', doctorController.getEmergencySummary);

// Lab Orders
router.post('/lab-orders', doctorController.orderLabTest);
router.get('/lab-orders', doctorController.getLabOrders);
router.get('/lab-results', doctorController.getAllLabResults);
router.get('/lab-results/:dhid', doctorController.getLabResultsForPatient);

// Appointments & Availability
router.get('/appointments', doctorController.getAppointments);
router.post('/appointments/request', doctorController.requestAppointment);
router.patch('/appointments/:id/status', doctorController.updateAppointmentStatus);
router.post('/availability', doctorController.setAvailability);
router.get('/availability', doctorController.getAvailability);

// Emergency Access
router.post('/emergency-access', doctorController.requestEmergencyAccess);
router.get('/emergency-access', doctorController.getEmergencyAccessLogs);

module.exports = router;
