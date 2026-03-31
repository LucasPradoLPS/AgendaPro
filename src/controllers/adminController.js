const dayjs = require('dayjs');

function createAdminController({
  dashboardService,
  clientService,
  serviceCatalogService,
  appointmentService,
  companyProfileService,
  setFlash,
}) {
  return {
    dashboard(req, res) {
      const date = req.query.date || dayjs().format('YYYY-MM-DD');
      const dashboard = dashboardService.getDataByDate(date);

      res.render('admin_dashboard', {
        title: 'Painel Admin',
        date,
        totalClients: dashboard.totalClients,
        appointmentsToday: dashboard.appointmentsToday,
        topServices: dashboard.topServices,
        todayAgenda: dashboard.todayAgenda,
      });
    },

    companyPage(req, res) {
      const company = companyProfileService.getByAdminId(req.session.user.id);
      return res.render('admin_empresa', {
        title: 'Admin - Minha Empresa',
        company,
      });
    },

    saveCompany(req, res) {
      try {
        const company = companyProfileService.updateByAdminId(req.session.user.id, req.body);

        req.session.user = {
          ...req.session.user,
          name: company.name,
          email: company.email,
        };

        setFlash(req, 'success', 'Informações da empresa atualizadas com sucesso.');
      } catch (error) {
        setFlash(req, 'danger', error.message);
      }

      return res.redirect('/admin/empresa');
    },

    clientsPage(req, res) {
      const clients = clientService.listAll();
      const editId = req.query.edit || null;
      const editingClient = editId ? clientService.findById(editId) : null;

      res.render('admin_clientes', {
        title: 'Admin - Clientes',
        clients,
        editingClient,
      });
    },

    saveClient(req, res) {
      try {
        const result = clientService.save(req.body);
        setFlash(
          req,
          'success',
          result.action === 'created'
            ? 'Cliente cadastrado com sucesso.'
            : 'Cliente atualizado com sucesso.'
        );
      } catch (error) {
        setFlash(req, 'danger', error.message);
      }

      return res.redirect('/admin/clientes');
    },

    deleteClient(req, res) {
      clientService.remove(req.params.id);
      setFlash(req, 'success', 'Cliente removido com sucesso.');
      return res.redirect('/admin/clientes');
    },

    servicesPage(req, res) {
      const services = serviceCatalogService.listAll();
      const editId = req.query.edit || req.params.id || null;
      const editingService = editId ? serviceCatalogService.findById(editId) : null;

      res.render('admin_servicos', {
        title: 'Admin - Serviços',
        services,
        editingService,
      });
    },

    serviceEditPage(req, res) {
      const services = serviceCatalogService.listAll();
      const editingService = serviceCatalogService.findById(req.params.id);

      if (!editingService) {
        setFlash(req, 'danger', 'Serviço não encontrado para edição.');
        return res.redirect('/admin/servicos');
      }

      return res.render('admin_servicos', {
        title: 'Admin - Serviços',
        services,
        editingService,
      });
    },

    saveService(req, res) {
      try {
        const result = serviceCatalogService.save(req.body);
        setFlash(
          req,
          'success',
          result.action === 'created'
            ? 'Serviço cadastrado com sucesso.'
            : 'Serviço atualizado com sucesso.'
        );
      } catch (error) {
        setFlash(req, 'danger', error.message);
      }

      return res.redirect('/admin/servicos');
    },

    updateService(req, res) {
      try {
        serviceCatalogService.save({
          ...req.body,
          id: req.params.id,
        });
        setFlash(req, 'success', 'Serviço atualizado com sucesso.');
      } catch (error) {
        setFlash(req, 'danger', error.message);
      }

      return res.redirect('/admin/servicos');
    },

    deleteService(req, res) {
      serviceCatalogService.remove(req.params.id);
      setFlash(req, 'success', 'Serviço removido com sucesso.');
      return res.redirect('/admin/servicos');
    },

    appointmentsPage(req, res) {
      const date = req.query.date || dayjs().format('YYYY-MM-DD');
      const services = serviceCatalogService.listActive();
      const clients = clientService.listAll();
      const appointments = appointmentService.listByDate(date);
      const editId = req.query.edit || null;
      const editingAppointment = editId ? appointmentService.findById(editId) : null;

      res.render('admin_agendamentos', {
        title: 'Admin - Agendamentos',
        date,
        appointments,
        services,
        clients,
        editingAppointment,
      });
    },

    saveAppointment(req, res) {
      try {
        if (req.body.id) {
          appointmentService.updateAdmin(req.body.id, req.body);
          setFlash(req, 'success', 'Agendamento atualizado com sucesso.');
        } else {
          appointmentService.createAdmin(req.body);
          setFlash(req, 'success', 'Agendamento criado com sucesso.');
        }
      } catch (error) {
        setFlash(req, 'danger', error.message);
      }

      return res.redirect('/admin/agendamentos');
    },

    updateAppointmentStatus(req, res) {
      try {
        appointmentService.updateStatus(req.params.id, req.body.status);
        setFlash(req, 'success', 'Status do agendamento atualizado.');
      } catch (error) {
        setFlash(req, 'danger', error.message);
      }

      return res.redirect('/admin/agendamentos');
    },

    deleteAppointment(req, res) {
      appointmentService.remove(req.params.id);
      setFlash(req, 'success', 'Agendamento removido com sucesso.');
      return res.redirect('/admin/agendamentos');
    },

    historyPage(req, res) {
      const from = req.query.from || '';
      const to = req.query.to || '';
      const status = req.query.status || '';

      const history = appointmentService.listHistory({ from, to, status });

      res.render('admin_historico', {
        title: 'Admin - Histórico',
        history,
        filters: { from, to, status },
      });
    },

    async sendReminders(req, res) {
      const sent = await appointmentService.sendRemindersForTomorrow();

      if (!sent) {
        setFlash(req, 'info', 'Não há lembretes pendentes para amanhã.');
        return res.redirect('/admin');
      }

      setFlash(req, 'success', `Lembretes enviados para ${sent} cliente(s).`);
      return res.redirect('/admin');
    },
  };
}

module.exports = {
  createAdminController,
};
