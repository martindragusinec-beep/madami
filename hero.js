/* Úvod podle banneru: ?v=ovoce | podniky | detail | zima | vecery | punc
   Nadpis a fotka na stránce tak přesně navážou na reklamu, ze které člověk přišel. */
(function () {
  var V = {
    ovoce:   { a: "Skutečné ovoce.", b: "Výjimečná chuť.", s: "", alt: "Mandarinková limonáda MADAMI ve sklenici, kolem čerstvé mandarinky a led" },
    podniky: { a: "Výjimečné podniky.", b: "Výjimečné chutě.", s: "Prémiové ovocné nápoje pro gastronomii, která si zakládá na kvalitě.", alt: "Limonáda MADAMI malina a limetka v broušené sklenici" },
    detail:  { a: "Na každém detailu záleží.", b: "I na tom, co servírujete do sklenice.", s: "Pozvedněte svůj nápojový lístek ovocnými limonádami, čaji a punči MADAMI.", alt: "Limonáda MADAMI lesní směs s malinami a ostružinami", long: 1 },
    zima:    { a: "Zimní chutě,", b: "na které se nezapomíná.", s: "Prémiové ovocné čaje a punče pro váš nápojový lístek.", alt: "Horký šťavnatý čaj MADAMI lesní směs ve skleněném hrnku", tab: "caj" },
    vecery:  { a: "Zimní večery.", b: "Chuť, která zahřeje.", s: "Prémiové ovocné punče pro podniky, které si zakládají na kvalitě.", alt: "Střízlivý třešňový punč MADAMI ve skleněném hrnku", tab: "pun" },
    punc:    { a: "Poctivý punč.", b: "Ze skutečného ovoce.", s: "Ovocné punče MADAMI pro zimní nápojový lístek.", alt: "Střízlivý hruškový punč MADAMI ve skleněném šálku", tab: "pun" }
  };
  var key = new URLSearchParams(location.search).get("v");
  if (!Object.prototype.hasOwnProperty.call(V, key)) key = "ovoce";
  var v = V[key], $ = function (id) { return document.getElementById(id); };
  window.MADAMI_VARIANT = { key: key, tab: v.tab || "lim" };
  document.documentElement.dataset.hero = key;
  if (v.long) document.documentElement.classList.add("hero-long");
  if (key === "ovoce") return;
  var nb = function (t) { return t.replace(/(^|\s)([aikosuvz]|na|do|za|po)\s/gi, "$1$2\u00a0"); };
  $("h1a").textContent = nb(v.a);
  $("h1b").textContent = nb(v.b);
  $("heroSub").textContent = nb(v.s + " Přijedeme k vám a necháme vás ochutnat.");
  var img = $("heroImg");
  img.alt = v.alt;
  $("heroMob").srcset = "assets/hero/" + key + "-mobil.webp";
  img.src = "assets/hero/" + key + "-siroka.webp";
})();
