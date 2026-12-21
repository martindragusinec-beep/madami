(function () {
  "use strict";
  var cfg = window.MADAMI_CONFIG || {}, variant = window.MADAMI_VARIANT || { key: "ovoce", tab: "lim" };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var track = function (event, data) { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event: event, lp_varianta: variant.key }, data || {})); };
  var store = { get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} } };

  /* Zdroj návštěvy: uloží se při příchodu a přidá ke každé poptávce */
  var KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "gbraid", "wbraid", "fbclid"];
  var qs = new URLSearchParams(location.search), source;
  try { source = JSON.parse(store.get("madami_zdroj")); } catch (e) {}
  if (!source || KEYS.some(function (k) { return qs.get(k); })) {
    source = { landing_page: location.href, referrer: document.referrer };
    KEYS.forEach(function (k) { source[k] = qs.get(k) || ""; });
    store.set("madami_zdroj", JSON.stringify(source));
  }

  /* Nápojový lístek */
  var DRINKS = {
    lim: ["t-lim", [["Mango a marakuja", "mango-marakuja"], ["Malina a limetka", "malina-limetka"], ["Dračí ovoce", "draci-ovoce"], ["Lesní směs", "lesni-smes"], ["Mandarinka", "mandarinka"], ["Mango a yuzu", "mango-yuzu"], ["Grep a bezinka", "grep-bezinka"], ["Aloe vera a angrešt", "aloe-angrest"], ["Zázvor", "zazvor"]]],
    caj: ["t-caj", [["Lesní směs", "caj-lesni-smes"], ["Medový zázvor", "caj-medovy-zazvor"], ["Jablko se skořicí", "caj-jablko-skorice"], ["Hruška se skořicí", "caj-hruska-skorice"], ["Medový šípek", "caj-medovy-sipek"], ["Brusinka", "caj-brusinka"], ["Exotická směs", "caj-exoticka-smes"], ["Tropické ovoce", "caj-tropicke-ovoce"], ["Aloe vera a kiwi", "caj-aloe-kiwi"]]],
    pun: ["t-pun", [["Střízlivá třešeň", "punc-strizliva-tresen", "bez alkoholu"], ["Střízlivá hruška", "punc-strizliva-hruska", "bez alkoholu"], ["Navátá hruška", "punc-navata-hruska", "s alkoholem"], ["Navátý zázvor", "punc-navaty-zazvor", "s alkoholem"]]]
  };
  var PREFIX = { lim: "Limonáda", caj: "Čaj", pun: "Punč" };
  var nb = function (t) { return t.replace(/ (a|se|s) /g, " $1\u00a0"); };
  var panels = $("#panels"), picked = [];
  Object.keys(DRINKS).forEach(function (k) {
    var ul = document.createElement("ul");
    ul.className = "drinks"; ul.id = "p-" + k;
    ul.setAttribute("role", "tabpanel"); ul.setAttribute("aria-labelledby", DRINKS[k][0]);
    ul.innerHTML = DRINKS[k][1].map(function (d) {
      return '<li><label data-img="' + d[1] + '"><input type="checkbox" value="' + PREFIX[k] + " " + d[0] + '"><span class="n">' + nb(d[0]) + (d[2] ? "<small>" + nb(d[2]) + "</small>" : "") + '</span><span class="m" aria-hidden="true"><svg viewBox="0 0 16 16"><path class="p" d="M8 2.5v11M2.5 8h11"/><path class="c" d="M2.5 8.5l3.7 3.7L13.5 4.5"/></svg></span></label></li>';
    }).join("");
    panels.appendChild(ul);
  });

  var A = $("#menuA"), B = $("#menuB"), current = "mango-marakuja", want = current;
  function show(name) {
    want = name;
    if (name === current) return;
    var next = A.classList.contains("is-on") ? B : A, prev = next === A ? B : A, url = "assets/menu/" + name + ".webp", pre = new Image();
    pre.onload = function () {
      if (want !== name) return;
      next.src = url; next.classList.add("is-on"); prev.classList.remove("is-on"); current = name;
    };
    pre.src = url;
  }
  panels.addEventListener("pointerover", function (e) { var l = e.target.closest("label"); if (l && e.pointerType === "mouse") show(l.dataset.img); });
  panels.addEventListener("focusin", function (e) { var l = e.target.closest("label"); if (l) show(l.dataset.img); });
  panels.addEventListener("change", function (e) {
    show(e.target.closest("label").dataset.img);
    syncPicks();
    track("degustace_prichut", { prichut: e.target.value, vybrano: e.target.checked });
  });

  var tabs = $$(".tabs [role=tab]");
  function openTab(t, focus) {
    tabs.forEach(function (x) {
      var on = x === t;
      x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1;
      $("#" + x.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) t.focus();
    show($("label", $("#" + t.getAttribute("aria-controls"))).dataset.img);
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { openTab(t); });
    t.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (d) { e.preventDefault(); openTab(tabs[(i + d + tabs.length) % tabs.length], true); }
    });
  });
  openTab($("#t-" + variant.tab));

  function syncPicks() {
    picked = $$("input:checked", panels).map(function (i) { return i.value; });
    renderPicks();
  }
  function renderPicks() {
    var n = picked.length, word = n === 1 ? "příchuť" : n < 5 ? "příchutě" : "příchutí";
    $("#pickInfo").textContent = n ? "Máte vybráno: " + n + " " + word + "." : "Nevíte? Výběr nechte na nás.";
    $("#pickCta").textContent = n ? (n === 1 ? "Ochutnat vybranou příchuť" : "Ochutnat vybrané příchutě") : "Domluvit degustaci";
    var p = $("#picks");
    p.hidden = !n;
    p.textContent = n ? "Chcete ochutnat: " + nb(picked.join(", ").toLowerCase()) + "." : "";
  }

  /* Video se načte, až když je na dohled */
  var video = $("#barVideo"), wrap = video.parentNode, toggle = $("#barToggle"), userPaused = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function sync() { wrap.classList.toggle("is-paused", video.paused); toggle.setAttribute("aria-label", video.paused ? "Přehrát video" : "Pozastavit video"); }
  function load() { if (!video.src) video.src = "assets/video/bar-" + (innerWidth <= 860 ? "720" : "1280") + ".mp4"; }
  video.addEventListener("play", sync); video.addEventListener("pause", sync); sync();
  toggle.addEventListener("click", function () { load(); if (video.paused) { userPaused = false; video.play(); } else { userPaused = true; video.pause(); } });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { if (!userPaused) { load(); var p = video.play(); if (p) p.catch(sync); } } else if (!video.paused) video.pause();
    }, { threshold: 0.25 }).observe(video);

    /* Lišta s výzvou se ukáže jen tehdy, když na obrazovce není jiné tlačítko ani formulář */
    var dock = $("#dock"), inView = new Set(), past = false;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) inView.add(e.target); else inView.delete(e.target); });
      past = scrollY > innerHeight * 0.6;
      dock.classList.toggle("is-on", past && !inView.size);
    });
    $$("[data-cta]").forEach(function (a) { if (!dock.contains(a)) io.observe(a); });
    io.observe($("#form")); io.observe($(".quick"));
  }

  /* Recenze: posun prstem i šipkami, počítadlo ukazuje, které karty jsou vidět */
  var rev = $("#revList"), cards = $$("li", rev), prev = $("#revPrev"), nextBtn = $("#revNext"), revAt = 0;
  function revSize() {
    var css = getComputedStyle(rev), step = cards[1].offsetLeft - cards[0].offsetLeft;
    var room = rev.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight) + parseFloat(css.columnGap);
    return { step: step, seen: Math.max(1, Math.floor(room / step + 0.02)) };
  }
  function revSync() {
    var s = revSize(), last = cards.length - s.seen, atEnd = rev.scrollLeft + rev.clientWidth >= rev.scrollWidth - 2;
    revAt = atEnd ? last : Math.min(last, Math.round(rev.scrollLeft / s.step));
    prev.disabled = revAt === 0; nextBtn.disabled = revAt === last;
    var text = (s.seen > 1 ? (revAt + 1) + " až " + (revAt + s.seen) : revAt + 1) + " z\u00a0" + cards.length;
    if ($("#revCount").textContent !== text) $("#revCount").textContent = text;
  }
  function revGo(d) {
    var s = revSize(), smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    rev.scrollTo({ left: s.step * Math.max(0, Math.min(cards.length - s.seen, revAt + d * s.seen)), behavior: smooth ? "smooth" : "auto" });
  }
  rev.addEventListener("scroll", revSync, { passive: true });
  addEventListener("resize", revSync);
  prev.addEventListener("click", function () { revGo(-1); });
  nextBtn.addEventListener("click", function () { revGo(1); });
  revSync();

  /* Poptávka */
  var form = $("#form"), pages = $$(".form__page", form), started = false;
  form.addEventListener("input", function () { if (!started) { started = true; track("degustace_start"); } });
  function setErr(name, msg) {
    $("#e-" + name).textContent = msg;
    var inputs = $$('[name="' + name + '"]', form);
    inputs.forEach(function (i) {
      if (msg) { i.setAttribute("aria-invalid", "true"); i.setAttribute("aria-errormessage", "e-" + name); } else { i.removeAttribute("aria-invalid"); i.removeAttribute("aria-errormessage"); }
    });
    return inputs[0];
  }
  function phone(v) {
    var d = v.replace(/[^\d+]/g, "").replace(/^00/, "+");
    if (/^\d{9}$/.test(d)) return "+420" + d;
    if (/^42[01]\d{9}$/.test(d)) return "+" + d;
    if (/^0\d{9}$/.test(d)) return "+421" + d.slice(1);
    return /^\+\d{9,15}$/.test(d) ? d : "";
  }
  var RULES = {
    typ_podniku: function (v) { return v ? "" : "Vyberte, kde budete nápoje servírovat."; },
    role: function (v) { return v ? "" : "Vyberte svou roli."; },
    podnik: function (v) { return v ? "" : "Napište název podniku."; },
    mesto: function (v) { return v ? "" : "Napište město, kam máme přijet."; },
    jmeno: function (v) { return v ? "" : "Napište své jméno."; },
    telefon: function (v) { return !v ? "Napište telefon, ať můžeme domluvit termín." : phone(v) ? "" : "Zkontrolujte telefon. Čekáme 9 číslic, předvolba je nepovinná."; },
    email: function (v) { return !v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Zkontrolujte e-mail, vypadá neúplně."; }
  };
  function value(name) { var v = new FormData(form).get(name); return (v || "").toString().trim(); }
  function check(names) {
    var first = null;
    names.forEach(function (n) { var m = RULES[n](value(n)), el = setErr(n, m); if (m && !first) first = el; });
    if (first) first.focus();
    return !first;
  }
  $$(".field input", form).forEach(function (i) {
    i.addEventListener("blur", function () { if (i.value.trim()) setErr(i.name, RULES[i.name](i.value.trim())); });
    i.addEventListener("input", function () { if (i.getAttribute("aria-invalid")) setErr(i.name, RULES[i.name](i.value.trim())); });
  });
  $$(".opts input", form).forEach(function (i) { i.addEventListener("change", function () { setErr(i.name, ""); }); });

  var page = 1, NAMES = { "Kavárna": "Název kavárny", "Restaurace": "Název restaurace", "Hotel nebo penzion": "Název hotelu nebo penzionu", "Bar": "Název baru" };
  function go(n, quiet) {
    page = n;
    form.dataset.page = n;
    pages.forEach(function (p) { p.hidden = p.dataset.page !== String(n); });
    $("#stepInfo").textContent = n === 3 ? "Poslední krok, už jen kontakt" : "Krok " + n + " ze 3" + (n === 1 ? ", zabere to minutu" : "");
    var typ = value("typ_podniku");
    $("#l-podnik").textContent = NAMES[typ] || "Název podniku";
    $("#f-podnik").placeholder = "např. " + ({ "Restaurace": "Restaurace", "Hotel nebo penzion": "Hotel", "Bar": "Bar", "Kavárna": "Kavárna" }[typ] || "Podnik") + " Na Rohu";
    if (quiet) return;
    var top = form.getBoundingClientRect().top;
    if (top < 0) scrollTo({ top: scrollY + top - 16, behavior: "auto" });
    $("legend, .form__title", pages[n - 1]).focus({ preventScroll: true });
  }
  go(1, true);
  function next(name) {
    if (!check([name])) return;
    var d = {}; d[name] = value(name);
    track("degustace_krok_" + (page + 1), d);
    go(page + 1);
  }
  $$("[data-next]", form).forEach(function (b) { b.addEventListener("click", function () { next(b.dataset.next); }); });
  $$(".back", form).forEach(function (b) { b.addEventListener("click", function () { go(page - 1); }); });
  /* Ťuknutí na možnost rovnou posune dál. Z klávesnice se pokračuje tlačítkem, aby šlo možnosti procházet šipkami. */
  var viaPointer = false;
  form.addEventListener("pointerdown", function (e) { viaPointer = !!e.target.closest(".opts"); });
  form.addEventListener("keydown", function () { viaPointer = false; });
  $$(".opts label", form).forEach(function (l) {
    l.addEventListener("click", function (e) {
      if (!viaPointer || e.target.tagName !== "INPUT") return;
      var name = e.target.name, at = page;
      setTimeout(function () { if (page === at) next(name); }, 260);
    });
  });

  /* První krok přímo v úvodu stránky */
  $$(".quick button").forEach(function (b) {
    b.addEventListener("click", function () {
      $$('[name="typ_podniku"]', form).forEach(function (r) { r.checked = r.value === b.dataset.typ; });
      if (!started) { started = true; track("degustace_start", { umisteni: "hero" }); }
      track("degustace_krok_2", { typ_podniku: b.dataset.typ });
      go(2, true);
      form.scrollIntoView({ block: innerWidth <= 860 ? "start" : "center" });
      $("legend", pages[1]).focus({ preventScroll: true });
    });
  });

  var fail = $("#fail"), send = $("#send");
  function failed(msg) {
    fail.hidden = false;
    fail.textContent = msg + " Zavolejte nám prosím na +420 775 210 985 nebo napište na madami@madami.eu. Vyplněné údaje tu zůstaly.";
    send.disabled = false; send.textContent = "Domluvit degustaci zdarma";
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (page < 3) { next(page === 1 ? "typ_podniku" : "role"); return; }
    if (send.disabled || !check(["podnik", "mesto", "jmeno", "telefon", "email"])) return;
    if (value("web")) return;
    fail.hidden = true;
    send.disabled = true; send.textContent = "Odesíláme…";
    var data = Object.assign({
      typ_podniku: value("typ_podniku"), role: value("role"), prichute: picked.join(", "),
      podnik: value("podnik"), mesto: value("mesto"), jmeno: value("jmeno"),
      telefon: phone(value("telefon")), email: value("email"),
      lp_varianta: variant.key, odeslano: new Date().toISOString()
    }, source);
    function done() {
      store.set("madami_lead", JSON.stringify({ typ_podniku: data.typ_podniku, role: data.role, lp_varianta: variant.key }));
      location.href = "dekujeme.html";
    }
    if (!cfg.endpoint) {
      // Náhled bez napojení funguje jen na vlastním počítači. Na ostrém webu poptávku nikdy nezahodíme potichu.
      if (/^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(location.hostname)) { console.info("Náhled: poptávka se neodesílá.", data); setTimeout(done, 400); }
      else failed("Poptávku se nepodařilo odeslat.");
      return;
    }
    var stop = new AbortController(), timer = setTimeout(function () { stop.abort(); }, 15000);
    fetch(cfg.endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data), signal: stop.signal })
      .then(function (r) { if (!r.ok) throw new Error(r.status); done(); })
      .catch(function () { failed("Poptávku se nepodařilo odeslat."); })
      .then(function () { clearTimeout(timer); });
  });

  /* Po návratu nebo obnovení stránky prohlížeč vrátí vyplněná pole. Srovnáme podle nich zbytek. */
  addEventListener("pageshow", function () {
    setTimeout(function () { syncPicks(); go(page, true); send.disabled = false; send.textContent = "Domluvit degustaci zdarma"; }, 0);
  });

  $$("[data-cta]").forEach(function (a) { a.addEventListener("click", function () { track("cta_klik", { umisteni: a.dataset.cta }); }); });
  $$("[data-track]").forEach(function (a) { a.addEventListener("click", function () { track("telefon_klik", { umisteni: a.dataset.track }); }); });
})();
