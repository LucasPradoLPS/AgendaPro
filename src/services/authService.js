function createAuthService({ adminRepository, passwordHasher }) {
  function toSlug(value) {
    return String(value || '')
      .normalize('NFD')
      .replace(/[^\w\s-]/g, '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '-');
  }

  return {
    authenticate({ email, password }) {
      const admin = adminRepository.findByEmail(email);

      if (!admin || !passwordHasher.compare(password || '', admin.password_hash)) {
        return null;
      }

      return {
        id: admin.id,
        name: admin.name,
        email: admin.email,
      };
    },

    registerCompany({
      company_name,
      email,
      password,
      password_confirm,
      business_phone,
      business_whatsapp,
      business_address,
      public_headline,
      public_description,
    }) {
      const companyName = (company_name || '').trim();
      const cleanEmail = (email || '').trim().toLowerCase();
      const businessPhone = (business_phone || '').trim();
      const businessWhatsapp = (business_whatsapp || '').trim();
      const businessAddress = (business_address || '').trim();
      const publicHeadline = (public_headline || '').trim();
      const publicDescription = (public_description || '').trim();

      if (!companyName || !cleanEmail || !password) {
        throw new Error('Preencha nome da empresa, e-mail e senha.');
      }

      if (!businessPhone && !businessWhatsapp) {
        throw new Error('Informe pelo menos um contato: telefone ou WhatsApp.');
      }

      if (password.length < 6) {
        throw new Error('A senha precisa ter pelo menos 6 caracteres.');
      }

      if (password !== (password_confirm || '')) {
        throw new Error('A confirmação de senha não confere.');
      }

      const existingAdmin = adminRepository.findByEmail(cleanEmail);
      if (existingAdmin) {
        throw new Error('Já existe uma conta empresarial com este e-mail.');
      }

      const passwordHash = passwordHasher.hash(password);
      adminRepository.create({
        name: companyName,
        email: cleanEmail,
        passwordHash,
        businessPhone: businessPhone || null,
        businessWhatsapp: businessWhatsapp || null,
        businessAddress: businessAddress || null,
        publicHeadline: publicHeadline || null,
        publicDescription: publicDescription || null,
      });

      return {
        name: companyName,
        email: cleanEmail,
        slug: toSlug(companyName),
      };
    },

    findPublicProfileBySlug(slug) {
      const normalizedSlug = toSlug(slug);
      const profiles = adminRepository.listAll();

      return profiles.find((item) => toSlug(item.name) === normalizedSlug) || null;
    },

    findPublicProfileByEmail(email) {
      if (!email) {
        return null;
      }

      const profiles = adminRepository.listAll();
      return profiles.find((item) => item.email === email) || null;
    },

    findDefaultPublicProfile() {
      const profiles = adminRepository.listAll();
      return profiles.length ? profiles[0] : null;
    },

    toPublicSlug(name) {
      return toSlug(name);
    },
  };
}

module.exports = {
  createAuthService,
};
