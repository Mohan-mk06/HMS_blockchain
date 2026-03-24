const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

router.use(protect);
router.use(authorize('admin'));

// Approvals
router.get('/pending/doctors', adminController.getPendingDoctors);
router.patch('/doctors/:id/approve', adminController.approveDoctor);
router.patch('/doctors/:id/reject', adminController.rejectDoctor);

router.get('/pending/labs', adminController.getPendingLabs);
router.patch('/labs/:id/approve', adminController.approveLab);
router.patch('/labs/:id/reject', adminController.rejectLab);

router.get('/pending/insurance', adminController.getPendingInsurance);
router.patch('/insurance/:id/approve', adminController.approveInsurance);
router.patch('/insurance/:id/reject', adminController.rejectInsurance);

// User Management
router.get('/users', adminController.getAllUsers);
router.patch('/users/:id/status', adminController.updateUserStatus); // Activate/suspend

// System Monitoring
router.get('/logs', adminController.getAuditLogs);
router.get('/statistics', adminController.getSystemStatistics);

// Emergency co-approvals
router.post('/emergency-access/:id/approve', adminController.approveEmergencyAccess);

// Government Account Creation
router.post('/government-accounts', adminController.createGovernmentAccount);

module.exports = router;
