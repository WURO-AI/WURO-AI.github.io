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
