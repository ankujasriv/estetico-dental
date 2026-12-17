// Confirmation step: show the result and offer "add to calendar".
(function () {
  'use strict';

  var root = document.getElementById('confirm-root');
  var b = null;
  try { b = JSON.parse(sessionStorage.getItem('ed_confirmed') || 'null'); } catch (e) { /* ignore */ }
  if (!b && location.hash.length > 1) {
    try { b = JSON.parse(decodeURIComponent(location.hash.slice(1))); } catch (e) { /* ignore */ }
  }

  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  if (!b) {
    root.innerHTML = '<p class="status-big">Nothing to show here.</p><p class="muted">If you have just paid, your confirmation is on its way. Questions? Call or WhatsApp +91 99368 95985.</p>';
    return;
  }

  var when = new Date(b.date + 'T' + b.time + ':00+05:30');
  var dateStr = when.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
  var timeStr = when.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' });
  var gcal = function () {
    var z = function (d) { return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); };
    var end = new Date(when.getTime() + 30 * 60000);
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE' +
      '&text=' + encodeURIComponent('Dental consultation, Estético Dental') +
      '&dates=' + z(when) + '/' + z(end) +
      '&location=' + encodeURIComponent('Estético Dental, AVA Court, UG-15, Chestnut St, Malibu Towne, Sector 47, Gurugram, Fatehpur, Haryana 122018') +
      '&details=' + encodeURIComponent('Booking ID ' + b.id + '. Free parking in the same complex (AVA Court). Phone +91 99368 95985.');
  };

  var ok = b.status === 'Confirmed';
  root.innerHTML =
    (ok
      ? '<p class="status-big">Your appointment is confirmed.</p>'
      : '<p class="status-big">Payment received.</p><p class="callout callout-warn"><span>Your chosen time was taken by another patient while you were paying. Your fee is safe: we will call you shortly to fix a new time, or WhatsApp us with your booking ID.</span></p>') +
    '<dl class="summary">' +
    '<div><dt>Patient</dt><dd>' + esc(b.name) + '</dd></div>' +
    '<div><dt>When</dt><dd>' + esc(dateStr) + ', ' + esc(timeStr) + '</dd></div>' +
    '<div><dt>For</dt><dd>' + esc(b.treatment) + '</dd></div>' +
    '<div><dt>Booking ID</dt><dd>' + esc(b.id) + '</dd></div>' +
    '<div><dt>Fee paid</dt><dd>₹' + esc(Number(b.fee).toLocaleString('en-IN')) + ', adjusted against any treatment you go ahead with</dd></div>' +
    '</dl>' +
    (ok ? '<div class="cta-row"><a class="btn btn-ghost" href="' + gcal() + '" target="_blank" rel="noopener">Add to my calendar</a></div>' : '') +
    '<p class="muted small" style="margin-top:20px">A payment receipt has been sent by Razorpay to your phone or email. Please arrive 5–10 minutes early.</p>';

  try { sessionStorage.removeItem('ed_booking'); } catch (e) { /* ignore */ }
})();
