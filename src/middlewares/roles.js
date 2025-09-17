const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required.' });
    }
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        message: `Access denied. Required role: ${roles.join(' or ')}.` 
      });
    }
    
    next();
  };
};

// Specific role middlewares for convenience
const requireAdmin = authorize('admin');
const requireUser = authorize('user');
const requireUserOrAdmin = authorize('user', 'admin');

module.exports = {
  authorize,
  requireAdmin,
  requireUser,
  requireUserOrAdmin
};