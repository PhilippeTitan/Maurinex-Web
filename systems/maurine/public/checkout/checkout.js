(function() {
  const confirmBtn = document.getElementById('confirmBtn');

  const firstNameInput = document.getElementById('firstNameInput');
  const lastNameInput = document.getElementById('lastNameInput');
  const userEmailInput = document.getElementById('userEmailInput');
  const servicesCount = document.getElementById('servicesCount');
  const servicesCompact = document.querySelector('.services-compact');
  const servicesList = document.getElementById('servicesList');
  const checkoutTotalValue = document.getElementById('checkoutTotalValue');
  const countrySelect = document.getElementById('countrySelect');
  const regionSelect = document.getElementById('regionSelect');
  const regionInput = document.getElementById('regionInput');
  const notesInput = document.getElementById('notesInput');
  let mobileCountryInput = null;
  let mobileCountryDropdown = null;
  let mobileRegionInput = null;
  let mobileRegionDropdown = null;
  let mobileRegionWrap = null;
  const requestModal = document.getElementById('requestModal');
  const requestModalClose = document.getElementById('requestModalClose');
  const requestSendEmail = document.getElementById('requestSendEmail');
  const requestSendWhatsapp = document.getElementById('requestSendWhatsapp');
  const LOCATION_KEY = 'maurinex_checkout_location';
  let pendingRequestBody = '';

  function getRequestDateText() {
    const now = new Date();
    return now.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  function getAuthUser() {
    try {
      const auth = JSON.parse(localStorage.getItem('maurinex_auth') || '{}');
      return (auth && auth.user) ? auth.user : {};
    } catch (_) {
      return {};
    }
  }

  function getCartItems() {
    if (window.cart && typeof window.cart.getItems === 'function') {
      return window.cart.getItems();
    }
    try {
      return JSON.parse(localStorage.getItem('maurinex_cart') || '[]');
    } catch (_) {
      return [];
    }
  }

  function parsePriceString(raw) {
    const text = String(raw || '').trim();
    if (!text) return null;
    const nums = text.match(/\d+(?:[.,]\d+)?/g);
    if (!nums || !nums.length) return null;
    const values = nums.map(n => Number.parseFloat(n.replace(',', '.'))).filter(Number.isFinite);
    if (!values.length) return null;
    const currencyMatch = text.match(/[$€£]|USD|EUR|CRC|CAD/i);
    const currency = currencyMatch ? currencyMatch[0] : '$';
    if (values.length === 1) return { min: values[0], max: values[0], currency };
    return { min: Math.min(...values), max: Math.max(...values), currency };
  }

  function formatNumber(n) {
    return Math.round(n).toLocaleString();
  }

  function computeTotalLabel(items) {
    if (!items || !items.length) return 'Pending selection';
    const parsed = items
      .map(i => parsePriceString(i && i.price))
      .filter(Boolean);

    if (!parsed.length) return `${items.length} service${items.length > 1 ? 's' : ''}`;

    const min = parsed.reduce((sum, p) => sum + p.min, 0);
    const max = parsed.reduce((sum, p) => sum + p.max, 0);
    const currency = parsed[0].currency || '$';
    if (Math.round(min) === Math.round(max)) return `~ ${currency}${formatNumber(min)}`;
    return `${currency}${formatNumber(min)} - ${currency}${formatNumber(max)}`;
  }

  function renderCart() {
    const items = getCartItems();
    if (!items.length) {
      if (servicesCount) servicesCount.textContent = '0';
      if (servicesList) servicesList.textContent = 'No services selected.';
      if (checkoutTotalValue) checkoutTotalValue.textContent = 'Pending selection';
      return;
    }

    if (servicesCount) servicesCount.textContent = String(items.length);
    if (servicesList) {
      servicesList.innerHTML = items
        .map(i => `<div class="services-compact-item">${i.name}${i.price ? ` (${i.price})` : ''}</div>`)
        .join('');
    }
    if (checkoutTotalValue) checkoutTotalValue.textContent = computeTotalLabel(items);
  }

  window.addEventListener('cartUpdated', renderCart);

  function loadUserInfo() {
    const user = getAuthUser();
    if (userEmailInput) {
      userEmailInput.value = user.email || '';
      userEmailInput.readOnly = !!user.email;
    }
  }

  const US_STATES = [
    'Alabama','Alaska','Arizona','Arkansas','California','Colorado','Connecticut','Delaware','Florida','Georgia',
    'Hawaii','Idaho','Illinois','Indiana','Iowa','Kansas','Kentucky','Louisiana','Maine','Maryland',
    'Massachusetts','Michigan','Minnesota','Mississippi','Missouri','Montana','Nebraska','Nevada','New Hampshire','New Jersey',
    'New Mexico','New York','North Carolina','North Dakota','Ohio','Oklahoma','Oregon','Pennsylvania','Rhode Island','South Carolina',
    'South Dakota','Tennessee','Texas','Utah','Vermont','Virginia','Washington','West Virginia','Wisconsin','Wyoming'
  ];

  const CA_PROVINCES = [
    'Alberta','British Columbia','Manitoba','New Brunswick','Newfoundland and Labrador','Northwest Territories',
    'Nova Scotia','Nunavut','Ontario','Prince Edward Island','Quebec','Saskatchewan','Yukon'
  ];

  const FALLBACK_COUNTRIES = [
    'United States','Canada','United Kingdom','France','Germany','Spain','Italy','Netherlands','Belgium','Switzerland',
    'Portugal','Sweden','Norway','Finland','Denmark','Ireland','Poland','Czechia','Austria','Greece',
    'Morocco','Algeria','Tunisia','Egypt','Nigeria','South Africa','Kenya','Ghana','Brazil','Argentina',
    'Mexico','Colombia','Chile','Peru','India','Pakistan','Bangladesh','United Arab Emirates','Saudi Arabia','Qatar',
    'Japan','South Korea','China','Philippines','Indonesia','Australia','New Zealand'
  ];

  function isMobilePicker() {
    return window.matchMedia('(max-width: 899px)').matches;
  }

  function getRegionValue() {
    if (isMobilePicker() && mobileRegionWrap && !mobileRegionWrap.classList.contains('hidden') && mobileRegionInput) {
      return mobileRegionInput.value.trim();
    }
    return regionSelect && !regionSelect.classList.contains('hidden')
      ? regionSelect.value.trim()
      : (regionInput ? regionInput.value.trim() : '');
  }

  function setRegionMode(mode) {
    if (!regionSelect || !regionInput) return;
    if (mode === 'select') {
      if (isMobilePicker() && mobileRegionWrap) {
        mobileRegionWrap.classList.remove('hidden');
        regionSelect.classList.add('hidden');
      } else {
        regionSelect.classList.remove('hidden');
      }
      regionInput.classList.add('hidden');
      regionSelect.required = !isMobilePicker();
      if (mobileRegionInput) mobileRegionInput.required = isMobilePicker();
      regionInput.required = false;
      regionInput.value = '';
      regionSelect.classList.remove('select-disabled');
    } else {
      regionSelect.classList.add('hidden');
      if (mobileRegionWrap) mobileRegionWrap.classList.add('hidden');
      regionInput.classList.remove('hidden');
      regionSelect.required = false;
      if (mobileRegionInput) mobileRegionInput.required = false;
      regionInput.required = true;
      regionSelect.value = '';
      if (mobileRegionInput) mobileRegionInput.value = '';
    }
  }

  function fillRegions(list, placeholder) {
    if (!regionSelect) return;
    regionSelect.innerHTML = `<option value="">${placeholder}</option>` +
      list.map(r => `<option value="${r}">${r}</option>`).join('');
  }

  async function loadCountries() {
    if (!countrySelect) return;
    try {
      const res = await fetch('https://countriesnow.space/api/v0.1/countries/positions');
      const data = await res.json();
      const names = (data.data || [])
        .map(c => c && c.name ? c.name : null)
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b));
      const prev = countrySelect.value;
      countrySelect.innerHTML = '<option value="">Country</option>' +
        names.map(n => `<option value="${n}">${n}</option>`).join('');
      if (prev) countrySelect.value = prev;
    } catch (_) {
      const prev = countrySelect.value;
      countrySelect.innerHTML = '<option value="">Country</option>' +
        FALLBACK_COUNTRIES.map(n => `<option value="${n}">${n}</option>`).join('');
      if (prev) countrySelect.value = prev;
    }
  }

  async function loadRegionsForCountry(countryName) {
    if (!countryName) return [];
    try {
      const res = await fetch('https://countriesnow.space/api/v0.1/countries/states', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ country: countryName })
      });
      const data = await res.json();
      const states = (data.data && data.data.states) ? data.data.states : [];
      return states.map(s => s.name).filter(Boolean);
    } catch (_) {
      return [];
    }
  }

  async function handleCountryChange() {
    if (!countrySelect) return;
    const selected = (countrySelect.value || '').trim();
    if (mobileCountryInput) mobileCountryInput.value = selected;
    if (!selected) {
      setRegionMode('input');
      if (regionSelect) regionSelect.classList.add('select-disabled');
      if (regionInput) regionInput.value = '';
      if (mobileRegionInput) mobileRegionInput.value = '';
      return;
    }
    const regions = await loadRegionsForCountry(selected);
    if (regions && regions.length) {
      const label = selected.toLowerCase() === 'canada' ? 'Province' : 'State / Province';
      fillRegions(regions, label);
      setRegionMode('select');
      if (regionSelect) regionSelect.classList.remove('select-disabled');
      if (mobileRegionInput) mobileRegionInput.value = '';
      const saved = getSavedLocation();
      if (saved && saved.region && regions.includes(saved.region)) {
        regionSelect.value = saved.region;
        if (mobileRegionInput) mobileRegionInput.value = saved.region;
      }
    } else {
      setRegionMode('input');
      if (regionInput) regionInput.placeholder = 'State / Province / Region';
      if (regionSelect) regionSelect.classList.add('select-disabled');
      const saved = getSavedLocation();
      if (saved && saved.region) regionInput.value = saved.region;
    }
  }

  function getSavedLocation() {
    try {
      return JSON.parse(localStorage.getItem(LOCATION_KEY) || '{}');
    } catch (_) {
      return {};
    }
  }

  function saveLocation() {
    if (!countrySelect) return;
    const country = countrySelect.value.trim();
    const region = getRegionValue();
    try {
      localStorage.setItem(LOCATION_KEY, JSON.stringify({ country, region }));
    } catch (_) {
      // ignore
    }
  }

  function initCountryFallback() {
    if (!countrySelect) return;
    countrySelect.innerHTML = '<option value="">Country</option>' +
      FALLBACK_COUNTRIES.map(n => `<option value="${n}">${n}</option>`).join('');
    const saved = getSavedLocation();
    if (saved && saved.country) {
      countrySelect.value = saved.country;
      if (mobileCountryInput) mobileCountryInput.value = saved.country;
    }
  }

  function getCountryOptions() {
    if (!countrySelect) return [];
    return Array.from(countrySelect.options)
      .map(o => (o && o.value ? o.value.trim() : ''))
      .filter(Boolean);
  }

  function getRegionOptions() {
    if (!regionSelect) return [];
    return Array.from(regionSelect.options)
      .map(o => (o && o.value ? o.value.trim() : ''))
      .filter(Boolean);
  }

  function closeMobileCountryDropdown() {
    if (mobileCountryDropdown) mobileCountryDropdown.classList.remove('is-open');
  }

  function closeMobileRegionDropdown() {
    if (mobileRegionDropdown) mobileRegionDropdown.classList.remove('is-open');
  }

  function openMobileCountryDropdown(filterText = '') {
    if (!mobileCountryDropdown || !mobileCountryInput || !countrySelect) return;
    const needle = String(filterText || '').trim().toLowerCase();
    const options = getCountryOptions().filter(name => !needle || name.toLowerCase().includes(needle)).slice(0, 120);
    if (!options.length) {
      mobileCountryDropdown.innerHTML = '<div class="mobile-country-option" aria-disabled="true">No match</div>';
      mobileCountryDropdown.classList.add('is-open');
      return;
    }
    mobileCountryDropdown.innerHTML = options
      .map(name => `<button type="button" class="mobile-country-option" data-country="${name}">${name}</button>`)
      .join('');
    mobileCountryDropdown.classList.add('is-open');
  }

  function initMobileCountryPicker() {
    if (!countrySelect || !isMobilePicker()) return;
    const field = countrySelect.closest('.field');
    if (!field) return;

    const wrap = document.createElement('div');
    wrap.className = 'mobile-country-picker';
    const input = document.createElement('input');
    input.type = 'text';
    input.id = 'mobileCountryInput';
    input.className = 'mobile-country-input';
    input.placeholder = 'Country';
    input.autocomplete = 'off';
    input.setAttribute('aria-label', 'Country');

    const dd = document.createElement('div');
    dd.className = 'mobile-country-dropdown';
    dd.id = 'mobileCountryDropdown';
    dd.setAttribute('aria-label', 'Country options');

    wrap.appendChild(input);
    wrap.appendChild(dd);
    field.insertBefore(wrap, countrySelect);
    countrySelect.classList.add('hidden');

    mobileCountryInput = input;
    mobileCountryDropdown = dd;

    mobileCountryInput.value = (countrySelect.value || '').trim();

    input.addEventListener('focus', () => openMobileCountryDropdown(input.value));
    input.addEventListener('input', () => openMobileCountryDropdown(input.value));
    input.addEventListener('click', (e) => {
      e.stopPropagation();
      openMobileCountryDropdown(input.value);
    });

    dd.addEventListener('click', async (e) => {
      const btn = e.target.closest('.mobile-country-option[data-country]');
      if (!btn) return;
      const value = btn.dataset.country || '';
      countrySelect.value = value;
      input.value = value;
      closeMobileCountryDropdown();
      await handleCountryChange();
      saveLocation();
      updateConfirmState();
    });

    document.addEventListener('click', (e) => {
      if (!wrap.contains(e.target)) closeMobileCountryDropdown();
      if (mobileRegionWrap && !mobileRegionWrap.contains(e.target)) closeMobileRegionDropdown();
    });
  }

  function openMobileRegionDropdown(filterText = '') {
    if (!mobileRegionDropdown || !mobileRegionInput || !regionSelect) return;
    const needle = String(filterText || '').trim().toLowerCase();
    const options = getRegionOptions().filter(name => !needle || name.toLowerCase().includes(needle)).slice(0, 120);
    if (!options.length) {
      mobileRegionDropdown.innerHTML = '<div class="mobile-country-option" aria-disabled="true">No match</div>';
      mobileRegionDropdown.classList.add('is-open');
      return;
    }
    mobileRegionDropdown.innerHTML = options
      .map(name => `<button type="button" class="mobile-country-option" data-region="${name}">${name}</button>`)
      .join('');
    mobileRegionDropdown.classList.add('is-open');
  }

  function initMobileRegionPicker() {
    if (!regionSelect || !isMobilePicker()) return;
    const field = regionSelect.closest('.field');
    if (!field) return;

    const wrap = document.createElement('div');
    wrap.className = 'mobile-country-picker hidden';
    const input = document.createElement('input');
    input.type = 'text';
    input.id = 'mobileRegionInput';
    input.className = 'mobile-country-input';
    input.placeholder = 'State / Province';
    input.autocomplete = 'off';
    input.setAttribute('aria-label', 'State or Province');

    const dd = document.createElement('div');
    dd.className = 'mobile-country-dropdown';
    dd.id = 'mobileRegionDropdown';
    dd.setAttribute('aria-label', 'State or Province options');

    wrap.appendChild(input);
    wrap.appendChild(dd);
    field.insertBefore(wrap, regionSelect);
    regionSelect.classList.add('hidden');

    mobileRegionWrap = wrap;
    mobileRegionInput = input;
    mobileRegionDropdown = dd;

    input.addEventListener('focus', () => openMobileRegionDropdown(input.value));
    input.addEventListener('input', () => openMobileRegionDropdown(input.value));
    input.addEventListener('click', (e) => {
      e.stopPropagation();
      openMobileRegionDropdown(input.value);
    });

    dd.addEventListener('click', (e) => {
      const btn = e.target.closest('.mobile-country-option[data-region]');
      if (!btn) return;
      const value = btn.dataset.region || '';
      regionSelect.value = value;
      input.value = value;
      closeMobileRegionDropdown();
      saveLocation();
      updateConfirmState();
    });
  }

  function buildMailBody(items) {
    const lines = [];
    lines.push('New service request from Maurinex Checkout');
    lines.push('');
    lines.push(`Name: ${firstNameInput ? firstNameInput.value.trim() : ''} ${lastNameInput ? lastNameInput.value.trim() : ''}`.trim());
    const user = getAuthUser();
    if (user && user.username) lines.push(`Username: ${user.username}`);
    lines.push(`Email: ${userEmailInput ? userEmailInput.value.trim() : ''}`);
    lines.push(`Date: ${getRequestDateText()}`);
    const regionValue = getRegionValue();
    lines.push(`Location: ${countrySelect ? countrySelect.value.trim() : ''} / ${regionValue}`);
    lines.push('');
    lines.push('Services Selected:');
    items.forEach(i => lines.push(`- ${i.name} ${i.price ? `(${i.price})` : ''}`));
    lines.push('');
    lines.push('Why this service is needed:');
    lines.push(notesInput ? notesInput.value.trim() : '');
    return lines.join('\n');
  }

  function validateCheckout() {
    const items = getCartItems();
    if (!items.length) {
      alert('Please add at least one service before checkout.');
      return null;
    }
    if (!firstNameInput.value.trim() || !lastNameInput.value.trim()) {
      alert('Please enter your first and last name.');
      if (!firstNameInput.value.trim()) firstNameInput.focus();
      else lastNameInput.focus();
      return null;
    }
    if (!userEmailInput.value.trim()) {
      alert('Please enter your email.');
      userEmailInput.focus();
      return null;
    }
    const countryVal = countrySelect ? countrySelect.value.trim() : '';
    const regionVal = getRegionValue();
    if (!countryVal || !regionVal) {
      alert('Please enter your country and state/province.');
      if (!countryVal && countrySelect) countrySelect.focus();
      else if (regionSelect && !regionSelect.classList.contains('hidden')) regionSelect.focus();
      else if (regionInput) regionInput.focus();
      return null;
    }
    if (!notesInput.value.trim()) {
      alert('Please tell us why you need this service.');
      notesInput.focus();
      return null;
    }
    return items;
  }

  function isFormComplete() {
    if (!firstNameInput || !lastNameInput || !userEmailInput || !countrySelect || !notesInput) return false;
    if (!firstNameInput.value.trim()) return false;
    if (!lastNameInput.value.trim()) return false;
    if (!userEmailInput.value.trim()) return false;
    const countryVal = countrySelect.value.trim();
    if (!countryVal) return false;
    const regionVal = getRegionValue();
    if (!regionVal) return false;
    if (!notesInput.value.trim()) return false;
    return true;
  }

  function updateConfirmState() {
    if (!confirmBtn) return;
    const enabled = isFormComplete();
    confirmBtn.disabled = !enabled;
  }

  function getContactEmail() {
    const lang = (window.getSavedLang && window.getSavedLang()) || document.documentElement.lang || 'fr';
    const translations = window.MaurinexTranslations && window.MaurinexTranslations.translations;
    const byLang = translations && translations[lang];
    return (byLang && byLang['contact.email']) || 'maurinex.contact@gmail.com';
  }

  function getWhatsappNumber() {
    const lang = (window.getSavedLang && window.getSavedLang()) || document.documentElement.lang || 'fr';
    const translations = window.MaurinexTranslations && window.MaurinexTranslations.translations;
    const byLang = translations && translations[lang];
    const raw = (byLang && byLang['contact.whatsapp']) || '+506 46056792';
    return raw.replace(/\s+/g, '').replace(/^\+/, '');
  }

  function openRequestModal(bodyText) {
    if (requestModal) {
      requestModal.classList.add('active');
      requestModal.setAttribute('aria-hidden', 'false');
    }
  }

  function setServicesPopoverOpen(open) {
    if (!servicesCompact) return;
    servicesCompact.classList.toggle('is-open', !!open);
  }

  function closeRequestModal() {
    if (!requestModal) return;
    requestModal.classList.remove('active');
    requestModal.setAttribute('aria-hidden', 'true');
  }

  function handleConfirm() {
    const items = validateCheckout();
    if (!items) return;

    pendingRequestBody = buildMailBody(items);
    openRequestModal(pendingRequestBody);
  }

  if (confirmBtn) confirmBtn.addEventListener('click', handleConfirm);
  if (requestSendEmail) {
    requestSendEmail.addEventListener('click', () => {
      const bodyText = pendingRequestBody || '';
      if (!bodyText) return;
      const contactEmail = getContactEmail();
      const subjectRaw = 'Maurinex Service Request';
      const mailtoUrl = `mailto:${contactEmail}?subject=${encodeURIComponent(subjectRaw)}&body=${encodeURIComponent(bodyText)}`;
      const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(contactEmail)}&su=${encodeURIComponent(subjectRaw)}&body=${encodeURIComponent(bodyText)}`;

      // Try native mail client first; if browser stays on page, open Gmail compose fallback.
      window.location.href = mailtoUrl;
      window.setTimeout(() => {
        if (document.hasFocus()) window.open(gmailUrl, '_blank', 'noopener,noreferrer');
      }, 700);
      closeRequestModal();
    });
  }
  if (requestSendWhatsapp) {
    requestSendWhatsapp.addEventListener('click', () => {
      const bodyText = pendingRequestBody || '';
      if (!bodyText) return;
      const wa = getWhatsappNumber();
      window.location.href = `https://wa.me/${wa}?text=${encodeURIComponent(bodyText)}`;
      closeRequestModal();
    });
  }
  if (requestModalClose) requestModalClose.addEventListener('click', closeRequestModal);
  if (requestModal) {
    requestModal.addEventListener('click', (e) => {
      if (e.target === requestModal) closeRequestModal();
    });
  }
  if (countrySelect) countrySelect.addEventListener('change', () => handleCountryChange());
  if (countrySelect) countrySelect.addEventListener('change', saveLocation);
  if (regionSelect) regionSelect.addEventListener('change', saveLocation);
  if (regionInput) regionInput.addEventListener('input', saveLocation);
  if (firstNameInput) firstNameInput.addEventListener('input', updateConfirmState);
  if (lastNameInput) lastNameInput.addEventListener('input', updateConfirmState);
  if (userEmailInput) userEmailInput.addEventListener('input', updateConfirmState);
  if (countrySelect) countrySelect.addEventListener('change', updateConfirmState);
  if (regionSelect) regionSelect.addEventListener('change', updateConfirmState);
  if (regionInput) regionInput.addEventListener('input', updateConfirmState);
  if (notesInput) notesInput.addEventListener('input', updateConfirmState);

  if (servicesCount && servicesCompact) {
    const isMobilePopover = () => window.matchMedia('(max-width: 899px)').matches;
    servicesCount.addEventListener('click', (e) => {
      if (!isMobilePopover()) return;
      e.stopPropagation();
      const willOpen = !servicesCompact.classList.contains('is-open');
      setServicesPopoverOpen(willOpen);
      if (!willOpen) servicesCount.blur();
    });
    servicesCount.addEventListener('keydown', (e) => {
      if (!isMobilePopover()) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const willOpen = !servicesCompact.classList.contains('is-open');
        setServicesPopoverOpen(willOpen);
        if (!willOpen) servicesCount.blur();
      } else if (e.key === 'Escape') {
        setServicesPopoverOpen(false);
        servicesCount.blur();
      }
    });
    servicesCompact.addEventListener('click', (e) => {
      if (!isMobilePopover()) return;
      e.stopPropagation();
    });
    document.addEventListener('click', () => {
      if (!isMobilePopover()) return;
      setServicesPopoverOpen(false);
      servicesCount.blur();
    });
  }

  // Run immediately (defer scripts execute after DOM is parsed)
  renderCart();
  loadUserInfo();
  initMobileRegionPicker();
  if (regionSelect) regionSelect.classList.add('select-disabled');
  initMobileCountryPicker();
  updateConfirmState();

  // Load countries after first paint to avoid visible delay
  initCountryFallback();
  const scheduleCountriesLoad = () => loadCountries().then(() => handleCountryChange());
  if (window.requestIdleCallback) {
    window.requestIdleCallback(scheduleCountriesLoad, { timeout: 1500 });
  } else {
    setTimeout(scheduleCountriesLoad, 0);
  }
})();
