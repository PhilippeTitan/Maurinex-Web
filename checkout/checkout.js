(function() {
  const confirmBtn = document.getElementById('confirmBtn');

  const firstNameInput = document.getElementById('firstNameInput');
  const lastNameInput = document.getElementById('lastNameInput');
  const userNameInput = document.getElementById('userNameInput');
  const userEmailInput = document.getElementById('userEmailInput');
  const requestDateInput = document.getElementById('requestDateInput');
  const servicesInput = document.getElementById('servicesInput');
  const countrySelect = document.getElementById('countrySelect');
  const regionSelect = document.getElementById('regionSelect');
  const regionInput = document.getElementById('regionInput');
  const notesInput = document.getElementById('notesInput');
  const LOCATION_KEY = 'maurinex_checkout_location';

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

  function renderCart() {
    const items = getCartItems();
    if (!items.length) {
      if (servicesInput) servicesInput.value = '';
      return;
    }

    if (servicesInput) servicesInput.value = items.map(i => i.name).join(', ');
  }

  window.addEventListener('cartUpdated', renderCart);

  function loadUserInfo() {
    let auth = {};
    try {
      auth = JSON.parse(localStorage.getItem('maurinex_auth') || '{}');
    } catch (_) {
      auth = {};
    }
    const user = auth.user || {};
    if (user.username && userNameInput) {
      userNameInput.value = user.username || '';
      userNameInput.readOnly = !!user.username;
    }
    if (userEmailInput) {
      userEmailInput.value = user.email || '';
      userEmailInput.readOnly = !!user.email;
    }
    if (requestDateInput) {
      const now = new Date();
      requestDateInput.value = now.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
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

  function setRegionMode(mode) {
    if (!regionSelect || !regionInput) return;
    if (mode === 'select') {
      regionSelect.classList.remove('hidden');
      regionInput.classList.add('hidden');
      regionSelect.required = true;
      regionInput.required = false;
      regionInput.value = '';
      regionSelect.classList.remove('select-disabled');
    } else {
      regionSelect.classList.add('hidden');
      regionInput.classList.remove('hidden');
      regionSelect.required = false;
      regionInput.required = true;
      regionSelect.value = '';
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
    if (!selected) {
      setRegionMode('input');
      if (regionSelect) regionSelect.classList.add('select-disabled');
      if (regionInput) regionInput.value = '';
      return;
    }
    const regions = await loadRegionsForCountry(selected);
    if (regions && regions.length) {
      const label = selected.toLowerCase() === 'canada' ? 'Province' : 'State / Province';
      fillRegions(regions, label);
      setRegionMode('select');
      if (regionSelect) regionSelect.classList.remove('select-disabled');
      const saved = getSavedLocation();
      if (saved && saved.region && regions.includes(saved.region)) {
        regionSelect.value = saved.region;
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
    const region = regionSelect && !regionSelect.classList.contains('hidden')
      ? regionSelect.value.trim()
      : (regionInput ? regionInput.value.trim() : '');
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
    }
  }

  function buildMailBody(items) {
    const lines = [];
    lines.push('New service request from Maurinex Checkout');
    lines.push('');
    lines.push(`Name: ${firstNameInput ? firstNameInput.value.trim() : ''} ${lastNameInput ? lastNameInput.value.trim() : ''}`.trim());
    lines.push(`Username: ${userNameInput ? userNameInput.value.trim() : ''}`);
    lines.push(`Email: ${userEmailInput ? userEmailInput.value.trim() : ''}`);
    lines.push(`Date: ${requestDateInput ? requestDateInput.value.trim() : ''}`);
    const regionValue = regionSelect && !regionSelect.classList.contains('hidden') ? regionSelect.value.trim() : (regionInput ? regionInput.value.trim() : '');
    lines.push(`Location: ${countrySelect ? countrySelect.value.trim() : ''} / ${regionValue}`);
    lines.push('');
    lines.push('Services Selected:');
    items.forEach(i => lines.push(`- ${i.name} ${i.price ? `(${i.price})` : ''}`));
    lines.push('');
    lines.push('Why this service is needed:');
    lines.push(notesInput ? notesInput.value.trim() : '');
    return lines.join('\n');
  }

  function handleConfirm() {
    const items = getCartItems();
    if (!items.length) {
      alert('Please add at least one service before checkout.');
      return;
    }
    if (!firstNameInput.value.trim() || !lastNameInput.value.trim()) {
      alert('Please enter your first and last name.');
      if (!firstNameInput.value.trim()) firstNameInput.focus();
      else lastNameInput.focus();
      return;
    }
    if (!userEmailInput.value.trim()) {
      alert('Please enter your email.');
      userEmailInput.focus();
      return;
    }
    const countryVal = countrySelect ? countrySelect.value.trim() : '';
    const regionVal = regionSelect && !regionSelect.classList.contains('hidden') ? regionSelect.value.trim() : (regionInput ? regionInput.value.trim() : '');
    if (!countryVal || !regionVal) {
      alert('Please enter your country and state/province.');
      if (!countryVal && countrySelect) countrySelect.focus();
      else if (regionSelect && !regionSelect.classList.contains('hidden')) regionSelect.focus();
      else if (regionInput) regionInput.focus();
      return;
    }
    if (!notesInput.value.trim()) {
      alert('Please tell us why you need this service.');
      notesInput.focus();
      return;
    }

    const subject = encodeURIComponent('Maurinex Service Request');
    const body = encodeURIComponent(buildMailBody(items));
    const contactEmail = (window.MaurinexTranslations && window.MaurinexTranslations.contact && window.MaurinexTranslations.contact.email) || 'maurinex.contact@gmail.com';
    window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;
  }

  if (confirmBtn) confirmBtn.addEventListener('click', handleConfirm);
  if (countrySelect) countrySelect.addEventListener('change', () => handleCountryChange());
  if (countrySelect) countrySelect.addEventListener('change', saveLocation);
  if (regionSelect) regionSelect.addEventListener('change', saveLocation);
  if (regionInput) regionInput.addEventListener('input', saveLocation);

  // Run immediately (defer scripts execute after DOM is parsed)
  renderCart();
  loadUserInfo();
  if (regionSelect) regionSelect.classList.add('select-disabled');

  // Load countries after first paint to avoid visible delay
  initCountryFallback();
  const scheduleCountriesLoad = () => loadCountries().then(() => handleCountryChange());
  if (window.requestIdleCallback) {
    window.requestIdleCallback(scheduleCountriesLoad, { timeout: 1500 });
  } else {
    setTimeout(scheduleCountriesLoad, 0);
  }
})();
