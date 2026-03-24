const authorize = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `Role '${req.user.role}' is not authorized to access this resource.`,
            });
        }

        // Doctors must be approved before accessing protected routes
        if (req.user.role === 'doctor' && req.user.approvalStatus !== 'approved') {
            return res.status(403).json({
                success: false,
                message: 'Your account has not been approved by the admin yet.',
            });
        }

        // Labs must be approved
        if (req.user.role === 'lab' && req.user.approvalStatus !== 'approved') {
            return res.status(403).json({
                success: false,
                message: 'Your lab account has not been approved by the admin yet.',
            });
        }

        // Insurance must be approved
        if (req.user.role === 'insurance' && req.user.approvalStatus !== 'approved') {
            return res.status(403).json({
                success: false,
                message: 'Your insurance company account has not been approved by the admin yet.',
            });
        }

        next();
    };
};

module.exports = { authorize };
