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
    if (f.classList && f.classList.contains('jetpack-contact-form__form')) {
      e.preventDefault();
      e.stopImmediatePropagation();
      note(f, 'Preview only: this form will be connected to your email when the site goes live.');
    }
  }, true);
})();
