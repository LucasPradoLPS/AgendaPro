function createPublicController({
  authService,
  serviceCatalogService,
  appointmentService,
  setFlash,
}) {
  return {
    home(req, res) {
      const services = serviceCatalogService.listActive();
      res.render('home', { title: 'AgendaPro - Início', services });
    },

    services(req, res) {
      const services = serviceCatalogService.listActive();
      res.render('servicos', { title: 'AgendaPro - Serviços', services });
    },

    bookingForm(req, res) {
      const companyProfile = authService.findDefaultPublicProfile();
      const services = serviceCatalogService.listActive();
      return res.render('agendamento_publico', {
        title: 'AgendaPro - Agendamento',
        services,
        companyProfile,
        bookingAction: '/agendamento',
      });
    },

    createBooking(req, res) {
      const companyProfile = authService.findDefaultPublicProfile();

      try {
        appointmentService.createPublic(req.body);
        setFlash(
          req,
          'success',
          companyProfile
            ? `Agendamento enviado com sucesso para ${companyProfile.name}! Em breve você receberá confirmação.`
            : 'Agendamento enviado com sucesso! Em breve você receberá confirmação.'
        );
      } catch (error) {
        setFlash(req, 'danger', error.message);
      }

      return res.redirect('/agendamento');
    },

    availabilityJson(req, res) {
      try {
        const date = req.query.date;
        const slots = appointmentService.getDailyAvailability(date);
        return res.json({ date, slots });
      } catch (error) {
        return res.status(400).json({
          message: error.message,
          slots: [],
        });
      }
    },

    contact(req, res) {
      let companyProfile = null;

      if (!companyProfile && req.session.user && req.session.user.email) {
        companyProfile = authService.findPublicProfileByEmail(req.session.user.email);
      }

      if (!companyProfile) {
        companyProfile = authService.findDefaultPublicProfile();
      }

      return res.render('contato', {
        title: 'AgendaPro - Contato',
        companyProfile,
      });
    },

    registerForm(req, res) {
      return res.render('cadastro', { title: 'AgendaPro - Cadastro da Empresa' });
    },

    register(req, res) {
      try {
        authService.registerCompany(req.body);
        setFlash(
          req,
          'success',
          'Conta empresarial criada com sucesso. Faça login para acessar o painel administrativo.'
        );
        return res.redirect('/login');
      } catch (error) {
        setFlash(req, 'danger', error.message);
        return res.redirect('/cadastro');
      }
    },

    visitsPage(req, res) {
      const email = (req.query.email || '').trim();
      const phone = (req.query.phone || '').trim();
      let visits = [];

      if (email || phone) {
        try {
          visits = appointmentService.listScheduledVisitsByContact({ email, phone });
        } catch (error) {
          setFlash(req, 'danger', error.message);
        }
      }

      return res.render('visitas', {
        title: 'AgendaPro - Minhas Visitas',
        visits,
        filters: { email, phone },
      });
    },

    searchVisits(req, res) {
      const email = encodeURIComponent((req.body.email || '').trim());
      const phone = encodeURIComponent((req.body.phone || '').trim());
      return res.redirect(`/visitas?email=${email}&phone=${phone}`);
    },

    loginForm(req, res) {
      if (req.session.user) {
        return res.redirect('/admin');
      }

      return res.render('login', { title: 'AgendaPro - Login' });
    },

    login(req, res) {
      const user = authService.authenticate(req.body);

      if (!user) {
        setFlash(req, 'danger', 'E-mail ou senha inválidos.');
        return res.redirect('/login');
      }

      req.session.user = user;
      setFlash(req, 'success', `Bem-vindo(a), ${user.name}!`);
      return res.redirect('/admin');
    },

    logout(req, res) {
      req.session.destroy(() => {
        res.redirect('/');
      });
    },
  };
}

module.exports = {
  createPublicController,
};
