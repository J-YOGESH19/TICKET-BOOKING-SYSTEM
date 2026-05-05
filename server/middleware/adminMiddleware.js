const adminCheck = (req, res, next) => {
  if (req.user && (req.user.role === 'admin' || req.user.role === 'faculty')) {
    next();
  } else {
    res.status(403).json({ message: 'Not authorized as an admin or faculty' });
  }
};

module.exports = { adminCheck };
