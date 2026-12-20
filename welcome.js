/* Welcome drinks form: whether guests can come to the 7 Jan beach bar,
   how many, and when they reach Mazunte. Posts to the same Apps Script
   Web App as the other forms, which logs it to the Welcome tab. */

(function () {
  const URL = 'https://script.google.com/macros/s/AKfycbyW9Wc44-48Mx8Hcxsi3JZCWgqBRMc6prPUIr8Py8yxmT9sF47dt890JXvW7Hb98Cc/exec';

  const form = document.querySelector('.welcome-form');
  if (!form) return;
  const status = form.querySelector('.rsvp-status');
  const btn = form.querySelector('button[type="submit"]');

  // "Skip for now" greys out its box; the sheet then records "Skipped".
  const syncSkips = () => {
    form.querySelectorAll('input[name="skip"]').forEach(box => {
      const field = form.querySelector(`[name="${box.value}"]`);
      field.disabled = box.checked;
      if (box.checked) field.value = '';
    });
  };
  form.querySelectorAll('input[name="skip"]').forEach(b => b.addEventListener('change', syncSkips));

  const fail = (msg, field) => {
    if (status) status.textContent = msg;
    // On phones the field can be a long way above the button.
    field.scrollIntoView({ behavior: 'smooth', block: 'center' });
    field.focus({ preventScroll: true });
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = form.querySelector('[name="names"]');
    if (!name.value.trim()) return fail('Please enter your name.', name);
    if (!form.querySelector('input[name="attending"]:checked')) {
      return fail('Please say whether you can make it.', form.querySelector('input[name="attending"]'));
    }
    // The headcount is what we pay the bar by, so ask for it from anyone
    // who might come.
    const coming = form.querySelector('input[name="attending"]:checked').value !== 'No';
    if (coming && !form.querySelector('input[name="heads"]:checked')) {
      return fail('Please tell us how many of you are coming.', form.querySelector('input[name="heads"]'));
    }
    if (status) status.textContent = 'Sending…';
    btn.disabled = true;

    const data = new FormData(form);
    const payload = Object.fromEntries(data);
    delete payload.skip;
    data.getAll('skip').forEach(f => { payload[f] = 'Skipped'; });
    payload.form = 'welcome';

    try {
      // text/plain avoids a CORS preflight to Apps Script.
      const r = await fetch(URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });
      const res = await r.json();
      if (res && res.ok) {
        if (status) status.textContent = 'Thank you — got it! You can send this again any time if your plans change.';
        form.reset();
        syncSkips();
      } else {
        if (status) status.textContent = 'Sorry — ' + ((res && res.error) || 'something went wrong. Please email us directly.');
      }
    } catch (_) {
      if (status) status.textContent = 'Network error — please try again in a moment.';
    }
    btn.disabled = false;
  });
})();
