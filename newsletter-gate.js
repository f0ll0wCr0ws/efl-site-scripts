/* Newsletter teaser gate for emergentfutureslab.com.
   Runs only when the .nl-paywall block is visible (conditional visibility
   bound to the Gated CMS switch). Cuts the body at the first paragraph
   boundary at or past TEASER_WORDS and hides everything after it. Safe to
   run twice. Canonical source: projects-kb ops/newsletter-gating/. */
(function () {
  var TEASER_WORDS = 300;

  function gated() {
    var pw = document.querySelector('.nl-paywall');
    return pw && !pw.classList.contains('w-condition-invisible');
  }

  function run() {
    if (!gated()) return;

    var body = document.querySelector(
      '.newsletter-rich-text:not(.newsletter-rich-text-top-greeting)');
    if (!body || body.dataset.nlGateDone) return;
    body.dataset.nlGateDone = '1';

    var kids = body.children, count = 0, cut = -1;
    for (var i = 0; i < kids.length; i++) {
      var words = (kids[i].textContent || '').trim().split(/\s+/).filter(Boolean);
      count += words.length;
      if (count >= TEASER_WORDS) { cut = i; break; }
    }
    if (cut > -1) {
      for (var j = cut + 1; j < kids.length; j++) {
        kids[j].style.display = 'none';
        kids[j].setAttribute('aria-hidden', 'true');
      }
    }

    if (!document.getElementById('nl-paywall-jsonld')) {
      var ld = document.createElement('script');
      ld.type = 'application/ld+json';
      ld.id = 'nl-paywall-jsonld';
      ld.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Article',
        'headline': document.title,
        'isAccessibleForFree': false,
        'hasPart': {
          '@type': 'WebPageElement',
          'isAccessibleForFree': false,
          'cssSelector': '.newsletter-rich-text'
        }
      });
      document.head.appendChild(ld);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();
