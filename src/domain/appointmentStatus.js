const APPOINTMENT_STATUS = Object.freeze({
  PENDING: 'pendente',
  CONFIRMED: 'confirmado',
  CANCELED: 'cancelado',
  COMPLETED: 'concluido',
});

const VALID_APPOINTMENT_STATUS = new Set(Object.values(APPOINTMENT_STATUS));

function isValidAppointmentStatus(status) {
  return VALID_APPOINTMENT_STATUS.has(status);
}

module.exports = {
  APPOINTMENT_STATUS,
  isValidAppointmentStatus,
};
