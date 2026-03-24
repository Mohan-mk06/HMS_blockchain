const express = require('express');
const router = express.Router();
const labController = require('../controllers/labController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

const multer = require('multer');
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 }
});

router.use(protect);
router.use(authorize('lab'));

router.get('/orders', labController.getIncomingOrders);
router.patch('/orders/:id/accept', labController.acceptOrder);
router.patch('/orders/:id/reject', labController.rejectOrder);
router.patch('/orders/:id/schedule', labController.scheduleAppointment);
router.patch('/orders/:id/process', labController.processOrder);
router.post('/orders/:id/upload-report', upload.single('file'), labController.uploadReport);
router.get('/reports', labController.getCompletedReports);

module.exports = router;
