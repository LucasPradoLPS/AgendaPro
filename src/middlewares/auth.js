function createRequireAuth({ setFlash }) {
  return function requireAuth(req, res, next) {
    if (!req.session.user) {
      setFlash(req, 'warning', 'Faça login para acessar o painel administrativo.');
      return res.redirect('/login');
    }

    return next();
  };
}

module.exports = {
  createRequireAuth,
};
