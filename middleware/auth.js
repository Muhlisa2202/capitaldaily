const { logger } = require('../utils/logger');

function isAuthenticated(req, res, next) {
    if (req.session && req.session.userId) {
        return next();
    }
    logger.warn(`Unauthorized access attempt to ${req.originalUrl} from IP: ${req.ip}`);
    res.redirect('/login');
}

function isNotAuthenticated(req, res, next) {
    if (req.session && req.session.userId) {
        return res.redirect('/');
    }
    next();
}

function isAdmin(req, res, next) {
    if (req.session && req.session.user && req.session.user.role === 'admin') {
        return next();
    }
    logger.warn(`Admin access denied for user: ${req.session?.user?.username || 'Guest'}`);
    res.status(403).json({
        success: false,
        message: 'Sizda bu sahifaga kirish huquqi yo\'q'
    });
}

function isManager(req, res, next) {
    if (req.session && req.session.user && req.session.user.role === 'manager') {
        return next();
    }
    logger.warn(`Manager access denied for user: ${req.session?.user?.username || 'Guest'}`);
    res.status(403).render('error', {
        message: 'Bu sahifa faqat menejerlar uchun',
        user: req.session.user
    });
}

function isAdminOrManager(req, res, next) {
    if (req.session && req.session.user && 
        (req.session.user.role === 'admin' || req.session.user.role === 'manager')) {
        return next();
    }
    logger.warn(`Admin/Manager access denied for user: ${req.session?.user?.username || 'Guest'}`);
    res.status(403).json({
        success: false,
        message: 'Sizda bu sahifaga kirish huquqi yo\'q'
    });
}

module.exports = { 
    isAuthenticated, 
    isNotAuthenticated,
    isAdmin,
    isManager,
    isAdminOrManager
};
