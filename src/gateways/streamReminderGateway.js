const dayjs = require('dayjs');
const nodemailer = require('nodemailer');

function createStreamReminderGateway() {
  const transporter = nodemailer.createTransport({
    streamTransport: true,
    newline: 'unix',
    buffer: true,
  });

  return {
    async sendAppointmentReminder(appointment) {
      await transporter.sendMail({
        from: 'noreply@agendapro.local',
        to: appointment.client_email,
        subject: 'Lembrete de atendimento - AgendaPro',
        text: `Olá ${appointment.client_name}, seu atendimento ${appointment.service_name} está marcado para ${dayjs(
          appointment.scheduled_at
        ).format('DD/MM/YYYY HH:mm')}.`,
      });
    },
  };
}

module.exports = {
  createStreamReminderGateway,
};
