const requireAuth = (req, res, next) => {
  if (req.session && req.session.userId) {
    return next();
  } else {
    return res.redirect('/auth/login');
  }
};

module.exports = requireAuth;