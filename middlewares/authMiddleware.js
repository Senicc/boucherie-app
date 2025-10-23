exports.ensureAuthenticated = (req, res, next) => {
  if (req.session.user && req.session.user.IDUser) {
    return next();
  }
  req.flash('error_msg', 'Veuillez vous connecter pour accéder à cette page');
  res.redirect('/login');
};