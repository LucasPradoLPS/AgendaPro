const { APPOINTMENT_STATUS, isValidAppointmentStatus } = require('../domain/appointmentStatus');

function createAppointmentService({
  appointmentRepository,
  serviceCatalogService,
  clientService,
  reminderGateway,
  dateProvider,
}) {
  return {
    getDailyAvailability(date) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) {
        throw new Error('Data inválida para consulta de disponibilidade.');
      }

      const appointments = appointmentRepository.listByDate(date);
      const occupied = new Set(appointments.map((item) => String(item.scheduled_at).slice(11, 16)));
      const slots = [];

      for (let hour = 8; hour <= 19; hour += 1) {
        for (let minute = 0; minute <= 30; minute += 30) {
          if (hour === 19 && minute > 0) {
            continue;
          }

          const time = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
          slots.push({
            time,
            occupied: occupied.has(time),
          });
        }
      }

      return slots;
    },

    isValidStatus(status) {
      return isValidAppointmentStatus(status);
    },

    createPublic({ client_name, client_email, client_phone, service_id, scheduled_at, notes }) {
      if (!client_name || !scheduled_at) {
        throw new Error('Preencha nome e data/hora do atendimento.');
      }

      let service = null;

      if (service_id) {
        service = serviceCatalogService.ensureActiveService(service_id);
      }

      if (!service) {
        const activeServices = serviceCatalogService.listActive();
        service = activeServices.length ? activeServices[0] : null;
      }

      if (!service) {
        throw new Error('Nenhum serviço ativo disponível para agendamento.');
      }

      const clientId = clientService.findOrCreateByContact({
        name: client_name,
        email: client_email,
        phone: client_phone,
        notes: null,
      });

      appointmentRepository.create({
        clientId,
        serviceId: service.id,
        scheduledAt: scheduled_at,
        status: APPOINTMENT_STATUS.PENDING,
        origin: 'publico',
        notes,
      });
    },

    createAdmin({ client_id, service_id, scheduled_at, notes }) {
      if (!client_id || !service_id || !scheduled_at) {
        throw new Error('Preencha cliente, serviço e data/hora.');
      }

      appointmentRepository.create({
        clientId: client_id,
        serviceId: service_id,
        scheduledAt: scheduled_at,
        status: APPOINTMENT_STATUS.CONFIRMED,
        origin: 'admin',
        notes,
      });
    },

    listByDate(date) {
      return appointmentRepository.listByDate(date);
    },

    listHistory(filters) {
      if (filters.status && !isValidAppointmentStatus(filters.status)) {
        return appointmentRepository.listHistory({ ...filters, status: '' });
      }

      return appointmentRepository.listHistory(filters);
    },

    listScheduledVisitsByContact({ email, phone }) {
      const cleanEmail = (email || '').trim();
      const cleanPhone = (phone || '').trim();

      if (!cleanEmail && !cleanPhone) {
        throw new Error('Informe e-mail ou telefone para consultar suas visitas.');
      }

      return appointmentRepository.listByClientContact({
        email: cleanEmail || null,
        phone: cleanPhone || null,
      });
    },

    updateStatus(id, status) {
      if (!isValidAppointmentStatus(status)) {
        throw new Error('Status inválido.');
      }

      appointmentRepository.updateStatus(id, status);
    },

    findById(id) {
      return appointmentRepository.findById(id);
    },

    updateAdmin(id, { client_id, service_id, scheduled_at, notes }) {
      if (!client_id || !service_id || !scheduled_at) {
        throw new Error('Preencha cliente, serviço e data/hora.');
      }

      appointmentRepository.updateAppointment(id, {
        clientId: client_id,
        serviceId: service_id,
        scheduledAt: scheduled_at,
        notes,
      });
    },

    remove(id) {
      appointmentRepository.deleteById(id);
    },

    async sendRemindersForTomorrow() {
      const tomorrow = dateProvider.getTomorrowDate();
      const appointments = appointmentRepository.listReminderCandidates(tomorrow);

      if (!appointments.length) {
        return 0;
      }

      for (const item of appointments) {
        await reminderGateway.sendAppointmentReminder(item);
        appointmentRepository.markReminderSent(item.id);
      }

      return appointments.length;
    },
  };
}

module.exports = {
  createAppointmentService,
};
