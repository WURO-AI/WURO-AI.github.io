/* WURO organization site. Plain script, no dependencies. */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* nav background once the page has moved */
  var nav = doc.querySelector(".nav");
  function stuck() { nav.classList.toggle("is-stuck", window.scrollY > 8); }
  window.addEventListener("scroll", stuck, { passive: true }); stuck();

  /* reveal once, with a short stagger inside each group */
  var rs = [].slice.call(doc.querySelectorAll("[data-r]"));
  rs.forEach(function (el) {
    var sibs = [].filter.call(el.parentNode.children, function (c) { return c.hasAttribute("data-r"); });
    el.style.setProperty("--i", Math.min(sibs.indexOf(el), 4));
  });
  if (still || !("IntersectionObserver" in window)) rs.forEach(function (el) { el.classList.add("is-in"); });
  else {
    var ro = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); ro.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    rs.forEach(function (el) { ro.observe(el); });
  }

  /* numbers count up once */
  var nums = [].slice.call(doc.querySelectorAll("[data-n]"));
  function put(el, v) {
    var dec = +el.getAttribute("data-dec") || 0, node = el.firstChild;
    node.nodeValue = (el.getAttribute("data-pre") || "") + v.toFixed(dec) + (el.getAttribute("data-suf") || "");
  }
  if (!still && "IntersectionObserver" in window) {
    var no = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        no.unobserve(e.target);
        var el = e.target, to = +el.getAttribute("data-n"), t0 = performance.now(), over = false;
        /* a tab in the background stops drawing frames; the timer still lands on the true number */
        setTimeout(function () { over = true; put(el, to); }, 1300);
        (function step(now) {
          if (over) return;
          var p = Math.min(1, (now - t0) / 1100), k = 1 - Math.pow(1 - p, 4);
          put(el, to * k);
          if (p < 1) requestAnimationFrame(step); else put(el, to);
        })(t0);
      });
    }, { threshold: 0.6 });
    nums.forEach(function (el) { no.observe(el); });
  }

  /* project footage plays while it is on screen */
  var vids = [].slice.call(doc.querySelectorAll(".prow-media video[data-src]"));
  if (!still && "IntersectionObserver" in window) {
    var vo = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) {
          if (!v.src) { v.src = v.getAttribute("data-src"); v.addEventListener("playing", function () { v.classList.add("is-on"); }, { once: true }); }
          var p = v.play(); if (p && p.catch) p.catch(function () {});
        } else if (v.src) v.pause();
      });
    }, { threshold: 0.25 });
    vids.forEach(function (v) { vo.observe(v); });
  }

  /* the bar shows its small logo only after the large name has left the screen */
  var mark = doc.querySelector(".wordmark");
  if (mark && nav && "IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { nav.classList.toggle("at-top", es[0].isIntersecting); }, { rootMargin: "-64px 0px 0px 0px" }).observe(mark);
  }
})();

/* ── Video in WeChat and other in-app browsers ─────────────────
   WeChat's browser refuses muted autoplay until its JS bridge is ready, and on Android it
   opens videos in its own full-screen player unless told otherwise. So: mark every video as
   inline, and once the bridge is ready (or on the reader's first touch) start the videos that
   are already loaded and on screen. Elsewhere this does nothing new. */
(function () {
  "use strict";
  var vids = function () { return [].slice.call(document.querySelectorAll("video")); };
  vids().forEach(function (v) {
    v.muted = true;
    v.setAttribute("playsinline", ""); v.setAttribute("webkit-playsinline", "");
    v.setAttribute("x5-playsinline", ""); v.setAttribute("x5-video-player-type", "h5-page");
  });
  function onScreen(el) {
    var r = el.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && r.width > 0;
  }
  function kick() {
    vids().forEach(function (v) {
      if ((v.src || v.currentSrc) && v.paused && onScreen(v) && !v.hasAttribute("controls")) {
        v.addEventListener("playing", function () { v.classList.add("is-on"); }, { once: true });
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      }
    });
  }
  var wx = /MicroMessenger/i.test(navigator.userAgent);
  if (wx) {
    var ready = function () {
      if (window.WeixinJSBridge && window.WeixinJSBridge.invoke) window.WeixinJSBridge.invoke("getNetworkType", {}, kick); else kick();
    };
    if (window.WeixinJSBridge) ready(); else document.addEventListener("WeixinJSBridgeReady", ready, false);
    var t = 0;
    window.addEventListener("scroll", function () { clearTimeout(t); t = setTimeout(kick, 120); }, { passive: true });
    setInterval(kick, 1500);   // clips that slide into view on their own (the task strip) are started too
  }
  // any browser that blocked autoplay: the first touch or click starts what is on screen
  var once = function () { kick(); document.removeEventListener("touchstart", once); document.removeEventListener("click", once); };
  document.addEventListener("touchstart", once, { passive: true });
  document.addEventListener("click", once);
})();
