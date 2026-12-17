// Payment step: review booking, pay via Razorpay Checkout, verify server-side.
(function () {
  'use strict';

  var root = document.getElementById('pay-root');
  var data = null;
  try { data = JSON.parse(sessionStorage.getItem('ed_booking') || 'null'); } catch (e) { /* ignore */ }
  if (!data && location.hash.length > 1) {
    try { data = JSON.parse(decodeURIComponent(location.hash.slice(1))); } catch (e) { /* ignore */ }
  }

  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var fmtDate = function (iso) {
    return new Date(iso + 'T12:00:00+05:30').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
  };
  var fmt12 = function (t) {
    var p = t.split(':').map(Number);
    return (p[0] % 12 || 12) + ':' + String(p[1]).padStart(2, '0') + (p[0] < 12 ? ' am' : ' pm');
  };
  var icon = function (path) {
    return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
  };
  var ICON_CHECK = icon('<path d="M5 12.5l4.5 4.5L19 7.5"/>');
  var ICON_SHIELD = icon('<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/>');

  if (!data || !data.booking || !data.payment) {
    root.innerHTML = '<p class="status-big">No booking in progress.</p><p class="muted">Your session may have expired. Please start again; it only takes a minute.</p>' +
      '<div class="cta-row"><a class="btn btn-dark" href="/book/">Start booking</a></div>';
    return;
  }

  var b = data.booking;
  var p = data.payment;
  var fee = '₹' + Number(b.fee).toLocaleString('en-IN');

  root.innerHTML =
    '<dl class="summary">' +
    '<div><dt>Patient</dt><dd>' + esc(b.name) + '</dd></div>' +
    '<div><dt>Date</dt><dd>' + esc(fmtDate(b.date)) + '</dd></div>' +
    '<div><dt>Time</dt><dd>' + esc(fmt12(b.time)) + '</dd></div>' +
    '<div><dt>For</dt><dd>' + esc(b.treatment) + '</dd></div>' +
    '<div><dt>Booking ID</dt><dd>' + esc(b.id) + '</dd></div>' +
    '<div class="summary-total"><dt>Consultation fee</dt><dd>' + esc(fee) + '</dd></div>' +
    '</dl>' +
    '<p class="callout">' + ICON_CHECK + '<span>This fee is <strong>adjusted against your treatment</strong> if you go ahead with any treatment suggested during the consultation.</span></p>' +
    '<p class="muted small">Your time is held for ' + (data.holdMinutes || 15) + ' minutes while you pay. The appointment is confirmed in Dr. Akshat’s calendar once payment succeeds.</p>' +
    '<div id="pay-error" role="alert"></div>' +
    '<button class="btn btn-dark btn-block" type="button" id="pay-btn"><span class="btn-label">' +
    (p.demo ? 'Simulate payment of ' + esc(fee) + ' (demo)' : 'Pay ' + esc(fee) + ' securely') + '</span></button>' +
    '<p class="muted small" style="display:flex;gap:8px;align-items:center;margin-top:12px">' + ICON_SHIELD + '<span>Secured by Razorpay · UPI, cards, net banking, wallets</span></p>' +
    '<p class="small"><a class="link-inline" href="/book/">Change details</a></p>';

  var btn = document.getElementById('pay-btn');
  var errBox = document.getElementById('pay-error');

  function setBusy(on, label) {
    btn.disabled = on;
    btn.classList.toggle('is-loading', on);
    if (label) btn.querySelector('.btn-label').textContent = label;
  }
  function showError(msg) {
    errBox.innerHTML = '<p class="callout callout-warn"><span>' + esc(msg) + '</span></p>';
  }
  var resetLabel = p.demo ? 'Simulate payment of ' + fee + ' (demo)' : 'Pay ' + fee + ' securely';

  function verify(payload) {
    setBusy(true, 'Confirming your appointment');
    return fetch('/api/verify', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
      .then(function (res) {
        if (!res.ok) throw new Error(res.data.error || 'verify failed');
        try {
          sessionStorage.setItem('ed_confirmed', JSON.stringify(res.data.booking));
          sessionStorage.removeItem('ed_booking');
        } catch (e) { /* ignore */ }
        location.href = '/book/confirmed/' + (sessionStorage.getItem('ed_confirmed') ? '' : '#' + encodeURIComponent(JSON.stringify(res.data.booking)));
      })
      .catch(function () {
        setBusy(false, resetLabel);
        showError('Your payment was received but we could not confirm it automatically. Please do not pay again. We will call you shortly, or WhatsApp us with booking ID ' + b.id + '.');
      });
  }

  function loadCheckout() {
    return new Promise(function (resolve, reject) {
      if (window.Razorpay) return resolve();
      var s = document.createElement('script');
      s.src = 'https://checkout.razorpay.com/v1/checkout.js';
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  btn.addEventListener('click', function () {
    errBox.innerHTML = '';
    if (p.demo) return verify({ razorpay_order_id: p.orderId });

    setBusy(true, 'Opening secure payment');
    loadCheckout()
      .then(function () {
        var rzp = new window.Razorpay({
          key: p.keyId,
          order_id: p.orderId,
          amount: p.amount,
          currency: p.currency,
          name: 'Estético Dental',
          description: 'Consultation fee · ' + b.id,
          image: location.origin + '/assets/img/icon-512.png',
          prefill: p.prefill,
          notes: { booking_id: b.id },
          theme: { color: '#1E2B36' },
          handler: verify,
          modal: { ondismiss: function () { setBusy(false, resetLabel); } },
        });
        rzp.on('payment.failed', function (resp) {
          setBusy(false, resetLabel);
          showError('Payment did not go through' + (resp.error && resp.error.description ? ': ' + resp.error.description : '') + '. No money has been taken for a failed payment. Please try again or use another method.');
        });
        rzp.open();
      })
      .catch(function () {
        setBusy(false, resetLabel);
        showError('Could not load the payment window. Please check your connection and try again.');
      });
  });
})();
