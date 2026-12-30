// Lightweight Ads & Conversion Tracking Bridge (Google Ads, Meta Pixel, TikTok Pixel)
(() => {
  // Preencha seus IDs reais quando criar as campanhas:
  const PIXELS = {
    googleAdsId: "",  // Ex: "AW-123456789" ou "G-XXXXXXXXXX"
    metaPixelId: "",  // Ex: "123456789012345"
    tiktokPixelId: "" // Ex: "CXXXXXXXXXXXXXXXXX"
  };

  function injectScript(src) {
    const s = document.createElement("script");
    s.async = true;
    s.src = src;
    document.head.appendChild(s);
  }

  // Google Ads / GA4
  if (PIXELS.googleAdsId) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", PIXELS.googleAdsId);
    injectScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(PIXELS.googleAdsId)}`);
  }

  // Meta Pixel
  if (PIXELS.metaPixelId) {
    !(function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = true;
      n.version = "2.0";
      n.queue = [];
      t = b.createElement(e);
      t.async = true;
      t.src = v;
      s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", PIXELS.metaPixelId);
    window.fbq("track", "PageView");
  }

  // TikTok Pixel
  if (PIXELS.tiktokPixelId) {
    !(function (w, d, t) {
      w.TiktokAnalyticsObject = t;
      const ttq = (w[t] = w[t] || []);
      ttq.methods = ["page", "track", "identify", "instances", "debug", "on", "off", "once", "ready", "alias", "group", "enableCookie", "disableCookie"];
      ttq.setAndDefer = function (t, e) { t[e] = function () { t.push([e].concat(Array.prototype.slice.call(arguments, 0))); }; };
      for (let i = 0; i < ttq.methods.length; i++) ttq.setAndDefer(ttq, ttq.methods[i]);
      ttq.load = function (e) {
        const s = d.createElement("script");
        s.async = true;
        s.src = `https://analytics.tiktok.com/i18n/pixel/events.js?sdkid=${e}&lib=ttq`;
        d.head.appendChild(s);
      };
      ttq.load(PIXELS.tiktokPixelId);
      ttq.page();
    })(window, document, "ttq");
  }

  function track(eventName, params = {}) {
    try {
      if (typeof window.gtag === "function") {
        window.gtag("event", eventName, params);
      }
      if (typeof window.fbq === "function") {
        const fbMap = {
          begin_checkout: "InitiateCheckout",
          purchase: "Purchase",
          level_start: "ViewContent"
        };
        window.fbq("track", fbMap[eventName] || eventName, {
          value: params.value,
          currency: params.currency || "BRL",
          content_name: params.item_name
        });
      }
      if (window.ttq && typeof window.ttq.track === "function") {
        const ttMap = {
          begin_checkout: "InitiateCheckout",
          purchase: "CompletePayment",
          level_start: "ViewContent"
        };
        window.ttq.track(ttMap[eventName] || eventName, {
          value: params.value,
          currency: params.currency || "BRL",
          content_name: params.item_name
        });
      }
    } catch (_) {}
  }

  window.VoidAnalytics = { PIXELS, track };
})();
