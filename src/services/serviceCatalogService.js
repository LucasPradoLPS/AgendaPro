function createServiceCatalogService({ serviceRepository }) {
  return {
    listActive() {
      return serviceRepository.listActive();
    },

    listAll() {
      return serviceRepository.listAll();
    },

    findById(id) {
      return serviceRepository.findById(id);
    },

    ensureActiveService(serviceId) {
      return serviceRepository.findActiveById(serviceId);
    },

    save({ id, name, description, duration_minutes, price, active }) {
      if (!name || !duration_minutes || price === undefined || price === null || price === '') {
        throw new Error('Preencha nome, duração e preço do serviço.');
      }

      const durationMinutes = Number(duration_minutes);
      const normalizedPrice = Number(String(price).replace(',', '.'));

      if (!Number.isFinite(durationMinutes) || durationMinutes <= 0) {
        throw new Error('A duração do serviço deve ser maior que zero.');
      }

      if (!Number.isFinite(normalizedPrice) || normalizedPrice <= 0) {
        throw new Error('O preço do serviço deve ser maior que zero.');
      }

      const payload = {
        name,
        description,
        durationMinutes,
        price: normalizedPrice,
        active: active ? 1 : 0,
      };

      if (id) {
        serviceRepository.update(id, payload);
        return { action: 'updated' };
      }

      serviceRepository.create(payload);
      return { action: 'created' };
    },

    remove(id) {
      serviceRepository.deleteById(id);
    },

    findMostRequested(limit) {
      return serviceRepository.findMostRequested(limit);
    },
  };
}

module.exports = {
  createServiceCatalogService,
};
