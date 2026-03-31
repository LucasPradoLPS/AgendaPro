const express = require('express');

function createPublicRoutes({ publicController }) {
  const router = express.Router();

  router.get('/', publicController.home);

  router.get('/servicos', publicController.services);

  router.get('/agendamento', publicController.bookingForm);

  router.post('/agendamento', publicController.createBooking);

  router.get('/api/disponibilidade', publicController.availabilityJson);

  router.get('/contato', publicController.contact);

  router.get('/cadastro', publicController.registerForm);

  router.post('/cadastro', publicController.register);

  router.get('/visitas', publicController.visitsPage);

  router.post('/visitas', publicController.searchVisits);

  router.get('/login', publicController.loginForm);

  router.post('/login', publicController.login);

  router.get('/logout', publicController.logout);

  return router;
}

module.exports = {
  createPublicRoutes,
};
