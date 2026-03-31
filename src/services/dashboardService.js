function createDashboardService({ clientRepository, appointmentRepository, serviceCatalogService }) {
  return {
    getDataByDate(date) {
      return {
        totalClients: clientRepository.countAll(),
        appointmentsToday: appointmentRepository.countByDate(date),
        topServices: serviceCatalogService.findMostRequested(5),
        todayAgenda: appointmentRepository.listDashboardByDate(date),
      };
    },
  };
}

module.exports = {
  createDashboardService,
};
