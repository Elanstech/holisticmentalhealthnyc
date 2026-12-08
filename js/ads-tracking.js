// Google Ads conversion events for holisticmentalhealthny.com
// Needs the Google tag (AW-17896700019) that is already loaded in <head>.
// 1) "Site call click"   - a tap/click on the new-intake line (234) 421-1372 or the main office (631) 265-9850 (never 911 / 988)
// 2) "Website lead form" - the Elfsight contact form shows its "sent" message
// 3) "Website call"      - a real call to the Google forwarding number shown to ad visitors (intake line only)
// No personal data is sent: only the event name and the Google conversion label.
(function () {
  var CALL_LABEL = 'AW-17896700019/eidHCKT3pLIdEPPw59VC';
  var FORM_LABEL = 'AW-17896700019/slZLCMivpLIdEPPw59VC';

  function report(label) {
    if (typeof window.gtag !== 'function') return;
    try { window.gtag('event', 'conversion', { send_to: label }); } catch (e) {}
  }

  // 1) Phone taps - once per page view (tapping twice is still one call)
  var callSent = false;
  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href^="tel:"]') : null;
    if (!a || callSent || !(a.hasAttribute('data-ad-call') || /2344211372|6312659850/.test(a.getAttribute('href') || ''))) return;
    callSent = true;
    report(CALL_LABEL);
  }, true);


  // 3) "Website call" (added Dec 8 2026) - REAL calls from the site, not just taps.
  //    For a visitor who came from a Google ad, Google hands back a forwarding number. We show it in place of the
  //    office number (page text and tel: links), so Google can count the call and its length. Everyone else keeps
  //    seeing the normal number, and if Google returns nothing the page is left untouched. No personal data is sent.
  (function () {
    var WEBCALL_LABEL = 'AW-17896700019/JVooCIyxnsgdEPPw59VC';
    var OWN = '2344211372';      // the 10 digits of the line this page shows
    var SHOWN = '(' + OWN.slice(0, 3) + ') ' + OWN.slice(3, 6) + '-' + OWN.slice(6);
    if (typeof window.gtag !== 'function') return;
    var fwd = null;
    var RE = new RegExp('(\\()?' + OWN.slice(0, 3) + '\\)?[\\s.\\-]?' + OWN.slice(3, 6) + '[\\s.\\-]?' + OWN.slice(6), 'g');
    function fmt(t, paren) {
      return paren ? '(' + t.slice(0, 3) + ') ' + t.slice(3, 6) + '-' + t.slice(6) : t.slice(0, 3) + '-' + t.slice(3, 6) + '-' + t.slice(6);
    }
    function swap() {
      if (!fwd || !document.body) return;
      var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n, hits = [];
      while ((n = w.nextNode())) {
        RE.lastIndex = 0;
        if (n.parentNode && !/^(SCRIPT|STYLE|NOSCRIPT)$/.test(n.parentNode.nodeName) && RE.test(n.nodeValue)) hits.push(n);
      }
      hits.forEach(function (t) {
        RE.lastIndex = 0;
        t.nodeValue = t.nodeValue.replace(RE, function (m, p) { return fmt(fwd, !!p); });
      });
      var links = document.querySelectorAll('a[href^="tel:"]');
      for (var i = 0; i < links.length; i++) {
        if ((links[i].getAttribute('href') || '').replace(/\D/g, '').slice(-10) === OWN) {
          links[i].setAttribute('href', 'tel:+1' + fwd);
          links[i].setAttribute('data-ad-call', '1');
        }
      }
    }
    try {
      window.gtag('config', WEBCALL_LABEL, {
        phone_conversion_number: SHOWN,
        phone_conversion_callback: function (formatted, mobile) {
          var d = String(mobile || formatted || '').replace(/\D/g, '').slice(-10);
          if (d.length !== 10 || d === OWN) return;
          fwd = d;
          swap(); setTimeout(swap, 1500); setTimeout(swap, 4000);   // again for parts of the page that render late
        }
      });
    } catch (e) {}
  })();

  // 2) Elfsight form - the widget swaps the form for a thank-you message after sending.
  //    Watch the widget box and fire once when that message appears after the form was shown.
  var box = document.querySelector('[class*="elfsight-app-"]');
  if (!box || !window.MutationObserver) return;
  var SUCCESS = /thank you|thanks for|has been sent|successfully|we'll be in touch|we will be in touch|message sent|received your/i;
  var formSent = false, sawForm = false, prevMatch = false;
  var obs = new MutationObserver(function () {
    if (formSent) return;
    if (box.querySelector('input, textarea')) sawForm = true;
    var nowMatch = SUCCESS.test(box.innerText || '');
    if (sawForm && nowMatch && !prevMatch) {
      formSent = true;
      report(FORM_LABEL);
      obs.disconnect();
    }
    prevMatch = nowMatch;
  });
  obs.observe(box, { childList: true, subtree: true, characterData: true });
})();
