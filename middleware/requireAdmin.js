const requireAdmin = (req, res, next) => {
  if (!req.session.userId) {
    return res.redirect('/auth/login');
  }

  if (req.session.role !== 'ADMIN') {
    return res.status(403).send('Access denied. Admin role required.');
  }

  next();
};

module.exports = requireAdmin;