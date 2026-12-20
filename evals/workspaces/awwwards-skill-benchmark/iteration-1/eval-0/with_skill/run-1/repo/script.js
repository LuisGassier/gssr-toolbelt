// Deliberately generic fixture script (no framework) for awwwards-* evals.
window.addEventListener('scroll', function () {
  var nav = document.querySelector('.nav');
  if (!nav) return;
  if (window.scrollY > 40) nav.style.boxShadow = '0 10px 30px rgba(17, 24, 39, .08)';
  else nav.style.boxShadow = 'none';
});

document.querySelectorAll('.toggle-btn').forEach(function (btn) {
  btn.addEventListener('click', function () {
    var mode = btn.dataset.billing;
    document.querySelectorAll('.toggle-btn').forEach(function (b) { b.classList.toggle('active', b === btn); });
    document.querySelectorAll('.price').forEach(function (el) {
      el.innerHTML = (el.dataset[mode] || '') + '<span>/mo</span>';
    });
  });
});

var toggle = document.getElementById('menuToggle');
if (toggle) {
  toggle.addEventListener('click', function () {
    var links = document.querySelector('.nav-links');
    if (links) links.style.display = links.style.display === 'flex' ? 'none' : 'flex';
  });
}

var form = document.getElementById('contactForm');
if (form) {
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var status = document.getElementById('formStatus');
    if (status) status.textContent = 'Thanks! We will be in touch soon.';
    form.reset();
  });
}
