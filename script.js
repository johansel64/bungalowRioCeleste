const menuButton = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('.main-nav');

if (menuButton && mainNav) {
  const setMenu = (isOpen) => {
    const isSpanish = document.documentElement.lang.startsWith('es');
    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.setAttribute('aria-label', isOpen
      ? (isSpanish ? 'Cerrar menú' : 'Close menu')
      : (isSpanish ? 'Abrir menú' : 'Open menu'));
    mainNav.classList.toggle('is-open', isOpen);
    document.body.classList.toggle('menu-open', isOpen);
  };

  menuButton.addEventListener('click', () => {
    setMenu(menuButton.getAttribute('aria-expanded') !== 'true');
  });

  mainNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenu(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setMenu(false);
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 760) setMenu(false);
  });
}

document.querySelectorAll('[data-year]').forEach((node) => {
  node.textContent = new Date().getFullYear();
});

const inquiryForm = document.querySelector('[data-inquiry-form]');

if (inquiryForm) {
  const isSpanish = document.documentElement.lang.startsWith('es');
  const arrivalInput = inquiryForm.querySelector('[data-arrival]');
  const daysInput = inquiryForm.querySelector('[data-days]');
  const adultsInput = inquiryForm.querySelector('[data-adults]');
  const childrenInput = inquiryForm.querySelector('[data-children]');
  const nameInput = inquiryForm.querySelector('[data-guest-name]');
  const departureOutput = inquiryForm.querySelector('[data-departure-date]');
  const guestSummary = inquiryForm.querySelector('[data-guest-summary]');
  const statusOutput = inquiryForm.querySelector('[data-form-status]');
  const locale = isSpanish ? 'es-CR' : 'en-US';

  const today = new Date();
  const localToday = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('-');
  arrivalInput.min = localToday;

  const formatDate = (date) => new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);

  const getStayDates = () => {
    if (!arrivalInput.value || !daysInput.value) return null;
    const days = Number(daysInput.value);
    if (!Number.isInteger(days) || days < 1 || days > 30) return null;
    const arrival = new Date(`${arrivalInput.value}T12:00:00`);
    const departure = new Date(arrival);
    departure.setDate(departure.getDate() + days);
    return { arrival, departure, days };
  };

  const updateDeparture = () => {
    const dates = getStayDates();
    departureOutput.textContent = dates
      ? formatDate(dates.departure)
      : (isSpanish ? 'Selecciona tu fecha de llegada' : 'Select an arrival date');
  };

  const updateGuestSummary = () => {
    const hasAdultCount = adultsInput.value !== '';
    const hasChildCount = childrenInput.value !== '';
    const adults = Number(adultsInput.value);
    const children = Number(childrenInput.value);
    const total = adults + children;

    childrenInput.setCustomValidity(
      hasAdultCount && hasChildCount && total > 20
        ? (isSpanish ? 'El total no puede superar las 20 personas.' : 'The total cannot exceed 20 guests.')
        : '',
    );

    if (!hasAdultCount || !hasChildCount) {
      guestSummary.textContent = isSpanish ? 'Indica adultos y niños' : 'Enter adults and children';
      return;
    }

    guestSummary.textContent = isSpanish
      ? `${total} ${total === 1 ? 'persona en total' : 'personas en total'}`
      : `${total} ${total === 1 ? 'guest total' : 'guests total'}`;
  };

  [arrivalInput, daysInput].forEach((input) => {
    input.addEventListener('input', updateDeparture);
    input.addEventListener('change', updateDeparture);
  });

  [adultsInput, childrenInput].forEach((input) => {
    input.addEventListener('input', updateGuestSummary);
    input.addEventListener('change', updateGuestSummary);
  });

  inquiryForm.addEventListener('submit', (event) => {
    event.preventDefault();
    updateGuestSummary();
    if (!inquiryForm.reportValidity()) return;

    const dates = getStayDates();
    const adults = Number(adultsInput.value);
    const children = Number(childrenInput.value);
    const guests = adults + children;
    if (!dates || !Number.isInteger(adults) || adults < 1 || !Number.isInteger(children) || children < 0 || guests > 20) return;

    const name = nameInput.value.trim();
    const message = isSpanish
      ? [
          'Hola, quiero consultar disponibilidad en Bungalows Sol y Luna.',
          name ? `Nombre: ${name}` : null,
          `Fecha de llegada: ${formatDate(dates.arrival)}`,
          `Días / noches: ${dates.days}`,
          `Fecha de salida estimada: ${formatDate(dates.departure)}`,
          `Adultos: ${adults}`,
          `Niños: ${children}`,
          `Total de personas: ${guests}`,
        ].filter(Boolean).join('\n')
      : [
          'Hello, I would like to check availability at Bungalows Sol y Luna.',
          name ? `Name: ${name}` : null,
          `Arrival date: ${formatDate(dates.arrival)}`,
          `Days / nights: ${dates.days}`,
          `Estimated departure: ${formatDate(dates.departure)}`,
          `Adults: ${adults}`,
          `Children: ${children}`,
          `Total guests: ${guests}`,
        ].filter(Boolean).join('\n');

    const channel = event.submitter?.value || 'whatsapp';
    if (channel === 'email') {
      const subject = isSpanish
        ? 'Consulta de disponibilidad - Bungalows Sol y Luna'
        : 'Availability inquiry - Bungalows Sol y Luna';
      window.location.href = `mailto:bungalowsrioceleste@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
      statusOutput.textContent = isSpanish
        ? 'Se abrirá tu aplicación de correo con la consulta lista para enviar.'
        : 'Your email app will open with the inquiry ready to send.';
      return;
    }

    const whatsappUrl = `https://wa.me/50684778686?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    statusOutput.textContent = isSpanish
      ? 'Se abrió WhatsApp con los detalles de tu consulta.'
      : 'WhatsApp opened with your inquiry details.';
  });

  updateDeparture();
  updateGuestSummary();
}

const galleryItems = Array.from(document.querySelectorAll('[data-lightbox]'));
const lightbox = document.querySelector('[data-lightbox-dialog]');
const lightboxImage = document.querySelector('[data-lightbox-image]');
const lightboxCaption = document.querySelector('[data-lightbox-caption]');
let activeImageIndex = 0;
let previousFocus = null;

if (lightbox && lightboxImage && galleryItems.length) {
  lightbox.inert = true;

  const showImage = (index) => {
    activeImageIndex = (index + galleryItems.length) % galleryItems.length;
    const item = galleryItems[activeImageIndex];
    lightboxImage.src = item.dataset.lightbox;
    lightboxImage.alt = item.dataset.alt || '';
    lightboxCaption.textContent = item.dataset.alt || '';
  };

  const openLightbox = (index) => {
    previousFocus = document.activeElement;
    showImage(index);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    lightbox.inert = false;
    document.body.classList.add('lightbox-open');
    lightbox.querySelector('[data-lightbox-close]').focus();
  };

  const closeLightbox = () => {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    lightbox.inert = true;
    document.body.classList.remove('lightbox-open');
    lightboxImage.src = '';
    if (previousFocus instanceof HTMLElement) previousFocus.focus();
  };

  galleryItems.forEach((item, index) => {
    item.addEventListener('click', () => openLightbox(index));
  });

  lightbox.querySelector('[data-lightbox-close]').addEventListener('click', closeLightbox);
  lightbox.querySelector('[data-lightbox-prev]').addEventListener('click', () => showImage(activeImageIndex - 1));
  lightbox.querySelector('[data-lightbox-next]').addEventListener('click', () => showImage(activeImageIndex + 1));
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (event) => {
    if (!lightbox.classList.contains('is-open')) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowLeft') showImage(activeImageIndex - 1);
    if (event.key === 'ArrowRight') showImage(activeImageIndex + 1);
  });
}
