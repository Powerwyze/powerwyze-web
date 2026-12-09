/* Smart Station page: gallery, configuration summary, and Jotform prefill. */
(function () {
  'use strict';
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));
  const FORM_ID = '263423475823056';
  const FORM_BASE = 'https://form.jotform.com/' + FORM_ID;
  // Option order matches the Jotform checkbox field q8_checkbox6.
  // Jotform prefills each box with q8_checkbox6[index]=true.
  const APP_OPTIONS = [
    'Smart Queue',
    'Wayfinder',
    'Self-Order',
    'Visitor Check-In',
    'Pulse Survey',
    'Digital Signage',
    'AI Concierge',
    'Scan & Identify',
    'Wellness Check',
    'Pulse Catch (game)',
    'Tap Blitz (game)',
    'Match Grid (game)',
    'Charge Rush (game)',
    'PhotoBooth',
    'Voice Agent',
    'Data Dash',
    'Charity Donation (concept)',
    'Smart Locker Pickup (concept)',
    'Loyalty Tap-In (concept)',
    'Lead Capture (concept)',
    'Event Schedule (concept)',
    'Hardware Catalog (concept)'
  ];

  const galleryMainImg = $('#gallery-main-img');
  $$('.thumb').forEach((t) => {
    t.addEventListener('click', () => {
      $$('.thumb').forEach((x) => x.classList.remove('is-active'));
      t.classList.add('is-active');
      const src = t.getAttribute('data-src');
      const alt = t.getAttribute('data-alt') || '';
      if (galleryMainImg && src) {
        galleryMainImg.src = src;
        galleryMainImg.alt = alt;
        const caption = $('#gallery-caption');
        if (caption) caption.textContent = t.dataset.caption || 'Product reference';
      }
    });
  });

  const config = $('[data-station-config]');
  const frame = document.getElementById('JotFormIFrame-' + FORM_ID);
  if (config && frame) {
    const qtyEl = $('#qty');
    const qtyMinus = $('#qty-minus');
    const qtyPlus = $('#qty-plus');
    const refresh = $('#jotform-refresh');
    const refreshBtn = $('#jotform-refresh-btn');
    let formTouched = false;
    let lastUrl = '';
    let timer = 0;

    const getQty = () => Math.min(50, Math.max(1, parseInt(qtyEl.value, 10) || 1));

    function summaryLines() {
      return $$('#order-summary-list li').map((li) =>
        Array.from(li.children).map((span) => span.textContent.trim()).join(': ')
      );
    }

    function updateSummary() {
      const selectedModel = $('input[name="model"]:checked');
      $$('.model-option').forEach((option) => {
        option.classList.toggle('is-selected', option.contains(selectedModel));
      });
      const brandingDetails = $('#branding-details');
      const customDetails = $('#custom-app-details');
      if (brandingDetails) brandingDetails.hidden = !$('#opt-branding').checked;
      if (customDetails) customDetails.hidden = !$('#opt-custom-app').checked;
      const modeField = $('#order-type-field');
      $('#sum-mode').textContent = modeField.selectedOptions[0] ? modeField.selectedOptions[0].textContent : 'Choose rent or buy';
      $('#sum-model').textContent = selectedModel ? selectedModel.value : 'White Model';
      $('#sum-qty').textContent = String(getQty());
      $('#sum-branding').textContent = $('#opt-branding').checked ? 'Requested' : '—';
      $('#sum-apps').textContent = String($$('input[name="app"]:checked').length);
      $('#sum-custom').textContent = $('#opt-custom-app').checked ? 'Requested' : '—';
      if (qtyMinus) qtyMinus.disabled = getQty() <= 1;
      if (qtyPlus) qtyPlus.disabled = getQty() >= 50;
    }

    function buildUrl() {
      const parts = [];
      const add = (key, value) => parts.push(key + '=' + encodeURIComponent(value));
      const orderType = $('#order-type-field').value;
      if (orderType) add('q2_dropdown0', orderType);
      const model = $('input[name="model"]:checked');
      if (model) add('q3_radio1', model.value);
      add('q4_number2', String(getQty()));
      if ($('#opt-branding').checked) parts.push('q5_checkbox3[0]=true');
      const brandDesc = (config.querySelector('[name="branding_description"]')?.value || '').trim();
      if (brandDesc) add('q6_textarea4', brandDesc);
      $$('input[name="app"]:checked').forEach((input) => {
        const index = APP_OPTIONS.indexOf(input.value);
        if (index >= 0) parts.push('q8_checkbox6[' + index + ']=true');
      });
      if ($('#opt-custom-app').checked) parts.push('q9_checkbox7[0]=true');
      const customDesc = (config.querySelector('[name="custom_app_description"]')?.value || '').trim();
      if (customDesc) add('q10_textarea8', customDesc);
      const apps = $$('input[name="app"]:checked').map((input) => input.value);
      const lines = summaryLines();
      if (brandDesc) lines.push('Branding notes: ' + brandDesc);
      if (apps.length) lines.push('Apps: ' + apps.join(', '));
      if (customDesc) lines.push('Custom app notes: ' + customDesc);
      add('q15_textarea13', lines.join('\n'));
      return FORM_BASE + '?' + parts.join('&');
    }

    function applyUrl() {
      const url = buildUrl();
      $$('.js-station-form-link').forEach((link) => { link.href = url; });
      if (formTouched) {
        if (refresh) refresh.hidden = url === lastUrl;
        return;
      }
      if (url !== lastUrl) {
        frame.src = url;
        lastUrl = url;
      }
      if (refresh) refresh.hidden = true;
    }

    function scheduleSync(immediate) {
      window.clearTimeout(timer);
      if (immediate) applyUrl();
      else timer = window.setTimeout(applyUrl, 500);
    }

    config.addEventListener('change', (event) => {
      updateSummary();
      if (event.target.name === 'model' && galleryMainImg) {
        const card = event.target.closest('.model-option');
        const photo = card && card.querySelector('img');
        if (photo) {
          galleryMainImg.src = photo.getAttribute('src');
          galleryMainImg.alt = photo.alt;
          const caption = $('#gallery-caption');
          if (caption) caption.textContent = event.target.value + ' · Product reference';
          $$('.thumb').forEach((thumb) => thumb.classList.toggle('is-active', thumb.dataset.src === photo.getAttribute('src')));
        }
      }
      scheduleSync(true);
    });
    config.addEventListener('input', (event) => {
      if (!event.target.matches('textarea, input[type="number"]')) return;
      updateSummary();
      scheduleSync(false);
    });
    qtyEl.addEventListener('blur', () => { qtyEl.value = getQty(); updateSummary(); scheduleSync(true); });
    qtyMinus.addEventListener('click', () => { qtyEl.value = Math.max(1, getQty() - 1); updateSummary(); scheduleSync(true); });
    qtyPlus.addEventListener('click', () => { qtyEl.value = Math.min(50, getQty() + 1); updateSummary(); scheduleSync(true); });
    window.addEventListener('blur', () => {
      if (document.activeElement === frame) formTouched = true;
    });
    refreshBtn?.addEventListener('click', () => {
      formTouched = false;
      applyUrl();
      frame.scrollIntoView({ block: 'start', behavior: 'smooth' });
    });
    updateSummary();
    applyUrl();
  }

  const modal = $('#preview-modal');
  const iframe = $('#preview-iframe');
  const titleEl = $('#preview-title');
  const openLink = $('#preview-open');
  if (!modal || !iframe || !titleEl || !openLink) return;

  let previousFocus;
  function openModal(url, title) {
    previousFocus = document.activeElement;
    titleEl.textContent = title || 'App preview';
    openLink.href = url;
    iframe.src = url;
    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    modal.querySelector('.preview-close').focus();
  }
  function closeModal() {
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
    iframe.src = 'about:blank';
    document.body.style.overflow = '';
    previousFocus?.focus();
  }
  modal.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;
    const focusable = [...modal.querySelectorAll('a[href],button,iframe')];
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
  $$('[data-preview-close]').forEach((el) => el.addEventListener('click', closeModal));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });
  $$('.app-preview').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const url = btn.getAttribute('data-preview-url');
      const title = btn.getAttribute('data-preview-title') || 'App preview';
      if (url) openModal(url, title);
    });
  });
})();
