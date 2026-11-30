document.addEventListener('DOMContentLoaded', function () {
  const sidebar = document.getElementById('sidebar');
  const menuToggle = document.querySelector('.menu-toggle');
  const modalBackdrop = document.getElementById('modal-backdrop');
  const searchInput = document.getElementById('global-search');
  const currencyInputs = document.querySelectorAll('[data-currency-input]');
  const serviceSelect = document.getElementById('job-service');
  const totalInput = document.getElementById('job-total');

  function showToast(message, type, title) {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.setAttribute('aria-live', 'assertive');
      container.setAttribute('aria-atomic', 'true');
      document.body.appendChild(container);
    }
    const toastType = type === 'error' || type === 'danger' ? 'error' : 'success';
    const defaultTitle = toastType === 'error' ? 'No se pudo completar' : 'Operación exitosa';
    const icon = toastType === 'error'
      ? '<i class="fa-solid fa-circle-exclamation"></i>'
      : '<i class="fa-solid fa-circle-check"></i>';
    const toast = document.createElement('div');
    toast.className = 'toast ' + toastType;
    toast.setAttribute('role', toastType === 'error' ? 'alert' : 'status');
    toast.innerHTML =
      '<div class="toast-icon">' + icon + '</div>' +
      '<div class="toast-copy"><strong>' + (title || defaultTitle) + '</strong><span></span></div>' +
      '<button class="toast-close" type="button" aria-label="Cerrar aviso"><i class="fa-solid fa-xmark"></i></button>' +
      '<div class="toast-progress"></div>';
    toast.querySelector('.toast-copy span').textContent = message;
    container.appendChild(toast);
    const removeToast = function () {
      if (toast.classList.contains('toast-leaving')) return;
      toast.classList.add('toast-leaving');
      window.setTimeout(function () { toast.remove(); }, 260);
    };
    toast.querySelector('.toast-close').addEventListener('click', removeToast);
    window.setTimeout(function () {
      removeToast();
    }, 5200);
  }

  document.querySelectorAll('[data-server-messages] .django-message').forEach(function (message) {
    const isError = message.classList.contains('error');
    const lowerMessage = message.textContent.toLocaleLowerCase();
    let title = isError ? 'Revisa los datos ingresados' : 'Operación completada';
    if (lowerMessage.includes('registr')) title = 'Registro actualizado';
    if (lowerMessage.includes('estado')) title = 'Estado actualizado';
    if (lowerMessage.includes('pago')) title = 'Pago registrado';
    showToast(message.textContent, isError ? 'error' : 'success', title);
  });
  const serverMessages = document.querySelector('[data-server-messages]');
  if (serverMessages) serverMessages.remove();

  if (serviceSelect && totalInput) {
    serviceSelect.addEventListener('change', function () {
      const selected = serviceSelect.options[serviceSelect.selectedIndex];
      const price = selected ? selected.dataset.price : '';
      if (price) {
        totalInput.value = price.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
      }
    });
  }

  document.querySelectorAll('#quick-form, .inline-form, .payment-action').forEach(function (form) {
    form.addEventListener('submit', function (event) {
      if (!form.matches('#quick-form, .inline-form, .payment-action')) return;
      event.preventDefault();
      const submitButton = form.querySelector('button[type="submit"]');
      if (submitButton) submitButton.disabled = true;
      const data = new FormData(form);
      fetch(form.action, {
        method: 'POST',
        body: data,
        headers: { 'X-Requested-With': 'XMLHttpRequest' }
      })
        .then(function (response) {
          return response.json().catch(function () {
            throw new Error('No se pudo procesar la solicitud.');
          }).then(function (payload) {
            if (!response.ok) throw new Error(payload.message || 'No se pudo completar la operación.');
            return payload;
          });
        })
        .then(function (payload) {
          showToast(payload.message, 'success', payload.title);
          if (payload.reload) {
            window.setTimeout(function () { window.location.reload(); }, 700);
          } else {
            const statusSelect = form.querySelector('select[name="status"]');
            if (statusSelect) {
              const pill = form.closest('.jornada-item').querySelector('.state-pill');
              if (pill) pill.textContent = statusSelect.options[statusSelect.selectedIndex].text;
            }
          }
        })
        .catch(function (error) {
          showToast(error.message, 'error');
        })
        .finally(function () {
          if (submitButton) submitButton.disabled = false;
        });
    });
  });
  const startupOverlay = document.querySelector('[data-startup-overlay]');

  currencyInputs.forEach(function (input) {
    input.addEventListener('input', function () {
      const cursor = input.selectionStart || 0;
      const digitsBeforeCursor = input.value.slice(0, cursor).replace(/\D/g, '').length;
      const digits = input.value.replace(/\D/g, '');
      input.value = digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

      let nextCursor = 0;
      let countedDigits = 0;
      while (nextCursor < input.value.length && countedDigits < digitsBeforeCursor) {
        if (/\d/.test(input.value[nextCursor])) countedDigits += 1;
        nextCursor += 1;
      }
      input.setSelectionRange(nextCursor, nextCursor);
    });
  });

  document.querySelectorAll('form').forEach(function (form) {
    form.addEventListener('submit', function () {
      form.querySelectorAll('[data-currency-input]').forEach(function (input) {
        input.value = input.value.replace(/\./g, '');
      });
    });
  });

  if (startupOverlay) {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    startupOverlay.hidden = false;
    startupOverlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('startup-active');

    window.setTimeout(function () {
      startupOverlay.hidden = true;
      document.body.classList.remove('startup-active');
    }, prefersReducedMotion ? 450 : 3000);
  }

  function setModalOpen(isOpen) {
    if (!modalBackdrop) return;
    modalBackdrop.hidden = !isOpen;
    if (isOpen) {
      const firstField = modalBackdrop.querySelector('input');
      if (firstField) firstField.focus();
    }
  }

  if (menuToggle && sidebar) {
    menuToggle.addEventListener('click', function () {
      if (window.matchMedia('(max-width: 760px)').matches) {
        sidebar.classList.toggle('open');
        menuToggle.setAttribute('aria-expanded', String(sidebar.classList.contains('open')));
      } else {
        sidebar.classList.toggle('collapsed');
      }
    });

    document.addEventListener('click', function (event) {
      if (
        window.matchMedia('(max-width: 760px)').matches &&
        sidebar.classList.contains('open') &&
        !sidebar.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        sidebar.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  document.querySelectorAll('[data-open-modal]').forEach(function (button) {
    button.addEventListener('click', function () {
      setModalOpen(true);
    });
  });

  document.querySelectorAll('[data-close]').forEach(function (button) {
    button.addEventListener('click', function () {
      const element = document.getElementById(button.dataset.close);
      if (!element) return;
      if (element === modalBackdrop) {
        setModalOpen(false);
      } else {
        element.hidden = true;
      }
    });
  });

  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', function (event) {
      if (event.target === modalBackdrop) setModalOpen(false);
    });
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      setModalOpen(false);
      if (sidebar) sidebar.classList.remove('open');
    }
  });

  if (searchInput) {
    searchInput.addEventListener('input', function () {
      const query = searchInput.value.trim().toLocaleLowerCase();
      document.querySelectorAll('[data-search-list] .vehicle-card, .jornada-item, .payment-card').forEach(function (item) {
        item.hidden = !item.textContent.toLocaleLowerCase().includes(query);
      });
    });
  }
});
