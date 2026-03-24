const express = require('express');
const router = express.Router();
const insuranceController = require('../controllers/insuranceController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

// All insurance routes require authentication and 'insurance' role
router.use(protect);
router.use(authorize('insurance'));

router.get('/claims', insuranceController.getClaims);
router.post('/access-requests', insuranceController.requestAccess);
router.get('/claims/:id/records', insuranceController.getClaimRecords);
router.patch('/claims/:id/decision', insuranceController.updateClaimDecision);
router.get('/analytics', insuranceController.getAnalytics);

module.exports = router;
