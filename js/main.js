(function () {
  "use strict";
  var CLINIC_EMAIL = "svldentalcliniccebu@gmail.com";

  /* Year */
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  /* Header shadow on scroll */
  var header = document.querySelector(".site-header");
  function onScroll() { header.classList.toggle("scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Mobile navigation */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  function closeNav() { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); }
  toggle.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) closeNav(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { closeNav(); toggle.focus(); } });

  /* Active nav link */
  var links = Array.prototype.slice.call(nav.querySelectorAll("a[href^='#']:not(.btn)"));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute("href")); });
  function setActive() {
    var pos = window.scrollY + 120, idx = 0;
    sections.forEach(function (s, i) { if (s && s.offsetTop <= pos) idx = i; });
    links.forEach(function (a, i) { a.classList.toggle("active", i === idx); });
  }
  window.addEventListener("scroll", setActive, { passive: true });
  setActive();

  /* Open / closed status (Asia/Manila, Mon–Sun 9:00–18:00) */
  try {
    var parts = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Manila", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date());
    var h = 0, m = 0;
    parts.forEach(function (p) { if (p.type === "hour") h = +p.value; if (p.type === "minute") m = +p.value; });
    var mins = h * 60 + m, open = mins >= 540 && mins < 1080;
    document.getElementById("open-status").textContent = open ? "Open now" : "Closed now";
    document.getElementById("open-dot").classList.toggle("open", open);
  } catch (err) { /* keep default text */ }

  /* Reveal on scroll */
  var revealEls = document.querySelectorAll(".about-head, .about-body, .services-intro, .service, .why-copy, .why-quote, .team-photo, .team-copy, .g-item, .contact-info, .book-form");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    revealEls.forEach(function (el) { el.classList.add("reveal"); io.observe(el); });
  }

  /* Gallery lightbox */
  var lb = document.getElementById("lightbox");
  var lbImg = lb.querySelector("img");
  var lbClose = lb.querySelector(".lb-close");
  var lastFocus = null;
  document.querySelectorAll(".g-item").forEach(function (btn) {
    btn.addEventListener("click", function () {
      lastFocus = btn;
      var img = btn.querySelector("img");
      lbImg.src = btn.getAttribute("data-full");
      lbImg.alt = img.alt;
      lb.hidden = false;
      document.body.style.overflow = "hidden";
      lbClose.focus();
    });
  });
  function closeLb() { lb.hidden = true; lbImg.src = ""; document.body.style.overflow = ""; if (lastFocus) lastFocus.focus(); }
  lbClose.addEventListener("click", closeLb);
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "Tab") { e.preventDefault(); lbClose.focus(); }
  });

  /* "Ask about…" links preselect the service */
  var form = document.getElementById("book");
  document.querySelectorAll("[data-service]").forEach(function (a) {
    a.addEventListener("click", function () {
      var val = a.getAttribute("data-service");
      Array.prototype.forEach.call(form.service.options, function (o) { if (o.text === val) form.service.value = o.value; });
    });
  });

  /* Appointment form */
  var statusEl = document.getElementById("form-status");
  var today = new Date();
  var iso = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  form.date.min = iso;

  function setErr(field, msg) {
    var el = document.getElementById("e-" + field);
    el.textContent = msg;
    form[field].classList.toggle("invalid", !!msg);
    form[field].setAttribute("aria-invalid", msg ? "true" : "false");
    if (msg) form[field].setAttribute("aria-describedby", "e-" + field); else form[field].removeAttribute("aria-describedby");
  }
  function validate() {
    var phone = form.phone.value.replace(/[\s\-()]/g, "");
    var checks = [
      ["name", form.name.value.trim().length < 2 ? "Please enter your full name." : ""],
      ["phone", !phone ? "Please enter your mobile number." : (!/^(\+?63|0)9\d{9}$/.test(phone) ? "Please enter a valid PH mobile number, e.g. 0917 123 4567." : "")],
      ["date", !form.date.value ? "Please choose a date." : (form.date.value < iso ? "Please choose today or a later date." : "")],
      ["time", !form.time.value ? "Please choose a preferred time." : ""]
    ];
    var first = null;
    checks.forEach(function (c) { setErr(c[0], c[1]); if (c[1] && !first) first = form[c[0]]; });
    return first;
  }
  ["name", "phone", "date", "time"].forEach(function (f) {
    form[f].addEventListener("change", function () { if (form[f].classList.contains("invalid")) validate(); });
  });
  function niceDate(v) {
    var d = new Date(v + "T00:00:00");
    return d.toLocaleDateString("en-PH", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    statusEl.className = "form-status";
    var bad = validate();
    if (bad) {
      statusEl.className = "form-status bad";
      statusEl.textContent = "Please check the highlighted fields.";
      bad.focus();
      return;
    }
    var lines = [
      "Name: " + form.name.value.trim(),
      "Mobile: " + form.phone.value.trim(),
      "Preferred date: " + niceDate(form.date.value),
      "Preferred time: " + form.time.value,
      "Service: " + form.service.value
    ];
    var msg = form.message.value.trim();
    if (msg) lines.push("", "Message:", msg);
    var href = "mailto:" + CLINIC_EMAIL + "?subject=" + encodeURIComponent("Appointment request: " + form.name.value.trim()) + "&body=" + encodeURIComponent(lines.join("\n"));
    window.location.href = href;
    statusEl.className = "form-status ok";
    statusEl.innerHTML = "Thank you! Your email app should open with your request ready to send. If it doesn't, call or text <a href=\"tel:+639672256380\">0967 225 6380</a> or message us on <a href=\"https://www.facebook.com/prestigesmiledentalco\" target=\"_blank\" rel=\"noopener\">Facebook</a>.";
  });
})();
