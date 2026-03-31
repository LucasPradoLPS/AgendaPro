(function initAgendaProUI() {
  function setupLoadingForms() {
    document.querySelectorAll('form[data-loading]').forEach((form) => {
      form.addEventListener('submit', () => {
        const button = form.querySelector('button[type="submit"]');
        if (!button) {
          return;
        }

        if (!form.checkValidity()) {
          return;
        }

        const loadingText = button.getAttribute('data-loading-text') || 'Processando...';
        button.dataset.originalText = button.textContent;
        button.textContent = loadingText;
        button.disabled = true;
      });
    });
  }

  function setupContactValidation() {
    document.querySelectorAll('form[data-require-contact]').forEach((form) => {
      const emailInput = form.querySelector('input[name="client_email"]');
      const phoneInput = form.querySelector('input[name="client_phone"]');
      if (!emailInput || !phoneInput) {
        return;
      }

      const validate = () => {
        const hasEmail = Boolean(emailInput.value.trim());
        const hasPhone = Boolean(phoneInput.value.trim());
        const message = hasEmail || hasPhone
          ? ''
          : 'Informe telefone ou e-mail para contato.';

        emailInput.setCustomValidity(message);
        phoneInput.setCustomValidity(message);
      };

      emailInput.addEventListener('input', validate);
      phoneInput.addEventListener('input', validate);
      form.addEventListener('submit', validate);
      validate();
    });
  }

  async function loadAvailability() {
    const dateInput = document.getElementById('availabilityDate');
    const grid = document.getElementById('availabilityGrid');
    const hiddenScheduledAt = document.getElementById('scheduled_at');
    const selectedSlotText = document.getElementById('selectedSlotText');
    if (!dateInput || !grid) {
      return;
    }

    const date = dateInput.value;
    if (!date) {
      grid.innerHTML = '<p class="text-muted small mb-0">Escolha uma data para consultar os horários.</p>';
      return;
    }

    grid.innerHTML = '<div class="spinner-border spinner-border-sm text-secondary" role="status"></div>';

    try {
      const response = await fetch(`/api/disponibilidade?date=${encodeURIComponent(date)}`);
      const data = await response.json();

      if (!response.ok) {
        grid.innerHTML = `<p class="text-danger small mb-0">${data.message || 'Falha ao carregar horários.'}</p>`;
        return;
      }

      grid.innerHTML = data.slots
        .map((slot) => {
          const className = slot.occupied ? 'slot-occupied' : 'slot-free';
          const label = slot.occupied ? 'Ocupado' : 'Livre';
          if (slot.occupied) {
            return `<span class="availability-slot ${className}">${slot.time} · ${label}</span>`;
          }

          return `<button type="button" class="availability-slot ${className} slot-select-btn" data-time="${slot.time}">${slot.time} · ${label}</button>`;
        })
        .join('');

      grid.querySelectorAll('.slot-select-btn').forEach((button) => {
        button.addEventListener('click', () => {
          const selectedTime = button.getAttribute('data-time');
          if (!selectedTime) {
            return;
          }

          grid.querySelectorAll('.slot-select-btn').forEach((item) => item.classList.remove('slot-selected'));
          button.classList.add('slot-selected');

          if (hiddenScheduledAt) {
            hiddenScheduledAt.value = `${date}T${selectedTime}`;
          }

          if (selectedSlotText) {
            selectedSlotText.textContent = `Horário selecionado: ${selectedTime} em ${date.split('-').reverse().join('/')}`;
          }
        });
      });
    } catch (error) {
      grid.innerHTML = '<p class="text-danger small mb-0">Erro de conexão ao buscar disponibilidade.</p>';
    }
  }

  function setupAvailability() {
    const trigger = document.getElementById('loadAvailability');
    const dateInput = document.getElementById('availabilityDate');
    const bookingForm = document.getElementById('bookingForm');
    const hiddenScheduledAt = document.getElementById('scheduled_at');
    const selectedSlotText = document.getElementById('selectedSlotText');
    if (!trigger || !dateInput) {
      return;
    }

    const today = new Date();
    dateInput.value = today.toISOString().slice(0, 10);

    trigger.addEventListener('click', loadAvailability);
    dateInput.addEventListener('change', () => {
      if (hiddenScheduledAt) {
        hiddenScheduledAt.value = '';
      }

      if (selectedSlotText) {
        selectedSlotText.textContent = 'Nenhum horário selecionado.';
      }

      loadAvailability();
    });

    if (bookingForm && hiddenScheduledAt) {
      bookingForm.addEventListener('submit', (event) => {
        if (hiddenScheduledAt.value) {
          return;
        }

        event.preventDefault();
        if (selectedSlotText) {
          selectedSlotText.textContent = 'Selecione um horário livre para continuar.';
          selectedSlotText.classList.remove('text-muted');
          selectedSlotText.classList.add('text-danger');
        }
      });
    }

    loadAvailability();
  }

  setupLoadingForms();
  setupContactValidation();
  setupAvailability();
})();
