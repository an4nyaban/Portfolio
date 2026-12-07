(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  // Native image cursors work over both interactive and noninteractive content.
  ['Assets/scissors_closed_cursor.png', 'Assets/scissors_open_cursor.png'].forEach(function (src) {
    var cursor = new Image();
    cursor.src = src;
  });
  function setScissorsPressed(event) {
    if (event.pointerType === 'touch') return;
    document.documentElement.classList.toggle('scissors-pressed', event.buttons !== 0);
  }
  function resetScissors() { document.documentElement.classList.remove('scissors-pressed'); }
  window.addEventListener('pointerdown', setScissorsPressed, true);
  window.addEventListener('pointerup', setScissorsPressed, true);
  window.addEventListener('pointermove', setScissorsPressed, true);
  window.addEventListener('pointercancel', resetScissors, true);
  window.addEventListener('blur', resetScissors);
  window.addEventListener('pagehide', resetScissors);
  document.addEventListener('visibilitychange', function () { if (document.hidden) resetScissors(); });
  if (document.querySelector('.case-main-nav')) {
    function sizeMainNav() {
      document.documentElement.style.setProperty('--case-nav-scale', window.innerWidth / 1440);
      var width = document.documentElement.clientWidth;
      var available = Math.max(0, width - 32);
      document.documentElement.style.setProperty('--case-mobile-scale', width / 402);
      document.documentElement.style.setProperty('--case-hero-fit', Math.min(1, available / 1210));
      document.documentElement.style.setProperty('--case-fan-fit', Math.min(1, available / 1111));
      document.documentElement.style.setProperty('--case-thankyou-fit', Math.min(1, available / 1032));
      document.documentElement.style.setProperty('--case-tree-fit', Math.min(1, available / 500));
    }
    sizeMainNav(); window.addEventListener('resize', sizeMainNav);
  }
  var sectionNav = document.getElementById('cs-subnav');
  if (sectionNav && 'MutationObserver' in window) {
    new MutationObserver(function () {
      if (window.innerWidth >= 768) return;
      var active = sectionNav.querySelector('button.active');
      if (!active) return;
      var navRect = sectionNav.getBoundingClientRect();
      var buttonRect = active.getBoundingClientRect();
      if (buttonRect.left < navRect.left + 12) sectionNav.scrollLeft += buttonRect.left - navRect.left - 12;
      else if (buttonRect.right > navRect.right - 12) sectionNav.scrollLeft += buttonRect.right - navRect.right + 12;
    }).observe(sectionNav, { subtree: true, attributes: true, attributeFilter: ['class'] });
  }
  function turn(element, index) {
    element.classList.add('collage-turn');
    element.style.setProperty('--hover-turn', (index % 2 ? -8 : 8) + 'deg');
  }
  // Keep paper scraps and their labels on a single rotating surface.
  document.querySelectorAll('.site-footer').forEach(function (footer) {
    Array.from(footer.children).forEach(function (paper) {
      if (!paper.querySelector('img.paper')) return;
      var label = paper.nextElementSibling;
      if (!label || !label.querySelector('.contact-link')) return;
      var group = document.createElement('div');
      group.className = 'contact-paper-group';
      var contactLabel = label.textContent.trim().toLowerCase();
      group.dataset.contact = contactLabel;
      var left = parseFloat(paper.style.getPropertyValue('--l'));
      var top = parseFloat(paper.style.getPropertyValue('--t'));
      group.style.cssText = 'position:absolute;left:' + left + 'px;top:' + top + 'px;width:' + paper.style.getPropertyValue('--w') + ';height:' + paper.style.getPropertyValue('--h');
      footer.insertBefore(group, paper);
      [paper, label].forEach(function (piece) {
        piece.style.setProperty('--l', (parseFloat(piece.style.getPropertyValue('--l')) - left) + 'px');
        piece.style.setProperty('--t', (parseFloat(piece.style.getPropertyValue('--t')) - top) + 'px');
        group.appendChild(piece);
      });
    });
    // Placeful’s original tape also needs its wording attached to it.
    var wording = footer.querySelector(':scope > .footer-tape-text');
    if (wording) {
      var tape = wording.previousElementSibling;
      if (tape && tape.querySelector('img[src$="blue_tape.png"]')) {
        var group = document.createElement('div');
        group.className = 'contact-paper-group';
        group.style.cssText = 'position:absolute;left:0;top:0;width:480px;height:300px;transform-origin:240px 235px';
        footer.insertBefore(group, tape); group.append(tape, wording);
      }
    }
    footer.querySelectorAll(':scope > .sk, :scope > .contact-paper-group, :scope > .finergy-contact-tape').forEach(turn);
  });

  document.querySelectorAll('.cs-footer-band .site-footer > .sk').forEach(function (piece) {
    var image = piece.querySelector('img');
    if (image) piece.dataset.mobileGem = image.getAttribute('src').split('/').pop().replace(/\.[^.]+$/, '');
  });
  var caseContact = document.querySelector('.cs-footer-band');
  if (caseContact) {
    function sizeCaseContact() {
      if (window.innerWidth < 768) {
        caseContact.style.height = 328 * window.innerWidth / 402 + 'px';
        caseContact.querySelector('.cs-footer-anchor').style.width = window.innerWidth + 'px';
        return;
      }
      var scale = Math.min(.65, Math.max(0, (window.innerWidth - 32) / 1440));
      caseContact.style.setProperty('--case-contact-scale', scale);
      caseContact.style.height = 523 * scale + 'px';
      caseContact.querySelector('.cs-footer-anchor').style.width = 1440 * scale + 'px';
    }
    sizeCaseContact(); window.addEventListener('resize', sizeCaseContact);
  }
  // Touch press feedback reuses the desktop art rather than maintaining a second layout.
  if (document.body.classList.contains('home-page') || document.body.classList.contains('about-page')) {
    var pressedArtwork = null;
    function releaseArtwork() {
      if (pressedArtwork) pressedArtwork.classList.remove('is-touch-pressed');
      pressedArtwork = null;
    }
    document.addEventListener('pointerdown', function (event) {
      if (event.pointerType !== 'touch') return;
      releaseArtwork();
      pressedArtwork = event.target.closest('.about-name-peel, .home-work-peel, .home-tag-group, [data-hero-stage="decoration"], .project-hover, .collage-turn');
      if (pressedArtwork) pressedArtwork.classList.add('is-touch-pressed');
    });
    window.addEventListener('pointerup', releaseArtwork);
    window.addEventListener('pointercancel', releaseArtwork);
    window.addEventListener('blur', releaseArtwork);
  }
  var about = document.body.classList.contains('about-page');
  var elements = Array.from(document.querySelectorAll('.site-footer > *'));
  if (document.body.classList.contains('home-page')) {
    document.querySelectorAll('.home-hero-art > *, .home-work-marker > *, .home-collage > *').forEach(function (element) {
      if (element.matches('a')) elements.push.apply(elements, Array.from(element.children));
      else elements.push(element);
    });
  }
  document.querySelectorAll('.coming-soon-main > *').forEach(function (element) { elements.push(element); });
  if (about) elements.push.apply(elements, Array.from(document.querySelectorAll('.about-page .page > .sk, .about-page .page > .photo-frame, .about-page .page > .blurb, .about-page .page > .blurb-accent, .about-page .page > .label-plain, .about-page .page > .label-italic, .about-page .page > .exp-outer, .about-page .page > .detail-reveal')));
  if (about) document.querySelectorAll('.about-hero-collage > *, .about-hero-intro > *').forEach(function (element) { elements.push(element); });
  if (document.body.classList.contains('cs-body')) {
    // Reveal individual content pieces, rather than whole long sections. Keeping
    // parent and child out of the same entrance avoids doubled scaling/fading.
    var casePieces = Array.from(document.querySelectorAll('main h1, main h2, main h3, main h4, main p, main ul, main ol, main dl, main figure, main table, main button, main img, main video, main svg, main hr'));
    casePieces = casePieces.filter(function (piece) { return !piece.closest('.intro-phones, .finergy-phones, .site-footer'); });
    var phones = document.querySelector('.intro-phones');
    if (phones) casePieces.push(phones);
    var finergyPhones = document.querySelector('.finergy-phones');
    if (finergyPhones) casePieces.push(finergyPhones);
    var casePieceSet = new Set(casePieces);
    casePieces.forEach(function (piece) {
      var parent = piece.parentElement;
      while (parent && parent.tagName !== 'MAIN') {
        if (casePieceSet.has(parent)) return;
        parent = parent.parentElement;
      }
      elements.push(piece);
    });
  }
  elements = Array.from(new Set(elements));
  function sizeFooter() {
    if (document.body.classList.contains('portfolio-shell')) return;
    if (window.innerWidth < 768) {
      var mobileScale = window.innerWidth / 402;
      var mobileBand = document.querySelector('.home-contact-band');
      mobileBand.style.height = 328 * mobileScale + 'px';
      mobileBand.querySelector('.home-contact-anchor').style.width = window.innerWidth + 'px';
      return;
    }
    var scale = Math.min(.65, Math.max(0, (window.innerWidth - 32) / 1440));
    var band = document.querySelector('.home-contact-band');
    document.documentElement.style.setProperty('--about-contact-scale', scale);
    band.style.height = 523 * scale + 'px';
    band.querySelector('.home-contact-anchor').style.width = 1440 * scale + 'px';
  }
  if (about) { sizeFooter(); window.addEventListener('resize', sizeFooter); }

  var observer = !reduced.matches && 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      // Keep observing so both upward and downward returns replay the entrance.
      entry.target.classList.toggle('is-revealed', entry.isIntersecting);

    });
  }, { threshold: 0, rootMargin: '0px' }) : null;
  var caseEntranceReady = Promise.resolve();
  if (document.body.classList.contains('cs-body')) {
    var heroImages = Array.from(document.querySelectorAll('.intro-hero img, .finergy-hero img'));
    caseEntranceReady = Promise.all(heroImages.map(function (image) {
      return image.decode ? image.decode().catch(function () {}) : Promise.resolve();
    }));
  }
  elements.forEach(function (element, index) {
    var image = element.querySelector('img');
    var garden = about && element.parentElement.matches('.page') && image && /metro_24|piano\.png/.test(image.getAttribute('src'));
    var aboutArt = about && element.parentElement.matches('.page') && !element.matches('.blurb, .blurb-accent');
    if (aboutArt && !garden) turn(element, index);
    if (garden) {
      element.classList.add('garden-fade');
      element.addEventListener('pointermove', function (event) {
        if (reduced.matches || event.pointerType === 'touch') return;
        var rect = element.getBoundingClientRect();
        element.style.setProperty('--garden-x', ((event.clientX - rect.left) / rect.width * 100) + '%');
        element.style.setProperty('--garden-y', ((event.clientY - rect.top) / rect.height * 100) + '%');
        element.style.setProperty('--garden-fade-alpha', '.08');
      });
      element.addEventListener('pointerleave', function () { element.style.setProperty('--garden-fade-alpha', '1'); });
    }
    if (element.hasAttribute('data-album-cover')) element.style.setProperty('--hover-turn', (index % 2 ? -1.5 : 1.5) + 'deg');
    if (element.hasAttribute('data-fashion-photo')) element.style.setProperty('--hover-turn', (index % 2 ? -3 : 3) + 'deg');
    if (element.matches('.exp-outer')) element.style.setProperty('--hover-turn', '2deg');
    if (!observer) return;
    element.classList.add('scroll-reveal');
    if (garden) element.classList.add('reveal-fade');
    if (element.matches('.blurb-accent')) element.style.setProperty('--reveal-delay', '180ms');
    if (element.matches('.exp-outer')) element.classList.add('experience-assembly');
    // Scatter small pieces within each region, while keeping the text first.
    if (element.matches('.sk, .about-detail-piece') && !garden) element.style.setProperty('--reveal-delay', (index % 4 * 100) + 'ms');
    if (document.body.classList.contains('cs-body')) {
      // Paint the starting pose before observing, including the first viewport.
      caseEntranceReady.then(function () {
        requestAnimationFrame(function () { requestAnimationFrame(function () { observer.observe(element); }); });
      });
    } else observer.observe(element);
  });
  document.querySelectorAll('.about-hero-collage > .sk').forEach(turn);
  var descriptionCard = document.querySelector('.about-page .about-hero-note');
  if (descriptionCard) {
    descriptionCard.classList.add('collage-turn');
    descriptionCard.style.setProperty('--hover-turn', '2deg');
  }
  var greeting = document.querySelector('.about-page .about-name-label');
  if (greeting) {
    greeting.classList.add('collage-turn');
    greeting.style.setProperty('--hover-turn', '-2deg');
  }
  document.querySelectorAll('.about-page img[src="Assets/cd.png"]').forEach(function (image) {
    var cd = image.closest('.sk');
    // Spin the image independently of its scroll entrance and collage position.
    cd.style.setProperty('--hover-turn', '0deg');
    var spin = image.animate([{ rotate: '0deg' }, { rotate: '360deg' }], {
      duration: 2200, iterations: Infinity, easing: 'linear'
    });
    spin.pause();
    var touchSpinning = false;
    cd.addEventListener('pointerenter', function (event) { if (event.pointerType !== 'touch' && !reduced.matches) spin.play(); });
    cd.addEventListener('pointerleave', function () { if (!touchSpinning) spin.pause(); });
    cd.addEventListener('click', function (event) {
      if (event.pointerType !== 'touch' || reduced.matches) return;
      touchSpinning = !touchSpinning;
      if (touchSpinning) spin.play(); else spin.pause();
    });
    reduced.addEventListener('change', function () { if (reduced.matches) spin.pause(); });
  });
  reduced.addEventListener('change', function () {
    if (reduced.matches && observer) {
      observer.disconnect(); elements.forEach(function (element) { element.classList.add('is-revealed'); });
    } else if (observer) { elements.forEach(function (element) { observer.observe(element); }); }
  });
})();


(function () {
  function initializeMusic() {
  var music = document.getElementById('collage-music');
  if (!music) return;
  music.addEventListener('toggle', function () {
    var player = music.querySelector('iframe');
    if (music.open && !player.hasAttribute('src')) player.src = player.dataset.src;
  });
  music.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && music.open) {
      event.stopPropagation();
      music.open = false;
      music.querySelector('summary').focus();
    }
  });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initializeMusic, { once: true });
  else initializeMusic();
})();
