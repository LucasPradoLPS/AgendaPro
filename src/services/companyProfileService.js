function createCompanyProfileService({ adminRepository }) {
  return {
    getByAdminId(adminId) {
      return adminRepository.findById(adminId);
    },

    updateByAdminId(adminId, formData) {
      const name = (formData.name || '').trim();
      const email = (formData.email || '').trim().toLowerCase();

      if (!name || !email) {
        throw new Error('Nome da empresa e e-mail são obrigatórios.');
      }

      try {
        adminRepository.updateProfile(adminId, {
          name,
          email,
          businessPhone: (formData.business_phone || '').trim() || null,
          businessWhatsapp: (formData.business_whatsapp || '').trim() || null,
          businessAddress: (formData.business_address || '').trim() || null,
          publicHeadline: (formData.public_headline || '').trim() || null,
          publicDescription: (formData.public_description || '').trim() || null,
        });
      } catch (error) {
        if (String(error.message || '').includes('UNIQUE')) {
          throw new Error('Esse e-mail já está em uso por outra empresa.');
        }

        throw error;
      }

      return adminRepository.findById(adminId);
    },
  };
}

module.exports = {
  createCompanyProfileService,
};
