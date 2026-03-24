const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const authController = require('../controllers/authController');
const { protect } = require('../middleware/auth');

// Add stricter rate limit for login as requested by user
const loginLimiter = rateLimit({
    windowMs: 1 * 60 * 1000, // 1 minute
    max: 5, // 5 requests per minute
    message: { success: false, message: 'Too many login attempts, please try again after a minute' }
});

router.post('/register', authController.register);
router.post('/login', loginLimiter, authController.login);
router.post('/connect-wallet', protect, authController.connectWallet);

module.exports = router;
