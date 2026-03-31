function createClientService({ clientRepository }) {
  return {
    listAll() {
      return clientRepository.listAll();
    },

    findById(id) {
      return clientRepository.findById(id);
    },

    save({ id, name, email, phone, notes }) {
      if (!name) {
        throw new Error('Nome do cliente é obrigatório.');
      }

      if (id) {
        clientRepository.update(id, { name, email, phone, notes });
        return { action: 'updated' };
      }

      clientRepository.create({ name, email, phone, notes });
      return { action: 'created' };
    },

    remove(id) {
      clientRepository.deleteById(id);
    },

    findOrCreateByContact({ name, email, phone, notes }) {
      let client = null;

      if (email) {
        client = clientRepository.findByEmail(email);
      }

      if (!client && phone) {
        client = clientRepository.findByPhone(phone);
      }

      if (client) {
        clientRepository.update(client.id, { name, email, phone, notes });
        return client.id;
      }

      return clientRepository.create({ name, email, phone, notes });
    },

  };
}

module.exports = {
  createClientService,
};
