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
