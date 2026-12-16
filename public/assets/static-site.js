/* Static-site helpers: replaces WordPress-only behaviour that has no server here. */
(function () {
  function note(form, text) {
    var p = form.parentNode.querySelector('.static-form-note');
    if (!p) {
      p = document.createElement('p');
      p.className = 'static-form-note';
      p.setAttribute('role', 'status');
      p.style.cssText = 'margin-top:1rem;font-style:italic;';
      form.parentNode.insertBefore(p, form.nextSibling);
    }
    p.textContent = text;
  }

  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (!(f.classList && f.classList.contains('jetpack-contact-form__form'))) return;
    e.preventDefault();
    e.stopImmediatePropagation();

    var button = f.querySelector('button[type="submit"], input[type="submit"]');
    var data = new FormData(f);
    data.append('page', document.title);
    if (button) button.disabled = true;
    note(f, 'Sending…');

    fetch('/api/register', { method: 'POST', body: data })
      .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
      .then(function (res) {
        if (res.ok) {
          f.reset();
          f.style.display = 'none';
          note(f, 'Thank you — your registration has been sent. Liam will be in touch soon.');
        } else {
          if (button) button.disabled = false;
          note(f, res.error || 'Sorry, something went wrong. Please email liam.ryan.ebbs@gmail.com directly.');
        }
      })
      .catch(function () {
        if (button) button.disabled = false;
        note(f, 'Sorry, something went wrong. Please email liam.ryan.ebbs@gmail.com directly.');
      });
  }, true);
})();
