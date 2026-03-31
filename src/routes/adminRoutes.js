const express = require('express');

function createAdminRoutes({ requireAuth, adminController }) {
  const router = express.Router();

  router.get('/admin', requireAuth, adminController.dashboard);

  router.get('/admin/empresa', requireAuth, adminController.companyPage);

  router.post('/admin/empresa', requireAuth, adminController.saveCompany);

  router.get('/admin/clientes', requireAuth, adminController.clientsPage);

  router.post('/admin/clientes', requireAuth, adminController.saveClient);

  router.post('/admin/clientes/:id/delete', requireAuth, adminController.deleteClient);

  router.get('/admin/servicos', requireAuth, adminController.servicesPage);

  router.get('/admin/servicos/:id/editar', requireAuth, adminController.serviceEditPage);

  router.post('/admin/servicos', requireAuth, adminController.saveService);

  router.post('/admin/servicos/:id', requireAuth, adminController.updateService);

  router.post('/admin/servicos/:id/delete', requireAuth, adminController.deleteService);

  router.get('/admin/agendamentos', requireAuth, adminController.appointmentsPage);

  router.post('/admin/agendamentos', requireAuth, adminController.saveAppointment);

  router.post('/admin/agendamentos/:id/status', requireAuth, adminController.updateAppointmentStatus);

  router.post('/admin/agendamentos/:id/delete', requireAuth, adminController.deleteAppointment);

  router.get('/admin/historico', requireAuth, adminController.historyPage);

  router.post('/admin/lembretes', requireAuth, adminController.sendReminders);

  return router;
}

module.exports = {
  createAdminRoutes,
};
