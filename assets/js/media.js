// Play muted looping clips only while they are on screen; respect reduced-motion settings.
(function () {
  var videos = document.querySelectorAll("video[data-autoplay]");
  if (!videos.length) return;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  videos.forEach(function (v) {
    v.muted = true; v.loop = true; v.playsInline = true;
    if (reduce) { v.controls = true; }
  });
  if (reduce || !("IntersectionObserver" in window)) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) { if (v.preload === "none") v.preload = "auto"; v.play().catch(function () {}); }
      else { v.pause(); }
    });
  }, { threshold: 0.35 });
  videos.forEach(function (v) { io.observe(v); });
})();


// The server run: steps under the footage jump to that part, and follow it as it plays.
(function () {
  document.querySelectorAll(".reel").forEach(function (r) {
    var v = r.querySelector("video"), now = r.querySelector(".now");
    var b = [].slice.call(r.querySelectorAll(".steps button")), cur = -1;
    function show(i) {
      if (i === cur) return; cur = i;
      b.forEach(function (x, k) { x.setAttribute("aria-current", k === i); });
      now.innerHTML = "";
      [["b", b[i].dataset.name], ["", " " + b[i].dataset.what + " "], ["span", b[i].dataset.speed + " speed"]].forEach(function (p) {
        var n = p[0] ? document.createElement(p[0]) : document.createTextNode(p[1]);
        if (p[0]) n.textContent = p[1]; now.appendChild(n);
      });
    }
    function at() {
      var i = 0; b.forEach(function (x, k) { if (v.currentTime >= +x.dataset.t - 0.03) i = k; }); show(i);
      b.forEach(function (x, k) {
        var a = +x.dataset.t, z = b[k + 1] ? +b[k + 1].dataset.t : v.duration;
        x.style.setProperty("--p", k === i ? Math.min(100, 100 * (v.currentTime - a) / (z - a)) + "%" : "0%");
      });
    }
    b.forEach(function (x, k) {
      x.addEventListener("click", function () {
        v.preload = "auto"; show(k);
        var go = function () { v.currentTime = +x.dataset.t + 0.02; v.play().catch(function () {}); };
        if (v.readyState > 0) go(); else { v.addEventListener("loadedmetadata", go, { once: true }); v.load(); }
      });
    });
    v.addEventListener("timeupdate", at); v.addEventListener("seeked", at); show(1);
  });
})();

// Dark by default; the switch in the menu remembers the visitor's choice.
(function () {
  var b = document.getElementById("theme"), r = document.documentElement;
  if (!b) return;
  function label() { b.title = "Switch to " + (r.dataset.theme === "light" ? "dark" : "light") + " mode"; b.setAttribute("aria-label", b.title); }
  b.addEventListener("click", function () {
    r.dataset.theme = r.dataset.theme === "light" ? "dark" : "light";
    try { localStorage.setItem("theme", r.dataset.theme); } catch (e) {}
    label();
  });
  label();
})();

// Glide for clicks within a page, but open directly at the right place when arriving from another page.
window.addEventListener("load", function () { setTimeout(function () { document.documentElement.classList.add("ready"); }, 400); });

// Home page: the "More projects" cue goes away once you scroll and comes back at the top.
// Clicking Projects while already at the top moves down to the server text instead of doing nothing.
(function () {
  var cue = document.getElementById("cue");
  if (!cue) return;
  function set() { cue.classList.toggle("gone", window.scrollY > 90); }
  window.addEventListener("scroll", set, { passive: true }); set();
  var p = document.querySelector('.site-nav a[href="#top"]');
  if (p) p.addEventListener("click", function (e) {
    if (window.scrollY > 40) return;
    e.preventDefault(); document.getElementById("server").scrollIntoView();
  });
})();

// The menu bar: thin once the page is scrolled; on phones hidden while scrolling down, back when scrolling up.
(function () {
  var b = document.body, last = window.scrollY;
  function set() {
    var y = window.scrollY;
    b.classList.toggle("stuck", y > 40);
    if (y < 120) b.classList.remove("away");
    else if (Math.abs(y - last) > 6) b.classList.toggle("away", y > last);
    last = y;
  }
  window.addEventListener("scroll", set, { passive: true }); set();
})();
