/* Eco Mebel yuklovchi: rol (egasi / usta), pastki menyu va ombor bo'limlari. */
(function () {
  var OWNER = "xtD3NXgcHcbKR" + "Wx9WTclzNXMn4S2";
  window.ECO_OWNER_UID = OWNER;

  var staff = null;
  try { staff = localStorage.getItem("eco-staff-uid"); } catch (e) {}
  if (staff === OWNER) { staff = null; }

  window.ECO_ME = staff || OWNER;
  window.ECO_IS_OWNER = !staff;

  var NAV_STYLE = String.raw`<style>
  body { padding-bottom: 96px; }

  #boshSahifaMenyusi button[data-bolim="yangi"],
  #boshSahifaMenyusi button[data-bolim="royxat"],
  #boshSahifaMenyusi button[data-bolim="xarajatlar"],
  #boshSahifaMenyusi button[data-bolim="qarzdorlar"],
  #boshSahifaMenyusi button[data-bolim="ombor"],
  #boshSahifaMenyusi button[data-bolim="ustalar"] {
    display: none !important;
  }

  #tezkorZakazBtn {
    bottom: calc(84px + env(safe-area-inset-bottom, 0px)) !important;
  }

  #ecoBottomNav {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 900;
    display: flex;
    background: #ffffff;
    border-top: 1px solid #dce5ef;
    box-shadow: 0 -4px 14px rgba(15, 23, 42, 0.08);
    padding-bottom: env(safe-area-inset-bottom, 0px);
  }

  #ecoBottomNav button {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    min-height: 60px;
    margin: 0 !important;
    padding: 8px 2px 6px !important;
    border: 0 !important;
    border-radius: 0 !important;
    background: transparent !important;
    color: #6b7a89 !important;
    font: inherit;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
  }

  #ecoBottomNav button .eco-ico { font-size: 22px; line-height: 1; }

  #ecoBottomNav button.aktiv {
    color: #164e63 !important;
    background: #e6f4f8 !important;
  }
</style>`;
  var NAV_SCRIPT = String.raw`document.addEventListener("DOMContentLoaded", function () {
  var root = document.getElementById("asosiySahifa");
  if (!root || document.getElementById("ecoBottomNav")) { return; }

  var items = [
    ["bosh", "\uD83C\uDFE0", "Bosh"],
    ["royxat", "\uD83D\uDCCB", "Zakaz"],
    ["xarajatlar", "\uD83D\uDCB8", "Xarajat"],
    ["ustalar", "\uD83D\uDC77", "Usta"],
    ["ombor", "\uD83D\uDCE6", "Ombor"],
    ["qarzdorlar", "\uD83D\uDCD2", "Qarz"]
  ];

  var sections = {
    royxat: "zakazlarBolimi",
    xarajatlar: "xarajatlarBolimi",
    ustalar: "ustalarBolimi",
    ombor: "omborBolimi",
    qarzdorlar: "qarzdorlarBolimi"
  };

  var bar = document.createElement("nav");
  bar.id = "ecoBottomNav";
  bar.setAttribute("aria-label", "Pastki menyu");

  items.forEach(function (it) {
    var b = document.createElement("button");
    b.type = "button";
    b.setAttribute("data-go", it[0]);

    var ico = document.createElement("span");
    ico.className = "eco-ico";
    ico.textContent = it[1];

    var txt = document.createElement("span");
    txt.textContent = it[2];

    b.appendChild(ico);
    b.appendChild(txt);

    b.addEventListener("click", function () {
      var go = it[0];
      var target = null;

      if (go === "bosh") {
        target = document.querySelector(".boshgaQaytish");
      } else {
        target = document.querySelector(
          '#boshSahifaMenyusi button[data-bolim="' + go + '"]'
        );
      }

      if (target) { target.click(); }
      window.scrollTo(0, 0);
    });

    bar.appendChild(b);
  });

  root.appendChild(bar);

  function mark() {
    var current = "";
    var stat = document.getElementById("boshStatistika");

    if (stat && !stat.hidden) { current = "bosh"; }

    Object.keys(sections).forEach(function (key) {
      var el = document.getElementById(sections[key]);
      if (el && !el.hidden) { current = key; }
    });

    Array.prototype.forEach.call(
      bar.querySelectorAll("button"),
      function (b) {
        b.classList.toggle("aktiv", b.getAttribute("data-go") === current);
      }
    );
  }

  setInterval(mark, 300);
  mark();
});`;
  var NEW_BUTTONS = String.raw`<div style="display:flex;gap:10px;flex-wrap:wrap;margin:12px 0;">
    <button type="button" id="omborMaterialQoshishBtn">+ Material</button>
    <button type="button" id="omborZakazgaBtn">Zakazga ishlatish</button>
  </div>

  <div id="omborBolimTugmalari"></div>`;

  function tag(a, b) { return "<" + a + b + ">"; }
  function etag(a, b) { return "</" + a + b + ">"; }

  /* Oddiy matn almashtirish: topilmasa null qaytaradi */
  function once(h, find, put) {
    var i = h.indexOf(find);
    if (i < 0) { return null; }
    return h.slice(0, i) + put + h.slice(i + find.length);
  }

  function onceRe(h, re, put) {
    var m = re.exec(h);
    if (!m) { return null; }
    return h.slice(0, m.index) + put + h.slice(m.index + m[0].length);
  }

  /* Ombor bo'limlari: bitta almashtirish topilmasa, hech biri qo'llanmaydi */
  function omborPatch(h, omborCode) {
    var r = h;

    r = onceRe(
      r,
      /<button\s+type="button"\s+id="omborMaterialQoshishBtn"\s*>\s*\+ Yangi material qo\u2018shish\s*<\/button>/,
      NEW_BUTTONS
    );
    if (r === null) { return null; }

    r = onceRe(
      r,
      /document\s*\.getElementById\("omborMaterialQoshishBtn"\)\s*\.addEventListener\(\s*"click",\s*\(\) => \{[\s\S]*?\.focus\(\);\s*\}\s*\);/,
      'document.getElementById("omborMaterialQoshishBtn").addEventListener("click", () => omborMaterialDialogOch());'
    );
    if (r === null) { return null; }

    r = once(
      r,
      'joy.style.overflowX = "auto";',
      'joy.style.overflowX = "auto";\n\n    omborBolimTugmalariniChiz();'
    );
    if (r === null) { return null; }

    r = onceRe(
      r,
      /for \(const material of materiallar\) \{(\s*)const qator = tana\.insertRow\(\);/,
      'for (const material of omborKorinadiganlar()) {\n      const qator = tana.insertRow();'
    );
    if (r === null) { return null; }

    r = onceRe(
      r,
      /joy\.appendChild\(jadval\);(\s*)\} \/\* omborJadvaliniChiz tugadi \*\//,
      'omborBolimUstuniniQosh(jadval, omborKorinadiganlar());\n\n    joy.appendChild(jadval);\n\n  } /* omborJadvaliniChiz tugadi */'
    );
    if (r === null) { return null; }

    var marker = "/* 34-QISM TUGADI. DAVOMI PASTIGA QO\u2018YILADI. */";
    r = once(r, marker, marker + "\n" + omborCode);
    if (r === null) { return null; }

    return r;
  }

  function transform(html, staffUid, omborCode) {
    var h = html;
    var notes = [];

    /* Usta rejimi: admin UID'ini ustaning UID'iga almashtirish */
    if (staffUid) {
      h = h.split(OWNER).join(staffUid);

      var cols = onceRe(
        h,
        /cols\.map\(\s*\(c\)\s*=>\s*getDocs\(\s*collection\(db,\s*c\)\s*\)\s*\)/,
        'cols.map((c) => ["ustaStavkalari","ustaDavomat","ustaTolovlari"].includes(c) ? Promise.resolve({ docs: [] }) : getDocs(collection(db, c)))'
      );
      if (cols !== null) { h = cols; }
    }

    /* Ombor bo'limlari */
    if (omborCode) {
      var p = omborPatch(h, omborCode);
      if (p !== null) { h = p; } else { notes.push("ombor"); }
    }

    /* Pastki menyu va (usta uchun) davomatni yashirish */
    var extra = NAV_STYLE;

    if (staffUid) {
      extra += tag("style", "") +
        "#payrollPanel,#ecoMonthlyAllV1,[data-bolim='payroll']{display:none !important;}" +
        etag("style", "");
    }

    extra += tag("script", "") + "\n" + NAV_SCRIPT + "\n" + etag("script", "") + "\n";

    var meta = '<meta charset="UTF-8">';
    var withNav = once(h, meta, extra + meta);
    if (withNav !== null) { h = withNav; } else { notes.push("nav"); }

    /* Sahifaga belgi qo'yish: qayta yozishni takrorlamaslik uchun */
    var mark = ' data-eco-loaded="1"' + (staffUid ? ' data-eco-staff="1"' : "");
    var tagOpen = "<ht" + "ml";
    var withMark = once(h, tagOpen, tagOpen + mark);
    if (withMark !== null) { h = withMark; }

    if (notes.length) { try { console.warn("Eco yuklovchi: qo'llanmadi:", notes.join(", ")); } catch (e) {} }

    return h;
  }

  window.ecoTransform = transform;

  var root = document.documentElement;
  if (root.hasAttribute("data-eco-loaded")) { return; }

  try {
    var x = new XMLHttpRequest();
    x.open("GET", location.href, false);
    x.send();
    if (x.status !== 200) { return; }

    var omborCode = "";

    try {
      var y = new XMLHttpRequest();
      y.open("GET", new URL("eco-ombor.js", location.href).href, false);
      y.send();
      if (y.status === 200) { omborCode = y.responseText; }
    } catch (e2) {}

    var out = transform(x.responseText, staff, omborCode);

    document.open();
    document.write(out);
    document.close();
  } catch (e) {
    try { console.warn("Eco yuklovchi ishlamadi", e); } catch (e3) {}
  }
})();
