/* Maham Arooj site effects. Every word is already in the HTML; this file only adds motion.
   Motion effects do not run for visitors who prefer reduced motion; menus and forms always work. */
(function () {
  window.__fx = 1;
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* Google Analytics: visits only, no advertising. Loads after a yes in the UK and Europe,
     and stays off everywhere if the visitor said no (privacy page) or the browser asks for privacy. */
  var GA = "G-JCCR205HXE", LIVE = "mahamarooj811-boop.github.io", CHOICE = "maham-analytics", gaOn = false;
  function choice(v) {
    try { if (v) localStorage.setItem(CHOICE, v); return localStorage.getItem(CHOICE) || ""; } catch (e) { return v || ""; }
  }
  function mustAsk() {
    var z = "";
    try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
    return !z || /^(Europe|Arctic)\/|^Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe|Faeroe)|^Asia\/(Nicosia|Famagusta)/.test(z);
  }
  function gtag() { window.dataLayer.push(arguments); }
  function track(name, data) { if (gaOn) gtag("event", name, data || {}); }
  function startCounting() {
    window["ga-disable-" + GA] = false;
    if (gaOn || location.hostname !== LIVE) return;
    gaOn = true;
    window.dataLayer = window.dataLayer || [];
    gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "granted" });
    gtag("js", new Date());
    gtag("config", GA, { allow_google_signals: false, allow_ad_personalization_signals: false });
    var s = document.createElement("script");
    s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA;
    document.head.appendChild(s);
  }
  function stopCounting() {
    gaOn = false;
    window["ga-disable-" + GA] = true;
    ["_ga", "_ga_" + GA.slice(2)].forEach(function (n) { document.cookie = n + "=; Max-Age=0; path=/"; document.cookie = n + "=; Max-Age=0; path=/; domain=" + location.hostname; });
  }
  var gpc = navigator.globalPrivacyControl === true;
  function allowed() { return choice() === "yes" || (choice() !== "no" && !gpc && !mustAsk()); }
  if (allowed()) startCounting();
  else if (!choice() && !gpc && location.pathname !== "/privacy/") {
    var ask = document.createElement("div");
    ask.className = "consent"; ask.setAttribute("role", "region"); ask.setAttribute("aria-label", "Visit counting");
    ask.innerHTML = '<p>May I count your visit with Google Analytics? It shows me which pages are useful. No advertising. <a href="/privacy/">Details</a></p><div class="consent-btns"><button class="btn btn-outline btn-sm" type="button" data-consent="yes">Yes, that is fine</button><button class="btn btn-outline btn-sm" type="button" data-consent="no">No, thanks</button></div>';
    document.body.appendChild(ask);
  }
  function showChoice() {
    var el = document.querySelector("[data-consent-state]");
    if (el) el.textContent = allowed() ? "your visits are counted." : "your visits are not counted.";
  }
  showChoice();
  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("[data-consent]") : null;
    if (!b) return;
    var v = b.getAttribute("data-consent");
    choice(v);
    if (v === "yes") startCounting(); else stopCounting();
    if (ask) ask.remove();
    showChoice();
  });

  /* Lead forms: build one tidy message and send it on WhatsApp or Instagram */
  var WA = "https://wa.me/923017435675";
  function openLink(url) {
    var a = document.createElement("a");
    a.href = url; a.target = "_blank"; a.rel = "noopener";
    document.body.appendChild(a); a.click(); a.remove();
  }
  function val(form, name) { var f = form.elements[name]; return f ? f.value.trim() : ""; }
  function buildMessage(form) {
    var need = form.getAttribute("data-need") || "business", lines;
    var add = function (label, name) { if (val(form, name)) lines.push(label + ": " + val(form, name)); };
    if (need === "job") {
      lines = ["JOB REQUEST", "Hi Maham, I would like to work with you.", ""];
      add("Name", "job-name"); add("Specialization", "job-skill"); add("Experience", "job-years"); add("Portfolio", "job-link"); add("More", "job-more");
      lines.push("CV: I will attach it in this chat.");
    } else if (need === "offer") {
      lines = ["AFFILIATE OR PARTNER OFFER", "Hi Maham, I have an offer for you.", ""];
      add("Name", "offer-name"); add("Company or website", "offer-link");
      lines.push("", "Offer:", val(form, "offer-text"));
    } else {
      lines = ["PROJECT INQUIRY", "Hi Maham, I would like help for my business.", ""];
      add("Name", "name"); add("Email", "email"); add("WhatsApp", "whatsapp"); add("Website", "website"); add("Service", "service");
      if (val(form, "service") === "Other") add("What I need", "other");
      lines.push("", "Message:", val(form, "message"));
    }
    lines.push("", "(Sent from your website)");
    return lines.join("\n");
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    try {
      var t = document.createElement("textarea");
      t.value = text; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0";
      document.body.appendChild(t); t.select();
      var ok = document.execCommand("copy"); t.remove(); return ok;
    } catch (e) { return false; }
  }
  function setStatus(form, text) { var s = form.querySelector(".form-status"); if (s) s.textContent = text; }
  function isSpam(form) { return val(form, "company") !== ""; }

  document.querySelectorAll(".lead-form").forEach(function (form) {
    var select = form.elements.service, other = form.elements.other;
    var otherWrap = other ? other.closest(".other-field") : null;
    function syncOther() {
      var on = select && select.value === "Other";
      if (otherWrap) otherWrap.classList.toggle("show", on);
      if (other) other.required = on;
    }
    if (select) select.addEventListener("change", syncOther);
    syncOther();

    /* First question: show only the fields that fit the answer */
    var cards = form.querySelectorAll("button[data-need]"), panes = form.querySelectorAll(".pane");
    cards.forEach(function (card) {
      card.addEventListener("click", function () {
        var need = card.getAttribute("data-need");
        form.setAttribute("data-need", need);
        cards.forEach(function (c) { c.setAttribute("aria-pressed", c === card ? "true" : "false"); });
        panes.forEach(function (p) { var on = p.getAttribute("data-pane") === need; p.hidden = !on; p.disabled = !on; });
        setStatus(form, "");
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      if (isSpam(form)) { setStatus(form, "Thank you! Your message is ready."); return; }
      openLink(WA + "?text=" + encodeURIComponent(buildMessage(form)));
      /* Only the kind of request is counted, never what the visitor typed */
      track("generate_lead", { method: "whatsapp", request: form.getAttribute("data-need") || "business", service: val(form, "service") });
      setStatus(form, form.getAttribute("data-need") === "job"
        ? "Thank you! Your message is ready in WhatsApp. Press Send there, then attach your CV in the same chat."
        : "Thank you! Your message is ready in WhatsApp. Press Send there and I will reply soon.");
    });

    /* Instagram has no way to receive a typed message: copy it first, show the steps, then open the chat */
    var ig = form.querySelector("[data-ig]"), next = form.querySelector(".ig-next");
    if (ig && next) {
      var box = next.querySelector(".ig-text"), one = next.querySelector(".ig-one"), again = next.querySelector(".ig-again");
      var copyNow = function () {
        var msg = buildMessage(form);
        return copyText(msg).then(function (ok) {
          one.textContent = ok ? "Your message is copied." : "Select and copy your message from the box below.";
          box.value = msg; box.hidden = ok;
          return ok;
        });
      };
      ig.addEventListener("click", function () {
        if (!form.reportValidity()) return;
        if (isSpam(form)) { setStatus(form, "Thank you! Your message is ready."); return; }
        setStatus(form, "");
        track("generate_lead", { method: "instagram", request: form.getAttribute("data-need") || "business", service: val(form, "service") });
        copyNow().then(function () { next.hidden = false; next.focus({ preventScroll: true }); next.scrollIntoView({ block: "nearest" }); });
      });
      again.addEventListener("click", function () { copyNow().then(function (ok) { if (ok) { again.textContent = "Copied"; setTimeout(function () { again.textContent = "Copy again"; }, 1600); } }); });
      form.addEventListener("input", function (e) { if (e.target !== box) next.hidden = true; });
    }
  });

  /* Every WhatsApp button opens the form first. Without JavaScript the link goes straight to WhatsApp. */
  var lead = document.querySelector(".lead-form");
  if (lead && typeof HTMLDialogElement === "function" && HTMLDialogElement.prototype.showModal) {
    var home = document.createComment("form"), pop = document.createElement("dialog"), shut = document.createElement("button");
    pop.className = "lead-box"; pop.setAttribute("aria-label", "Tell me what you need");
    shut.type = "button"; shut.className = "lead-close"; shut.setAttribute("aria-label", "Close"); shut.textContent = "\u00d7";
    pop.appendChild(shut); document.body.appendChild(pop);
    lead.parentNode.insertBefore(home, lead);
    /* The one form on the page moves into the popup and goes back when it closes */
    pop.addEventListener("close", function () { home.parentNode.insertBefore(lead, home); root.classList.remove("pop-open"); });
    shut.addEventListener("click", function () { pop.close(); });
    pop.addEventListener("click", function (e) { if (e.target === pop) pop.close(); });
    lead.querySelectorAll("a.ask-card").forEach(function (a) { a.addEventListener("click", function () { if (pop.open) pop.close(); }); });
    document.querySelectorAll('a[href^="https://wa.me/"]').forEach(function (a) {
      /* The WhatsApp address is taken off the button, so nothing can open it before the form is sent */
      a.setAttribute("href", "#lead"); a.removeAttribute("target"); a.removeAttribute("rel"); a.setAttribute("aria-haspopup", "dialog");
      a.addEventListener("click", function (e) {
        e.preventDefault();
        if (pop.open) return;
        pop.appendChild(lead); pop.showModal(); pop.scrollTop = 0; root.classList.add("pop-open");
      });
    });
  }

  /* Dropdown menus: hover or focus opens them (CSS), JS keeps aria-expanded true,
     closes on Escape and lets a tap open a menu on touch screens. Links work without JS. */
  var navItems = document.querySelectorAll(".nav-desktop .nav-item");
  function closeAll(except) {
    navItems.forEach(function (it) {
      if (it === except) return;
      it.classList.remove("open");
      var t = it.querySelector(".nav-top"); if (t) t.setAttribute("aria-expanded", "false");
    });
  }
  navItems.forEach(function (item) {
    var top = item.querySelector(".nav-top");
    if (!top) return;
    var set = function (v) { top.setAttribute("aria-expanded", v ? "true" : "false"); };
    item.addEventListener("mouseenter", function () { item.classList.remove("esc"); set(true); });
    item.addEventListener("mouseleave", function () { item.classList.remove("open", "esc"); set(false); });
    item.addEventListener("focusin", function () { closeAll(item); set(!item.classList.contains("esc")); });
    item.addEventListener("focusout", function (e) {
      if (!item.contains(e.relatedTarget)) { item.classList.remove("open", "esc"); set(false); }
    });
    item.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { item.classList.add("esc"); item.classList.remove("open"); set(false); top.focus(); }
      if (e.key === "ArrowDown" && e.target === top) {
        e.preventDefault(); item.classList.remove("esc"); set(true);
        var first = item.querySelector(".nav-menu a"); if (first) first.focus();
      }
    });
    /* First tap on a touch screen opens the menu, a second tap follows the link */
    top.addEventListener("pointerup", function (e) { top._touch = e.pointerType === "touch"; });
    top.addEventListener("click", function (e) {
      if (top._touch && !item.classList.contains("open")) {
        e.preventDefault(); closeAll(item); item.classList.add("open"); item.classList.remove("esc"); set(true);
      }
      top._touch = false;
    });
  });
  document.addEventListener("click", function (e) {
    if (!e.target.closest || !e.target.closest(".nav-item")) closeAll(null);
  });
  /* Mobile menu: close it after a link is chosen, and with Escape */
  var mnav = document.querySelector(".nav-mobile");
  if (mnav) {
    mnav.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { mnav.open = false; }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && mnav.open) { mnav.open = false; mnav.querySelector("summary").focus(); } });
  }

  /* Floating WhatsApp button steps aside while form buttons are on screen */
  var fab = document.querySelector(".wa-float");
  if (fab && "IntersectionObserver" in window) {
    var visible = new Set();
    var fio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) visible.add(en.target); else visible.delete(en.target); });
      fab.classList.toggle("away", visible.size > 0);
    });
    document.querySelectorAll(".form-actions, .form-status, .site-footer .social-icons").forEach(function (el) { fio.observe(el); });
  }

  /* Effect 1, blur text reveal: the page heading appears word by word.
     The words are already in the HTML; this only wraps them in spans for the animation. */
  if (!reduce && "IntersectionObserver" in window) {
    document.querySelectorAll("main h1").forEach(function (h) {
      var n = 0;
      Array.prototype.slice.call(h.childNodes).forEach(function (node) {
        if (node.nodeType === 3) {
          var frag = document.createDocumentFragment();
          node.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var w = document.createElement("span");
            w.className = "w"; w.style.setProperty("--i", n++); w.textContent = part;
            frag.appendChild(w);
          });
          h.replaceChild(frag, node);
        } else if (node.nodeType === 1) {
          node.classList.add("w"); node.style.setProperty("--i", n++);
        }
      });
      h.classList.add("split", "reveal");
    });
  }

  /* Effect 2, count-up: real result numbers count up once when they scroll into view.
     The final number is always in the HTML, so search engines and screen readers see it. */
  function countUp(el) {
    var final = el.textContent, arrow = final.indexOf("\u2192");
    var re = /\d[\d,]*(?:\.\d+)?/g, m, tokens = [];
    while ((m = re.exec(final))) tokens.push({ s: m.index, t: m[0] });
    if (!tokens.length) return;
    var target = tokens[tokens.length - 1];
    var to = parseFloat(target.t.replace(/,/g, ""));
    var from = arrow > -1 && tokens.length > 1 ? parseFloat(tokens[0].t.replace(/,/g, "")) : 0;
    var dec = (target.t.split(".")[1] || "").length, comma = target.t.indexOf(",") > -1;
    var fmt = function (v) {
      var x = v.toFixed(dec);
      if (comma) { var parts = x.split("."); parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ","); x = parts.join("."); }
      return final.slice(0, target.s) + x + final.slice(target.s + target.t.length);
    };
    var t0 = null, dur = 1400;
    var step = function (now) {
      if (t0 === null) t0 = now;
      var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      if (k < 1) { top.textContent = fmt(from + (to - from) * e); requestAnimationFrame(step); }
      else { el.textContent = final; el.style.color = ""; el.style.position = ""; }
    };
    /* The final text stays in place, invisible, and the counting number is drawn on top.
       So nothing around it can move while it counts. */
    var top = document.createElement("span"), colour = getComputedStyle(el).color;
    top.setAttribute("aria-hidden", "true");
    top.style.cssText = "position:absolute;left:0;top:0;margin:0;font:inherit;white-space:nowrap;display:block;color:" + colour;
    el.style.position = "relative"; el.style.color = "transparent"; el.appendChild(top);
    top.textContent = fmt(from);
    requestAnimationFrame(step);
  }
  var nums = Array.prototype.filter.call(document.querySelectorAll(".proof-stats b, .stat strong"), function (el) {
    return /^[\u00a3+]?\d|\u2192/.test(el.textContent.trim());
  });
  if (!reduce && nums.length && "IntersectionObserver" in window && window.requestAnimationFrame) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { cio.unobserve(en.target); countUp(en.target); } });
    }, { threshold: 0.6 });
    nums.forEach(function (el) { cio.observe(el); });
  }

  /* Effect 4, scroll reveal with a small stagger inside each grid.
     On ONE section only (the home Results cards) the cards slide in from the left and right. */
  if (!reduce) {
    var small = window.matchMedia && window.matchMedia("(max-width: 719px)").matches;
    document.querySelectorAll("main > #results .proof-card").forEach(function (c, i) {
      c.classList.add("slide-in");
      c.style.setProperty("--sx", (i % 2 ? 1 : -1) * (small ? 24 : 80) + "px");
    });
  }
  var items = document.querySelectorAll(".reveal");
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
  } else {
    document.querySelectorAll(".grid-3, .steps").forEach(function (g) {
      Array.prototype.forEach.call(g.children, function (c, i) { c.style.setProperty("--d", (i % 3) * 0.09 + "s"); });
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* Real-data screenshots: zoom on click. Without JavaScript the link simply opens the image. */
  var zoomLinks = document.querySelectorAll("[data-zoom]");
  if (zoomLinks.length && typeof HTMLDialogElement === "function") {
    var box = document.createElement("dialog");
    box.className = "zoom-box";
    box.innerHTML = '<button class="zoom-close" type="button" aria-label="Close">\u00d7</button><img alt=""><p class="zoom-cap"></p>';
    document.body.appendChild(box);
    var boxImg = box.querySelector("img"), boxCap = box.querySelector(".zoom-cap");
    zoomLinks.forEach(function (link) {
      link.addEventListener("click", function (e) {
        if (typeof box.showModal !== "function") return;
        e.preventDefault();
        var small = link.querySelector("img");
        boxImg.src = link.getAttribute("href");
        boxImg.alt = small ? small.alt : "";
        boxCap.textContent = link.getAttribute("data-caption") || "";
        box.showModal();
      });
    });
    box.addEventListener("click", function (e) {
      if (e.target === box || e.target.classList.contains("zoom-close") || e.target === boxImg) box.close();
    });
  }

  /* Checklist page: PDF download with a new-tab fallback, and a saved progress count */
  document.querySelectorAll("[data-pdf]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      /* Browsers without download support (or pages inside a frame) open the PDF in a new tab instead */
      var inFrame = false;
      try { inFrame = window.self !== window.top; } catch (err) { inFrame = true; }
      if (!("download" in a) || inFrame) {
        e.preventDefault();
        var w = window.open(a.href, "_blank", "noopener");
        if (!w) { window.location.href = a.href; }
      }
    });
  });
  var progress = document.querySelector("[data-progress]");
  if (progress) {
    var boxes = document.querySelectorAll(".checks input[type=checkbox]");
    var KEY = "maham-checklist:" + location.pathname.replace(/index\.html$/, "");
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (err) { saved = {}; }
    boxes.forEach(function (x) { if (saved[x.id]) x.checked = true; });
    var update = function () {
      var done = 0, state = {};
      boxes.forEach(function (x) { if (x.checked) { done++; state[x.id] = 1; } });
      progress.textContent = done + " of " + boxes.length + " checks done";
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (err) {}
    };
    boxes.forEach(function (x) { x.addEventListener("change", update); });
    update();
  }

  if (reduce) return;

  /* Effect 3, warm spotlight: a soft glow and border light follow the pointer on cards */
  if (finePointer) {
    document.querySelectorAll(".card:not(.tilt):not(.cta), .link-btn, .faq details, .toc details").forEach(function (el) {
      el.classList.add("spot");
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty("--gx", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%");
        el.style.setProperty("--gy", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%");
      });
    });
    document.querySelectorAll(".tilt").forEach(function (el) { el.classList.add("spot"); });

  }

  /* 3D tilt cards that follow the mouse */
  if (finePointer) {
    document.querySelectorAll("[data-tilt]").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty("--ty", ((x - 0.5) * 12).toFixed(2) + "deg");
        card.style.setProperty("--tx", ((0.5 - y) * 10).toFixed(2) + "deg");
        card.style.setProperty("--gx", (x * 100).toFixed(1) + "%");
        card.style.setProperty("--gy", (y * 100).toFixed(1) + "%");
      });
      card.addEventListener("pointerleave", function () {
        card.style.setProperty("--tx", "0deg");
        card.style.setProperty("--ty", "0deg");
      });
    });

    /* Hero depth: the photo scene turns gently toward the mouse */
    var hero = document.querySelector(".hero"), scene = document.getElementById("scene");
    if (hero && scene) {
      hero.addEventListener("pointermove", function (e) {
        var r = hero.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        scene.style.setProperty("--ry", (x * 20).toFixed(2) + "deg");
        scene.style.setProperty("--rx", (-y * 12).toFixed(2) + "deg");
        scene.style.setProperty("--lx", (50 + x * 60).toFixed(1) + "%");
        scene.style.setProperty("--ly", (40 + y * 50).toFixed(1) + "%");
        scene.style.setProperty("--fx", (-x * 30).toFixed(1) + "px");
      });
      hero.addEventListener("pointerleave", function () {
        scene.style.setProperty("--ry", "0deg");
        scene.style.setProperty("--rx", "0deg");
        scene.style.setProperty("--fx", "0px");
      });
    }
  }

  /* Typing effect in the hero search bar (first question is already in the HTML) */
  var typed = document.getElementById("typed");
  if (typed) {
    var qs = [
      "why is my website not showing on Google?",
      "how do I get more customers from Google Maps?",
      "how can I get more sales on my Etsy shop?",
      "what keywords should my business rank for?",
      "how do I write eBay titles that get found?"
    ];
    var q = 0, i = qs[0].length, del = true;
    var tick = function () {
      var t = qs[q];
      if (del) {
        typed.textContent = t.slice(0, --i);
        if (i <= 0) { del = false; q = (q + 1) % qs.length; }
        setTimeout(tick, 26);
      } else {
        t = qs[q];
        typed.textContent = t.slice(0, ++i);
        if (i >= t.length) { del = true; setTimeout(tick, 2600); return; }
        setTimeout(tick, 52);
      }
    };
    setTimeout(tick, 3200);
  }
})();
