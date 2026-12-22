// ============================================================
// SITE SETTINGS: edit your header and footer here, once.
// Every page picks up the changes automatically.
// ============================================================
var SITE = {
  name: 'Anabella Chyan',
  logoImg: 'images/IMG_1755.gif',
  logoAlt: 'Sasparilla',
  cardBackFolder: 'images/CardBack/', // each card's back is found here, using the same file name as its front
  cardBack: 'images/CardBack.png',    // optional: one shared back, used for any card without its own
  nav: [
    ['index.html', 'Home'],
    ['design-and-code.html', 'Design &amp; Code'],
    ['creative-projects.html', 'Creative Projects'],
    ['contact.html', 'Contact Me']
  ],
  social: [
    ['LinkedIn', 'https://www.linkedin.com/in/anabella-chyan/'],
    ['Phone number', 'tel:6502082600'],
    ['Email', 'mailto:anabellachyan@gmail.com']
  ]
};

// ============================================================
// Builds the header and footer on every page
// ============================================================
(function () {
  // Which nav link is highlighted? Uses the page's file name, or
  // <body data-nav="game-design.html"> to highlight a different one
  // (handy for sub-pages like the rulebook).
  function clean(s) { return (s || '').replace(/\.html$/, '') || 'index'; }
  var current = clean(document.body.getAttribute('data-nav') || location.pathname.split('/').pop());

  var links = SITE.nav.map(function (item) {
    var active = clean(item[0]) === current ? ' aria-current="page"' : '';
    return '<li><a href="' + item[0] + '"' + active + '>' + item[1] + '</a></li>';
  }).join('');

  var header =
    '<header class="nav">' +
      '<a class="logo" href="index.html" aria-label="Home">' +
        '<span class="logo-photo" aria-hidden="true"><img src="' + SITE.logoImg + '" alt="' + SITE.logoAlt + '"></span>' +
        '<span>' + SITE.name + '</span>' +
      '</a>' +
      '<button class="menu-btn" id="menu-btn" type="button" aria-label="Menu" aria-expanded="false" aria-controls="site-nav"><i></i><i></i><i></i></button>' +
      '<nav id="site-nav" aria-label="Main"><ul>' + links + '</ul></nav>' +
    '</header>';

  var social = SITE.social.map(function (item) {
    return '<li><a href="' + item[1] + '">' + item[0] + '</a></li>';
  }).join('');

  var footer =
    '<footer class="foot">' +
      '<div class="foot-in"><h2>Find me online</h2><ul>' + social + '</ul></div>' +
      '<small>&copy; ' + new Date().getFullYear() + ' ' + SITE.name + '</small>' +
    '</footer>';

  // Only add them if the page doesn't already have its own
  if (!document.querySelector('header.nav')) document.body.insertAdjacentHTML('afterbegin', header);
  if (!document.querySelector('footer.foot')) document.body.insertAdjacentHTML('beforeend', footer);
})();

// Mobile menu toggle
(function () {
  var btn = document.getElementById('menu-btn');
  var nav = document.getElementById('site-nav');
  if (!btn || !nav) return;
  btn.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
})();

// "The Hits" card row arrows (only runs where the row exists)
(function () {
  var track = document.getElementById('track');
  var prev = document.getElementById('prev');
  var next = document.getElementById('next');
  if (!track || !prev || !next) return;

  function step(direction) {
    var card = track.querySelector('.card');
    var width = card ? card.offsetWidth + 26 : 300; // card width + gap
    track.scrollBy({ left: direction * width, behavior: 'smooth' });
  }

  prev.addEventListener('click', function () { step(-1); });
  next.addEventListener('click', function () { step(1); });
})();

// Scroll arrows for any row: <button data-scroll="row-id" data-dir="1">
document.querySelectorAll('[data-scroll]').forEach(function (btn) {
  btn.addEventListener('click', function () {
    var row = document.getElementById(btn.getAttribute('data-scroll'));
    if (!row) return;
    var item = row.firstElementChild;
    row.scrollBy({ left: Number(btn.getAttribute('data-dir')) * (item ? item.offsetWidth + 32 : 260), behavior: 'smooth' });
  });
});

// Flippable cards: the fan (click to bring forward, click the front card to flip) and the card gallery (click to flip)
(function () {
  function build(card) {
    if (card.querySelector('.flipper')) return;
    var front = document.createElement('span');
    front.className = 'face front';
    while (card.firstChild) front.appendChild(card.firstChild);
    var back = document.createElement('span');
    back.className = 'face back';
    // Look for this card's back, in order: data-back, then the CardBack folder using the front's file name
    // (images/TheRise.png -> images/CardBack/TheRise.png, also trying .png/.jpg/.webp), then the shared back.
    var tries = [];
    var custom = card.getAttribute('data-back');
    if (custom) tries.push(custom);
    var frontImg = front.querySelector('img');
    var frontSrc = frontImg ? frontImg.getAttribute('src') : '';
    if (frontSrc) {
      var file = frontSrc.slice(frontSrc.lastIndexOf('/') + 1);
      var base = file.replace(/\.[^.]+$/, '');
      [file, base + '.png', base + '.jpg', base + '.jpeg', base + '.webp'].forEach(function (f) {
        var path = SITE.cardBackFolder + f;
        if (tries.indexOf(path) < 0) tries.push(path);
      });
    }
    if (SITE.cardBack) tries.push(SITE.cardBack);
    if (tries.length) {
      var img = document.createElement('img');
      var n = 0;
      img.alt = 'Back of card';
      img.onerror = function () {
        n++;
        if (n < tries.length) img.src = tries[n];
        else img.remove(); // no back image found? the retro pattern shows instead
      };
      img.src = tries[0];
      back.appendChild(img);
    }
    var flipper = document.createElement('span');
    flipper.className = 'flipper';
    flipper.appendChild(front);
    flipper.appendChild(back);
    card.appendChild(flipper);
    var first = front.querySelector('img');
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', (first && first.alt ? first.alt : 'Card') + ' (click to flip)');
  }

  function press(card, fn) {
    card.addEventListener('click', fn);
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); }
    });
  }

  document.querySelectorAll('.card-fan').forEach(function (fan) {
    var order = Array.prototype.slice.call(fan.querySelectorAll('.play-card'));
    if (order.length !== 3) return;
    var spots = ['left', 'center', 'right'];
    function layout() { order.forEach(function (c, i) { c.setAttribute('data-pos', spots[i]); }); }
    order.forEach(function (card) {
      build(card);
      press(card, function () {
        var i = order.indexOf(card);
        if (i === 1) { card.classList.toggle('flipped'); return; }
        order[1].classList.remove('flipped');
        order[i] = order[1];
        order[1] = card;
        layout();
      });
    });
    layout();
    var hint = document.createElement('small');
    hint.className = 'fan-hint';
    hint.textContent = 'Click a card to bring it forward. Click the front card to flip it.';
    fan.appendChild(hint);
  });

  document.querySelectorAll('.deck-card').forEach(function (card) {
    build(card);
    press(card, function () { card.classList.toggle('flipped'); });
  });
})();

// Tabs (used on the Coding page for the video / slides switcher)
document.querySelectorAll('[role="tablist"]').forEach(function (list) {
  var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
  function select(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.setAttribute('tabindex', on ? '0' : '-1');
      var panel = document.getElementById(t.getAttribute('aria-controls'));
      if (!panel) return;
      panel.hidden = !on;
      if (!on) { var v = panel.querySelector('video'); if (v) v.pause(); } // stop the video when switching away
    });
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { select(tab); });
    tab.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (next) { e.preventDefault(); select(next); next.focus(); }
    });
  });
});

// Big play button in the middle of any video frame (.media)
document.querySelectorAll('.media > video').forEach(function (video) {
  var frame = video.parentNode;
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'play-btn';
  btn.setAttribute('aria-label', 'Play video');
  frame.appendChild(btn);
  btn.addEventListener('click', function () {
    var p = video.play();
    if (p && p.catch) p.catch(function () {});
  });
  video.addEventListener('play', function () { frame.classList.add('playing'); });
  video.addEventListener('pause', function () { frame.classList.remove('playing'); });
  video.addEventListener('ended', function () { frame.classList.remove('playing'); });
});

// Contact form: opens the visitor's email app with the message filled in
document.querySelectorAll('form[data-mailto]').forEach(function (form) {
  var note = form.querySelector('.form-note');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var to = form.getAttribute('data-mailto');
    var name = form.elements['name'].value;
    var email = form.elements['email'].value;
    var message = form.elements['message'].value;
    var subject = 'Portfolio message from ' + name;
    var body = message + '\n\n' + name + '\n' + email;
    window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    if (note) note.textContent = 'Your email app should open with the message ready to send. If nothing happens, email me directly at ' + to + '.';
  });
});

// Sticky "jump to a section" bar: built from any element that has an id and data-jump="Label"
(function () {
  var targets = Array.prototype.slice.call(document.querySelectorAll('[data-jump][id]'));
  var header = document.querySelector('header.nav');
  if (!targets.length || !header) return;

  var bar = document.createElement('nav');
  bar.className = 'section-bar';
  bar.setAttribute('aria-label', 'Jump to a section');
  var links = targets.map(function (t) {
    var a = document.createElement('a');
    a.href = '#' + t.id;
    a.textContent = t.getAttribute('data-jump');
    bar.appendChild(a);
    return a;
  });
  header.insertAdjacentElement('afterend', bar);

  var root = document.documentElement;
  function sizes() {
    root.style.setProperty('--nav-h', header.offsetHeight + 'px');
    root.style.setProperty('--bar-h', bar.offsetHeight + 'px');
  }
  sizes();
  window.addEventListener('resize', sizes);
  if (window.ResizeObserver) new ResizeObserver(sizes).observe(header); // menu opening changes the header height

  var shown = -2;
  function spy() {
    var line = header.offsetHeight + bar.offsetHeight + 24;
    var current = -1;
    targets.forEach(function (t, i) { if (t.getBoundingClientRect().top <= line) current = i; });
    if (current === shown) return;
    shown = current;
    links.forEach(function (a, i) {
      a.classList.toggle('active', i === current);
      if (i === current) {
        a.setAttribute('aria-current', 'true');
        bar.scrollLeft = a.offsetLeft - bar.clientWidth / 2 + a.offsetWidth / 2; // keep it visible on small screens
      } else {
        a.removeAttribute('aria-current');
      }
    });
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { spy(); ticking = false; });
  }, { passive: true });
  spy();
})();