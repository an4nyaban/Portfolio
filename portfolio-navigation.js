/* Keep the Spotify iframe alive while the three personal pages change. */
(function () {
  'use strict';
  var pages = new Set(['/', '/index', '/index.html', '/about', '/about.html', '/collage', '/collage.html']);
  var embedded = window.frameElement && window.frameElement.hasAttribute('data-portfolio-page');
  var contentFrame = null;
  var music = null;

  function personalPage(url) {
    return url.origin === location.origin && pages.has(url.pathname.replace(/\/$/, '') || '/');
  }

  if (embedded) {
    // The outer document owns the only Spotify player.
    document.documentElement.classList.add('portfolio-content-frame');
    parent.document.title = document.title;
    window.frameElement.title = document.title;
    document.addEventListener('DOMContentLoaded', function () {
      var duplicate = document.getElementById('collage-music');
      if (duplicate) duplicate.remove();
    }, { once: true });
    window.addEventListener('hashchange', function () {
      parent.history.replaceState({ portfolioPage: location.href }, '', location.href);
    });
  }

  function showPage(url, push) {
    if (!contentFrame) {
      music = document.getElementById('collage-music');
      if (!music) return;
      // Stop any old collage panning before detaching its artwork.
      window.dispatchEvent(new Event('blur'));
      var oldContent = Array.from(document.body.children).filter(function (node) { return node !== music; });
      contentFrame = document.createElement('iframe');
      contentFrame.setAttribute('data-portfolio-page', '');
      contentFrame.className = 'portfolio-content-host';
      contentFrame.title = 'Portfolio page';
      contentFrame.addEventListener('load', function () {
        try {
          var title = contentFrame.contentDocument.title;
          if (title) {
            document.title = title; contentFrame.title = title;
            contentFrame.contentWindow.focus();
          }
        } catch (error) { /* Native navigation still works if a destination is unavailable. */ }
      });
      history.replaceState({ portfolioPage: location.href }, '', location.href);
      document.body.appendChild(contentFrame);
      oldContent.forEach(function (node) { node.remove(); });
      document.body.className = 'portfolio-shell';
      document.documentElement.classList.add('portfolio-shell-root');
      window.scrollTo(0, 0);
      // Detached desktop canvases no longer need their old resize callbacks.
      window.addEventListener('resize', function (event) { event.stopImmediatePropagation(); }, true);
    }
    if (push) history.pushState({ portfolioPage: url.href }, '', url.href);
    // Replacing the inner document avoids adding a second Back-button entry.
    if (contentFrame.hasAttribute('src')) contentFrame.contentWindow.location.replace(url.href);
    else contentFrame.src = url.href;
  }

  window.portfolioNavigate = function (href) {
    var url = new URL(href, location.href);
    if (personalPage(url)) showPage(url, true);
    else location.assign(url.href);
  };

  document.addEventListener('click', function (event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    var link = event.target.closest('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    var url = new URL(link.href, location.href);
    if (url.origin !== location.origin) return;
    // Let in-page scrolling retain each page's existing smooth-scroll behavior.
    if (url.pathname === location.pathname && url.search === location.search && url.hash) return;
    if (embedded) {
      event.preventDefault();
      if (personalPage(url)) parent.portfolioNavigate(url.href);
      else parent.location.assign(url.href); // Project navigation ends the soundtrack.
    } else {
      var player = document.querySelector('#collage-music iframe[src]');
      if (personalPage(url) && (player || contentFrame)) {
        event.preventDefault();
        showPage(url, true);
      }
    }
  }, true);

  window.addEventListener('popstate', function () {
    if (!contentFrame) return;
    var url = new URL(location.href);
    if (personalPage(url)) showPage(url, false);
    else location.reload();
  });
})();
