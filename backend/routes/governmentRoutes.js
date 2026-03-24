const express = require('express');
const router = express.Router();
const governmentController = require('../controllers/governmentController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

router.use(protect);
router.use(authorize('government'));

router.post('/health-camps', governmentController.createHealthCamp);
router.get('/health-camps', governmentController.getHealthCamps);

router.post('/medicine-distribution', governmentController.recordMedicineDistribution);
router.get('/medicine-distribution', governmentController.getMedicineDistributions);

router.get('/analytics', governmentController.getAnalytics);
router.get('/audit-logs', governmentController.getAuditLogs);
router.get('/emergency-logs', governmentController.getEmergencyLogs);

module.exports = router;
