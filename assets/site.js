/* Honey : révélations au défilement et barre de navigation.
   Le contenu reste visible sans JavaScript ; tout est désactivé si l'utilisateur réduit les animations. */
(function () {
  var root = document.documentElement;
  var nav = document.querySelector('.nav');

  function onScroll() {
    if (nav) nav.classList.toggle('sc', window.scrollY > 8);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* photo qui s'agrandit au défilement (principe « Scroll Reveal Image », 21st.dev) */
  var band = document.querySelector('.bandfr');
  var bandCalm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (band && !bandCalm) {
    var tick = false;
    var grow = function () {
      tick = false;
      var r = band.getBoundingClientRect(), h = window.innerHeight;
      var p = (h - r.top) / (h * 0.62);
      band.style.setProperty('--p', Math.max(0, Math.min(1, p)).toFixed(3));
    };
    var ask = function () { if (!tick) { tick = true; requestAnimationFrame(grow); } };
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    grow();
  }

  /* lueur douce qui suit le pointeur sur les tuiles (souris seulement) */
  if (window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    Array.prototype.forEach.call(document.querySelectorAll('.bx'), function (t) {
      t.addEventListener('pointermove', function (e) {
        var r = t.getBoundingClientRect();
        t.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        t.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* barre d'action fixe sur téléphone : apparaît après l'ouverture, disparaît devant les appels à agir */
  if (document.querySelector('.hero, .phead')) {
    var dock = document.createElement('div');
    dock.className = 'dock';
    dock.innerHTML = '<a class="btn" href="https://honey-client.vercel.app">Commencer</a><a class="btn out" href="professionnels.html#formulaire">Ajouter mon institut</a>';
    document.body.appendChild(dock);
    var stops = Array.prototype.slice.call(document.querySelectorAll('.closing, .ft, form'));
    var dockTick = false;
    var dockUpdate = function () {
      dockTick = false;
      var h = window.innerHeight;
      var hide = stops.some(function (s) { var r = s.getBoundingClientRect(); return r.top < h && r.bottom > 0; });
      dock.classList.toggle('on', window.scrollY > 520 && !hide);
    };
    var dockAsk = function () { if (!dockTick) { dockTick = true; requestAnimationFrame(dockUpdate); } };
    window.addEventListener('scroll', dockAsk, { passive: true });
    window.addEventListener('resize', dockAsk);
    dockUpdate();
  }

  /* titres de fin écrits au clavier : [data-type] se tape lettre par lettre après le reste du titre.
     La place du texte est réservée dès le départ ; sans JavaScript ou en mouvement réduit, il reste entier. */
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !still) {
    Array.prototype.forEach.call(document.querySelectorAll('[data-type]'), function (el) {
      var title = el.closest('h2');
      var after = title.textContent.trim() === el.textContent.trim() ? 600 : 1100;
      var chars = [];
      title.setAttribute('aria-label', title.textContent.replace(/\s+/g, ' ').trim());
      var words = el.textContent.split(' ');
      el.textContent = '';
      el.setAttribute('aria-hidden', 'true');
      words.forEach(function (word, w) {
        var box = el.appendChild(document.createElement('span'));
        box.className = 'tw';
        (word + (w < words.length - 1 ? ' ' : '')).split('').forEach(function (letter) {
          var c = document.createElement('span');
          c.className = 'tc';
          c.textContent = letter;
          chars.push(c);
          (letter === ' ' ? el : box).appendChild(c);
        });
      });
      var i = 0;
      function type() {
        if (i === 0) chars[0].classList.remove('start');
        else chars[i - 1].classList.remove('caret');
        chars[i].classList.add('on', 'caret');
        i += 1;
        /* léger rythme irrégulier, comme une vraie frappe */
        if (i < chars.length) setTimeout(type, 70 + Math.random() * 80);
      }
      var seen = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        seen.disconnect();
        chars[0].classList.add('start');
        setTimeout(type, after);
      }, { threshold: 0.6 });
      seen.observe(title);
    });
  }

  /* éventail de photos : la suivante passe devant toutes les 5 s ; une action de la personne arrête le défilement */
  var fid = document.querySelector('.fid-ph');
  if (fid) {
    var pics = fid.querySelectorAll('.fid-st img'), ctl = fid.querySelector('.fid-ctl');
    var toggle = ctl.querySelector('[data-fid="0"]');
    var at = 0, timer = null, running = false, visible = false, hover = false;
    var place = function (n) {
      at = (n + pics.length) % pics.length;
      Array.prototype.forEach.call(pics, function (p, k) {
        var d = (k - at + pics.length) % pics.length;
        p.className = d === 0 ? 'front' : d === 1 ? 'right' : d === pics.length - 1 ? 'left' : 'back';
      });
    };
    var tickFid = function () {
      clearInterval(timer);
      timer = running && visible && !hover ? setInterval(function () { place(at + 1); }, 5000) : null;
    };
    var run = function (v) {
      running = v;
      toggle.setAttribute('aria-label', v ? 'Mettre le défilement en pause' : 'Reprendre le défilement');
      toggle.firstElementChild.className = 'ph-light ph-' + (v ? 'pause' : 'play');
      tickFid();
    };
    ctl.hidden = false;
    ctl.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      var d = Number(b.getAttribute('data-fid'));
      if (d) { place(at + d); run(false); } else run(!running);
    });
    Array.prototype.forEach.call(pics, function (p, k) {
      p.addEventListener('click', function () { if (k !== at) { place(k); run(false); } });
    });
    fid.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { hover = true; tickFid(); } });
    fid.addEventListener('pointerleave', function () { hover = false; tickFid(); });
    if ('IntersectionObserver' in window && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; tickFid(); }, { threshold: 0.35 }).observe(fid);
      run(true);
    } else toggle.hidden = true;
  }

  /* parcours épinglé : l'étape suit la progression du défilement, avec une petite marge autour des seuils.
     Rien n'est modifié tant que l'étape ne change pas. */
  var par = document.querySelector('.par');
  if (par) {
    var items = par.querySelectorAll('.par-l li'), dots = par.querySelectorAll('.par-nav button');
    var calmPar = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var step = 0, depth = 1, waiting = false, pinned = false;
    var list = par.querySelector('.par-l'), turn = -14, mx = 0, my = 0;
    var pose = function () {
      list.style.setProperty('--ry', (turn + mx * 7).toFixed(2));
      list.style.setProperty('--rx', (3 - my * 5).toFixed(2));
    };
    /* à la souris, le téléphone suit légèrement le pointeur */
    if (!calmPar && window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      par.addEventListener('pointermove', function (e) {
        mx = e.clientX / window.innerWidth - 0.5;
        my = e.clientY / window.innerHeight - 0.5;
        pose();
      });
      par.addEventListener('pointerleave', function () { mx = my = 0; pose(); });
    }
    var go = function (n) {
      if (n === step) return;
      Array.prototype.forEach.call(items, function (li, i) {
        li.classList.toggle('out', i === step);
        li.classList.toggle('on', i === n);
      });
      Array.prototype.forEach.call(dots, function (d, i) {
        if (i === n) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current');
      });
      step = n;
      /* le nouvel écran passe par-dessus le précédent, qui reste opaque : jamais d'écran vide */
      var phone = items[n].querySelector('.par-ph');
      items[n].classList.add('seen');
      depth += 1;
      items[n].style.zIndex = depth;
      if (phone.animate) {
        phone.animate([{ opacity: 0 }, { opacity: 1 }], { duration: calmPar ? 120 : 500, easing: 'cubic-bezier(.22,1,.36,1)' });
        if (!calmPar) phone.querySelector('img').animate([{ transform: 'scale(1.02)' }, { transform: 'none' }], { duration: 500, easing: 'cubic-bezier(.22,1,.36,1)' });
      }
    };
    var span = function () { return par.offsetHeight - window.innerHeight; };
    var read = function () {
      waiting = false;
      if (!pinned || span() <= 0) return;
      var p = Math.max(0, Math.min(1, -par.getBoundingClientRect().top / span()));
      var raw = p * items.length;
      /* le téléphone pivote doucement d'un bout à l'autre ; chaque barre se remplit */
      if (!calmPar) { turn = -20 + 34 * p; pose(); }
      Array.prototype.forEach.call(dots, function (d, i) { d.style.setProperty('--f', Math.max(0, Math.min(1, raw - i)).toFixed(3)); });
      var n = Math.min(items.length - 1, Math.floor(raw));
      if (n > step && raw < step + 1.06) return;
      if (n < step && raw > step - 0.06) return;
      go(n);
    };
    var askPar = function () { if (!waiting) { waiting = true; requestAnimationFrame(read); } };
    var fit = function () {
      /* trop bas pour tenir le téléphone entier : on revient aux blocs empilés */
      pinned = window.innerHeight >= (window.innerWidth > 900 ? 480 : 500);
      par.classList.toggle('pin', pinned);
      askPar();
    };
    Array.prototype.forEach.call(dots, function (d, i) {
      d.addEventListener('click', function () {
        window.scrollTo({ top: window.scrollY + par.getBoundingClientRect().top + span() * (i + 0.5) / items.length, behavior: calmPar ? 'auto' : 'smooth' });
      });
    });
    window.addEventListener('scroll', askPar, { passive: true });
    window.addEventListener('resize', fit);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { par.classList.toggle('live', en[0].isIntersecting); }).observe(par);
    }
    fit();
  }

  var els = Array.prototype.slice.call(document.querySelectorAll('.rv, .fr, .scr, .fmark, .bx'));
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (calm || !('IntersectionObserver' in window)) {
    els.forEach(function (el) { el.classList.add('in'); });
    root.classList.add('ready');
    return;
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

  els.forEach(function (el) { io.observe(el); });
  root.classList.add('ready');
})();
