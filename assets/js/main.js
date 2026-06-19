/* ===== بيت الورد — main.js ===== */
(function () {
  'use strict';

  /* Preloader: always hide, with hard fallback */
  var preloader = document.getElementById('preloader');
  function hidePreloader() {
    if (!preloader) return;
    preloader.style.opacity = '0';
    setTimeout(function () { preloader.style.display = 'none'; }, 500);
  }
  window.addEventListener('load', hidePreloader);
  setTimeout(hidePreloader, 1200); // fallback even if load never fires

  /* Sticky header shrink */
  var header = document.getElementById('site-header');
  function onScroll() {
    if (!header) return;
    if (window.scrollY > 30) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Full-screen mobile menu */
  var burger = document.getElementById('burger');
  var menu = document.getElementById('mobile-menu');
  var menuClose = document.getElementById('menu-close');

  function openMenu() {
    if (!menu) return;
    menu.classList.add('open');
    menu.setAttribute('aria-hidden', 'false');
    if (burger) burger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }
  function closeMenu() {
    if (!menu) return;
    menu.classList.remove('open');
    menu.setAttribute('aria-hidden', 'true');
    if (burger) burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
  if (burger) burger.addEventListener('click', openMenu);
  if (menuClose) menuClose.addEventListener('click', closeMenu);
  if (menu) {
    menu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', closeMenu);
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeMenu();
  });

  /* Scroll reveal with fallback */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('visible'); });
  }
  // Hard fallback: reveal everything after 1.5s no matter what
  setTimeout(function () {
    reveals.forEach(function (el) { el.classList.add('visible'); });
  }, 1500);

  /* Toast */
  var toast = document.getElementById('toast');
  var toastTimer;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 4200);
  }

  /* Order form -> WhatsApp + localStorage */
  var form = document.getElementById('order-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (form.name.value || '').trim();
      var phone = (form.phone.value || '').trim();
      var service = form.service.value || '';
      var date = form.date.value || '';
      var notes = (form.notes.value || '').trim();

      if (!name || !phone || !service) {
        showToast('فضلاً أكمل الاسم والجوال ونوع الطلب');
        return;
      }

      var order = {
        name: name, phone: phone, service: service,
        date: date, notes: notes, ts: new Date().toISOString()
      };

      // Save to localStorage (demo)
      try {
        var key = 'baytalward_orders';
        var list = JSON.parse(localStorage.getItem(key) || '[]');
        list.push(order);
        localStorage.setItem(key, JSON.stringify(list));
      } catch (err) { /* ignore storage errors */ }

      // Build WhatsApp message
      var lines = [
        'طلب جديد من موقع بيت الورد 🌸',
        'الاسم: ' + name,
        'الجوال: ' + phone,
        'نوع الطلب: ' + service
      ];
      if (date) lines.push('تاريخ التسليم: ' + date);
      if (notes) lines.push('ملاحظات: ' + notes);

      var text = encodeURIComponent(lines.join('\n'));
      var url = 'https://wa.me/966561177774?text=' + text;

      showToast('تم تجهيز طلبك! يتم تحويلك إلى واتساب…');
      form.reset();
      setTimeout(function () { window.open(url, '_blank'); }, 700);
    });
  }
})();
