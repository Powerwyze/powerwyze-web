(() => {
  'use strict';
  // Use Jotform's supported embed handler for responsive height and submission transitions.
  // If its script is blocked, the iframe stays scrollable and the direct link stays available.
  if (typeof window.jotformEmbedHandler !== 'function') return;
  document.querySelectorAll('iframe[id^="JotFormIFrame-"]').forEach((frame) => {
    window.jotformEmbedHandler("iframe[id='" + frame.id + "']", 'https://form.jotform.com/');
  });
})();
