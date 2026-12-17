// Booking form: date/time selection, validation, then hand-off to the payment page.
(function () {
  'use strict';

  var form = document.getElementById('book-form');
  if (!form) return;
  var dateGrid = document.getElementById('date-grid');
  var slotGrid = document.getElementById('slot-grid');
  var summary = document.getElementById('error-summary');
  var submitBtn = document.getElementById('submit-btn');
  var turnstileToken = '';
  var turnstileWidget = null;

  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var fmt12 = function (t) {
    var p = t.split(':').map(Number);
    var h = p[0] % 12 || 12;
    return h + ':' + String(p[1]).padStart(2, '0') + (p[0] < 12 ? ' am' : ' pm');
  };
  var dayParts = function (iso) {
    var d = new Date(iso + 'T12:00:00+05:30');
    var opt = { timeZone: 'Asia/Kolkata' };
    return {
      dow: d.toLocaleDateString('en-IN', Object.assign({ weekday: 'short' }, opt)),
      day: d.toLocaleDateString('en-IN', Object.assign({ day: 'numeric' }, opt)),
      mon: d.toLocaleDateString('en-IN', Object.assign({ month: 'short' }, opt)),
      long: d.toLocaleDateString('en-IN', Object.assign({ weekday: 'long', day: 'numeric', month: 'long' }, opt)),
    };
  };

  // Preselect treatment from ?treatment=slug
  var params = new URLSearchParams(location.search);
  var pre = params.get('treatment');
  if (pre && form.treatment.querySelector('option[value="' + CSS.escape(pre) + '"]')) form.treatment.value = pre;

  // ---------- Config, dates, Turnstile ----------
  fetch('/api/config')
    .then(function (r) { return r.json(); })
    .then(function (cfg) {
      document.querySelectorAll('[data-fee]').forEach(function (el) {
        el.textContent = '₹' + Number(cfg.fee).toLocaleString('en-IN');
      });
      initCalendar(cfg);
      if (cfg.turnstileSiteKey) loadTurnstile(cfg.turnstileSiteKey);
    })
    .catch(function () {
      dateGrid.innerHTML = '<p class="field-error">Online booking is unavailable right now. Please call or WhatsApp us.</p>';
    });

  // ---------- Week calendar: rolling 7-day window laid out Monday → Sunday ----------
  var WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var WEEKDAY_NAMES = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];
  var cal = { bookable: {}, closedWeekdays: [], closedDates: {}, start: '', end: '', selected: '' };
  var utc = function (iso) { return new Date(iso + 'T00:00:00Z'); };
  var isoOf = function (d) { return d.toISOString().slice(0, 10); };
  var plusDays = function (iso, n) { var d = utc(iso); d.setUTCDate(d.getUTCDate() + n); return isoOf(d); };
  var shortDate = function (iso) {
    return utc(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  };

  function initCalendar(cfg) {
    (cfg.dates || []).forEach(function (d) { cal.bookable[d] = true; });
    (cfg.closedDates || []).forEach(function (d) { cal.closedDates[d] = true; });
    cal.closedWeekdays = cfg.closedWeekdays || [];
    cal.start = cfg.windowStart;
    cal.end = cfg.windowEnd;
    renderCalendar();
  }

  function renderCalendar() {
    // Grid runs from the Monday on/before the window start to the Sunday on/after its end.
    var gridStart = plusDays(cal.start, -((utc(cal.start).getUTCDay() + 6) % 7));
    var gridEnd = plusDays(cal.end, (7 - utc(cal.end).getUTCDay()) % 7);
    var cells = WEEKDAYS.map(function (w) { return '<span class="cal-dow" aria-hidden="true">' + w + '</span>'; }).join('');
    for (var iso = gridStart; iso <= gridEnd; iso = plusDays(iso, 1)) {
      var d = utc(iso);
      var inWindow = iso >= cal.start && iso <= cal.end;
      var closed = inWindow && (cal.closedWeekdays.indexOf(d.getUTCDay()) !== -1 || cal.closedDates[iso]);
      var open = inWindow && !!cal.bookable[iso];
      var label = dayParts(iso).long + (closed ? ', clinic closed' : open ? '' : inWindow ? ', fully booked' : ', not open for online booking');
      var cls = 'cal-day' + (closed ? ' is-closed' : '') + (!inWindow ? ' is-outside' : '') + (inWindow && !open && !closed ? ' is-full' : '');
      var showMonth = iso === gridStart || d.getUTCDate() === 1;
      cells += '<label class="' + cls + '"' + (closed ? ' title="Clinic closed"' : !inWindow ? ' title="Call or WhatsApp to book this date"' : '') + '>' +
        '<input class="sr-only" type="radio" name="date" value="' + iso + '"' +
        (open ? '' : ' disabled') + (iso === cal.selected ? ' checked' : '') + ' aria-label="' + esc(label) + '">' +
        '<span class="cal-num">' + d.getUTCDate() + '</span>' +
        (showMonth ? '<span class="cal-mon">' + esc(d.toLocaleDateString('en-IN', { month: 'short', timeZone: 'UTC' })) + '</span>' : '') +
        '</label>';
    }

    var closedNote = cal.closedWeekdays.map(function (w) { return WEEKDAY_NAMES[w]; }).join(' & ');
    dateGrid.innerHTML =
      '<div class="cal-head"><p class="cal-title">' + esc(shortDate(cal.start)) + ' – ' + esc(shortDate(cal.end)) + '</p>' +
      '<span class="label">Next 7 days</span></div>' +
      '<div class="cal-grid" role="radiogroup" aria-labelledby="date-label" aria-describedby="date-err">' + cells + '</div>' +
      '<p class="cal-legend">' +
      '<span><i class="swatch swatch-open" aria-hidden="true"></i>Available</span>' +
      (closedNote ? '<span><i class="swatch swatch-closed" aria-hidden="true"></i>Closed on ' + esc(closedNote) + '</span>' : '') +
      '</p>';
  }

  dateGrid.addEventListener('change', function (e) {
    if (e.target.name === 'date') {
      cal.selected = e.target.value;
      setError('date', '');
      loadSlots(e.target.value);
    }
  });

  // ---------- Time slots (live from the doctor's Google Calendar) ----------
  var slotReq = 0;
  function renderSlots(slots, keep) {
    var open = slots.filter(function (s) { return s.available; });
    if (!open.length) {
      slotGrid.innerHTML = '<p class="muted">No times left on this day. Please choose another date, or call us.</p>';
      return;
    }
    slotGrid.innerHTML = slots
      .map(function (s) {
        var checked = keep && s.time === keep && s.available;
        return '<label class="chip"><input class="sr-only" type="radio" name="time" value="' + s.time + '"' +
          (s.available ? '' : ' disabled') + (checked ? ' checked' : '') + '>' +
          '<span>' + fmt12(s.time) + '</span>' + (s.available ? '' : '<span class="sr-only"> (unavailable)</span>') + '</label>';
      })
      .join('');
  }

  // silent = background refresh: no loading skeleton, and keep the patient's chosen time if still free.
  function loadSlots(date, silent) {
    var req = ++slotReq;
    var keep = silent ? (form.querySelector('input[name="time"]:checked') || {}).value : '';
    if (!silent) slotGrid.innerHTML = new Array(6).join('<div class="skeleton" aria-hidden="true"></div>') + '<span class="sr-only">Loading available times…</span>';
    fetch('/api/slots?date=' + encodeURIComponent(date), { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error(); return r.json(); })
      .then(function (data) {
        if (req !== slotReq) return; // a newer request superseded this one
        renderSlots(data.slots, keep);
        if (keep && !form.querySelector('input[name="time"]:checked')) {
          setError('slot', 'The time you chose (' + fmt12(keep) + ') is no longer available. Please pick another.');
        }
      })
      .catch(function () {
        if (req !== slotReq || silent) return;
        slotGrid.innerHTML = '<p class="field-error">Could not load times. <button type="button" class="link-inline" data-retry>Try again</button></p>';
        slotGrid.querySelector('[data-retry]').addEventListener('click', function () { loadSlots(date); });
      });
  }
  slotGrid.addEventListener('change', function () { setError('slot', ''); });

  // Keep slots in sync with changes the doctor makes in Google Calendar while the page is open.
  var refreshSlots = function () {
    if (cal.selected && document.visibilityState === 'visible' && !busy) loadSlots(cal.selected, true);
  };
  setInterval(refreshSlots, 60000);
  document.addEventListener('visibilitychange', refreshSlots);

  function loadTurnstile(siteKey) {
    window.onTurnstileLoad = function () {
      turnstileWidget = window.turnstile.render('#turnstile', {
        sitekey: siteKey,
        theme: 'light',
        callback: function (t) { turnstileToken = t; },
        'expired-callback': function () { turnstileToken = ''; },
        'error-callback': function () { turnstileToken = ''; },
      });
    };
    var s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onTurnstileLoad';
    s.async = true;
    document.head.appendChild(s);
  }

  // ---------- Phone: country code + length check (mirrors src/data/phone.mjs) ----------
  var phoneHelp = document.getElementById('phone-help');
  var countryOpt = function () { return form.country.options[form.country.selectedIndex]; };
  var digitsLabel = function (o) {
    return o.dataset.min === o.dataset.max ? o.dataset.min + '-digit' : o.dataset.min + '–' + o.dataset.max + ' digit';
  };
  function checkPhone() {
    var o = countryOpt();
    var d = form.phone.value.replace(/\D/g, '');
    var dial = o.dataset.dial, min = Number(o.dataset.min), max = Number(o.dataset.max);
    if (d.indexOf('00' + dial) === 0) d = d.slice(2 + dial.length);
    else if (d.length > max && d.indexOf(dial) === 0) d = d.slice(dial.length);
    if (d.length === max + 1 && d.charAt(0) === '0') d = d.slice(1);
    if (!d) return 'Please enter your mobile number.';
    var bad = d.length < min || d.length > max || (o.dataset.start && !new RegExp('^' + o.dataset.start).test(d));
    return bad ? 'Please enter a valid ' + digitsLabel(o) + ' mobile number for ' + o.dataset.name + ' (+' + dial + ').' : '';
  }
  form.country.addEventListener('change', function () {
    var o = countryOpt();
    form.phone.placeholder = o.dataset.example;
    phoneHelp.textContent = digitsLabel(o) + ' mobile number, without the country code.';
    if (form.phone.value) setError('phone', checkPhone());
  });
  // Keep only characters that belong in a phone number.
  form.phone.addEventListener('input', function () {
    var clean = form.phone.value.replace(/[^\d\s+()-]/g, '');
    if (clean !== form.phone.value) form.phone.value = clean;
  });

  // ---------- Validation ----------
  var FIELDS = {
    name: { el: function () { return form.name; }, label: 'Full name' },
    phone: { el: function () { return form.phone; }, label: 'Mobile number' },
    email: { el: function () { return form.email; }, label: 'Email' },
    date: { el: function () { return dateGrid.querySelector('input:not([disabled])') || dateGrid; }, label: 'Date' },
    slot: { el: function () { return slotGrid.querySelector('input:not([disabled])') || slotGrid; }, label: 'Time' },
    consent: { el: function () { return form.consent; }, label: 'Consultation fee confirmation' },
  };

  function setError(key, msg) {
    var errEl = document.getElementById(key + '-err');
    if (errEl) errEl.textContent = msg;
    var input = { name: form.name, phone: form.phone, email: form.email, consent: form.consent }[key];
    if (input) input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }

  function validate() {
    var errors = {};
    var name = form.name.value.trim();
    if (name.length < 2 || !/^[\p{L}\p{M} .'-]+$/u.test(name)) errors.name = 'Please enter your full name (letters only).';
    var phoneErr = checkPhone();
    if (phoneErr) errors.phone = phoneErr;
    var email = form.email.value.trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = 'Please enter a valid email address, or leave it blank.';
    if (!cal.selected) errors.date = 'Please choose a date.';
    if (!form.querySelector('input[name="time"]:checked')) errors.slot = 'Please choose a time.';
    if (!form.consent.checked) errors.consent = 'Please confirm you understand the consultation fee.';
    return errors;
  }

  function showErrors(errors, message) {
    Object.keys(FIELDS).forEach(function (k) { setError(k, errors[k] || ''); });
    var keys = Object.keys(errors).filter(function (k) { return FIELDS[k]; });
    if (!keys.length && !message) { summary.hidden = true; return; }
    summary.innerHTML = '<strong>' + esc(message || 'Please fix the following:') + '</strong>' +
      (keys.length ? '<ul>' + keys.map(function (k) { return '<li><a href="#' + k + '-err" data-focus="' + k + '">' + esc(errors[k]) + '</a></li>'; }).join('') + '</ul>' : '');
    summary.hidden = false;
    summary.focus();
  }

  summary.addEventListener('click', function (e) {
    var a = e.target.closest('[data-focus]');
    if (!a) return;
    e.preventDefault();
    var el = FIELDS[a.getAttribute('data-focus')].el();
    el.focus ? el.focus() : null;
    el.scrollIntoView({ block: 'center' });
  });

  ['name', 'phone', 'email'].forEach(function (k) {
    form[k].addEventListener('blur', function () {
      if (!form[k].value) return;
      var errs = validate();
      setError(k, errs[k] || '');
    });
  });

  // ---------- Submit ----------
  var busy = false;
  function setBusy(on) {
    busy = on;
    submitBtn.disabled = on;
    submitBtn.classList.toggle('is-loading', on);
    submitBtn.querySelector('.btn-label').textContent = on ? 'Reserving your time' : 'Continue to payment';
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (busy) return;
    var errors = validate();
    if (Object.keys(errors).length) return showErrors(errors);
    if (window.turnstile && !turnstileToken) return showErrors({}, 'Please complete the security check above the button.');
    showErrors({});
    setBusy(true);

    fetch('/api/booking', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        name: form.name.value,
        country: form.country.value,
        phone: form.phone.value,
        email: form.email.value,
        treatment: form.treatment.value,
        date: cal.selected,
        time: form.querySelector('input[name="time"]:checked').value,
        notes: form.notes.value,
        consent: form.consent.checked,
        whatsapp: form.whatsapp.checked,
        turnstileToken: turnstileToken,
      }),
    })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, status: r.status, data: d }; }); })
      .then(function (res) {
        if (!res.ok) {
          setBusy(false);
          if (window.turnstile && turnstileWidget !== null) { window.turnstile.reset(turnstileWidget); turnstileToken = ''; }
          if (res.status === 409) loadSlots(cal.selected);
          return showErrors(res.data.errors || {}, res.data.error);
        }
        try { sessionStorage.setItem('ed_booking', JSON.stringify(res.data)); } catch (err) { /* private mode */ }
        location.href = '/book/payment/' + (sessionStorage.getItem('ed_booking') ? '' : '#' + encodeURIComponent(JSON.stringify(res.data)));
      })
      .catch(function () {
        setBusy(false);
        showErrors({}, 'We could not reach the booking system. Please check your connection, or call or WhatsApp us.');
      });
  });
})();
