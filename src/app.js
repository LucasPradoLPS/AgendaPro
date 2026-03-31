const path = require('path');
const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const dayjs = require('dayjs');
const { db, initDb, nowIso } = require('./db');
const { setFlash } = require('./utils/flash');
const { createRequireAuth } = require('./middlewares/auth');
const { createAdminRepository } = require('./repositories/adminRepository');
const { createClientRepository } = require('./repositories/clientRepository');
const { createServiceRepository } = require('./repositories/serviceRepository');
const { createAppointmentRepository } = require('./repositories/appointmentRepository');
const { createAuthService } = require('./services/authService');
const { createClientService } = require('./services/clientService');
const { createServiceCatalogService } = require('./services/serviceCatalogService');
const { createAppointmentService } = require('./services/appointmentService');
const { createDashboardService } = require('./services/dashboardService');
const { createCompanyProfileService } = require('./services/companyProfileService');
const { createStreamReminderGateway } = require('./gateways/streamReminderGateway');
const { createPublicRoutes } = require('./routes/publicRoutes');
const { createAdminRoutes } = require('./routes/adminRoutes');
const { createPublicController } = require('./controllers/publicController');
const { createAdminController } = require('./controllers/adminController');

const app = express();
const PORT = process.env.PORT || 3000;

initDb();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'agenda-secret-dev',
    resave: false,
    saveUninitialized: false,
  })
);
app.use('/public', express.static(path.join(__dirname, '..', 'public')));

app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.flash = req.session.flash || null;
  req.session.flash = null;
  next();
});

const adminRepository = createAdminRepository({ db, nowIso });
const clientRepository = createClientRepository({ db, nowIso });
const serviceRepository = createServiceRepository({ db, nowIso });
const appointmentRepository = createAppointmentRepository({ db, nowIso });

const authService = createAuthService({
  adminRepository,
  passwordHasher: {
    compare: bcrypt.compareSync,
    hash: (value) => bcrypt.hashSync(value, 10),
  },
});

const clientService = createClientService({ clientRepository });
const serviceCatalogService = createServiceCatalogService({ serviceRepository });
const reminderGateway = createStreamReminderGateway();

const appointmentService = createAppointmentService({
  appointmentRepository,
  serviceCatalogService,
  clientService,
  reminderGateway,
  dateProvider: {
    getTomorrowDate: () => dayjs().add(1, 'day').format('YYYY-MM-DD'),
  },
});

const dashboardService = createDashboardService({
  clientRepository,
  appointmentRepository,
  serviceCatalogService,
});

const companyProfileService = createCompanyProfileService({ adminRepository });

const publicController = createPublicController({
  authService,
  serviceCatalogService,
  appointmentService,
  setFlash,
});

const adminController = createAdminController({
  dashboardService,
  clientService,
  serviceCatalogService,
  appointmentService,
  companyProfileService,
  setFlash,
});

const requireAuth = createRequireAuth({ setFlash });

app.use(
  createPublicRoutes({
    publicController,
  })
);

app.use(
  createAdminRoutes({
    requireAuth,
    adminController,
  })
);

app.use((req, res) => {
  res.status(404).render('404', {
    title: 'AgendaPro - Página não encontrada',
  });
});

app.use((error, req, res, next) => {
  // eslint-disable-next-line no-console
  console.error(error);

  res.status(500).render('500', {
    title: 'AgendaPro - Erro interno',
    message: 'Não foi possível concluir sua solicitação neste momento.',
  });
});

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
