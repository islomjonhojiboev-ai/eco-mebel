/* ===== Ombor bo'limlari va "Zakazga ishlatish" oynasi ===== */

var omborBolimTanlangan = "HAMMASI";

function omborBolimlari() {
  return ["AGT", "KASTAMONU", "LDSP", "FURNITURA", "HDF"];
}

function omborBolimiBormi(mat) {
  return omborBolimlari().indexOf(mat.bolim) !== -1;
}

function omborKorinadiganlar() {
  var t = omborBolimTanlangan || "HAMMASI";

  if (t === "HAMMASI") { return materiallar; }

  if (t === "BOLIMSIZ") {
    return materiallar.filter(function (m) { return !omborBolimiBormi(m); });
  }

  return materiallar.filter(function (m) { return m.bolim === t; });
}

function ecoEl(tag, text, css, parent) {
  var e = document.createElement(tag);
  if (text != null) { e.textContent = text; }
  if (css) { e.style.cssText = css; }
  if (parent) { parent.appendChild(e); }
  return e;
}

var ECO_BTN_CSS =
  "padding:11px 16px;border:0;border-radius:10px;background:#087f9c;" +
  "color:#fff;font:inherit;font-weight:700;cursor:pointer;";

var ECO_BTN_GREY_CSS =
  "padding:11px 16px;border:0;border-radius:10px;background:#64748b;" +
  "color:#fff;font:inherit;font-weight:700;cursor:pointer;";

var ECO_INPUT_CSS =
  "width:100%;padding:11px;border:1px solid #cbd5e1;border-radius:8px;" +
  "font:inherit;box-sizing:border-box;margin-top:4px;";

/* Bo'limlar tugmalari (ombor ekrani tepasida) */

function omborBolimTugmalariniChiz() {
  var joy = document.getElementById("omborBolimTugmalari");
  if (!joy) { return; }

  joy.replaceChildren();
  joy.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;margin:12px 0;";

  var royxat = [["HAMMASI", "Barchasi", materiallar.length]];

  omborBolimlari().forEach(function (b) {
    royxat.push([
      b, b,
      materiallar.filter(function (m) { return m.bolim === b; }).length
    ]);
  });

  var yoq = materiallar.filter(function (m) { return !omborBolimiBormi(m); }).length;
  if (yoq) { royxat.push(["BOLIMSIZ", "Bo'limsiz", yoq]); }

  royxat.forEach(function (r) {
    var faol = (omborBolimTanlangan || "HAMMASI") === r[0];

    var b = ecoEl(
      "button",
      r[1] + " " + r[2],
      "padding:10px 14px;border-radius:10px;font:inherit;font-weight:700;cursor:pointer;" +
      (faol
        ? "border:1px solid #164e63;background:#164e63;color:#fff;"
        : "border:1px solid #cbd5e1;background:#fff;color:#164e63;"),
      joy
    );

    b.type = "button";

    b.onclick = function () {
      omborBolimTanlangan = r[0];
      omborJadvaliniChiz();
    };
  });

  if (materiallar.length && omborKorinadiganlar().length === 0) {
    var p = ecoEl("p", "Bu bo'limda material yo'q. \"+ Material\" tugmasi bilan qo'shing.", "width:100%;color:#64748b;margin:4px 0;", joy);
    p.setAttribute("role", "status");
  }
}

/* Jadvalga "Bo'lim" ustunini qo'shish */

function omborBolimUstuniniQosh(jadval, royxat) {
  var bosh = jadval.tHead && jadval.tHead.rows[0];

  if (bosh) {
    var th = document.createElement("th");
    th.textContent = "Bo'lim";
    bosh.appendChild(th);
  }

  var qatorlar = jadval.tBodies[0] ? jadval.tBodies[0].rows : [];

  for (var i = 0; i < qatorlar.length && i < royxat.length; i++) {
    (function (qator, mat) {
      var td = qator.insertCell();
      var sel = document.createElement("select");
      sel.style.cssText = "padding:8px;font:inherit;";

      sel.add(new Option("—", ""));
      omborBolimlari().forEach(function (b) { sel.add(new Option(b, b)); });

      var eski = omborBolimiBormi(mat) ? mat.bolim : "";
      sel.value = eski;

      sel.onchange = async function () {
        var holat = document.getElementById("omborHolati");

        if (!sel.value) { sel.value = eski; return; }

        try {
          await updateDoc(doc(db, "materiallar", mat.id), {
            bolim: sel.value,
            yangilanganVaqt: serverTimestamp()
          });
        } catch (error) {
          sel.value = eski;
          if (holat) {
            holat.textContent = "Bo'lim saqlanmadi: " + (error.code || error.message);
          }
        }
      };

      td.appendChild(sel);
    })(qatorlar[i], royxat[i]);
  }
}

/* Umumiy oyna */

function ecoOyna(sarlavha) {
  var dlg = document.createElement("dialog");

  dlg.style.cssText =
    "width:min(600px,94vw);max-height:90vh;overflow:auto;padding:18px;" +
    "border:1px solid #cbd5e1;border-radius:14px;color:#1e293b;background:#fff;";

  ecoEl("h2", sarlavha, "margin:0 0 12px;font-size:22px;", dlg);

  document.body.appendChild(dlg);

  dlg.addEventListener("close", function () {
    if (dlg.parentNode) { dlg.parentNode.removeChild(dlg); }
  });

  return dlg;
}

/* "+ Material": tanlangan bo'limga qo'shish */

function omborMaterialDialogOch() {
  if (!auth.currentUser) { return; }

  var dlg = ecoOyna("Yangi material");

  var l1 = ecoEl("label", "Bo'lim", "display:block;margin:10px 0;", dlg);
  var bolimSel = ecoEl("select", null, ECO_INPUT_CSS, l1);

  omborBolimlari().forEach(function (b) { bolimSel.add(new Option(b, b)); });

  if (omborBolimlari().indexOf(omborBolimTanlangan) !== -1) {
    bolimSel.value = omborBolimTanlangan;
  }

  var l2 = ecoEl("label", "Nomi", "display:block;margin:10px 0;", dlg);
  var nomIn = ecoEl("input", null, ECO_INPUT_CSS, l2);
  nomIn.maxLength = 100;
  nomIn.placeholder = "Masalan: LDSP 16 mm";

  var l3 = ecoEl("label", "Birligi", "display:block;margin:10px 0;", dlg);
  var birlikIn = ecoEl("input", null, ECO_INPUT_CSS, l3);
  birlikIn.maxLength = 20;
  birlikIn.placeholder = "list, metr, dona, par";

  var l4 = ecoEl("label", "Narxi (somoniy)", "display:block;margin:10px 0;", dlg);
  var narxIn = ecoEl("input", null, ECO_INPUT_CSS, l4);
  narxIn.type = "number";
  narxIn.min = "0";
  narxIn.step = "0.01";

  var xabar = ecoEl("p", "", "margin:10px 0;min-height:20px;", dlg);
  xabar.setAttribute("role", "status");

  var qator = ecoEl("div", null, "display:flex;gap:10px;margin-top:8px;", dlg);

  var bekor = ecoEl("button", "Yopish", ECO_BTN_GREY_CSS + "flex:1;", qator);
  bekor.type = "button";
  bekor.onclick = function () { dlg.close(); };

  var saqla = ecoEl("button", "Saqlash", ECO_BTN_CSS + "flex:1;", qator);
  saqla.type = "button";

  saqla.onclick = async function () {
    if (saqla.disabled) { return; }

    var nom = nomIn.value.trim();
    var birlik = birlikIn.value.trim();
    var narxMatni = narxIn.value.trim();
    var narx = Number(narxMatni);

    xabar.style.color = "#b91c1c";

    if (
      !nom || nom.length > 100 || !birlik || birlik.length > 20 ||
      narxMatni === "" || !Number.isFinite(narx) || narx < 0
    ) {
      xabar.textContent = "Nomi, birligi va narxini to'g'ri kiriting.";
      return;
    }

    saqla.disabled = true;
    xabar.style.color = "#164e63";
    xabar.textContent = "Saqlanmoqda...";

    try {
      await addDoc(collection(db, "materiallar"), {
        nom: nom,
        birlik: birlik,
        narx: narx,
        bolim: bolimSel.value,
        yaratilganVaqt: serverTimestamp()
      });

      xabar.style.color = "green";
      xabar.textContent = "Material qo'shildi. Ombor bo'limida boshlang'ich qoldiqni kiriting.";

      nomIn.value = "";
      birlikIn.value = "";
      narxIn.value = "";
      nomIn.focus();
    } catch (error) {
      xabar.style.color = "#b91c1c";
      xabar.textContent = "Saqlanmadi: " + (error.code || error.message);
    } finally {
      saqla.disabled = false;
    }
  };

  dlg.showModal();
  nomIn.focus();
}

/* "Zakazga ishlatish" oynasi */

function omborZakazgaDialogOch() {
  if (!auth.currentUser) { return; }

  var dlg = ecoOyna("Zakazga material ishlatish");

  var lz = ecoEl("label", "Zakaz raqami", "display:block;margin:6px 0;", dlg);
  var zakazIn = ecoEl("input", null, ECO_INPUT_CSS, lz);
  zakazIn.type = "number";
  zakazIn.min = "1";
  zakazIn.step = "1";
  zakazIn.placeholder = "Masalan: 12";

  ecoEl("h3", "Ombordan tanlang", "margin:16px 0 6px;font-size:17px;", dlg);

  var bolimQatori = ecoEl("div", null, "display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;", dlg);
  var royxatJoy = ecoEl("div", null, "max-height:230px;overflow:auto;border:1px solid #e2e8f0;border-radius:10px;padding:6px;", dlg);

  ecoEl("h3", "Tanlangan materiallar", "margin:16px 0 6px;font-size:17px;", dlg);

  var tanlanganJoy = ecoEl("div", null, "", dlg);

  var xabar = ecoEl("p", "", "margin:10px 0;min-height:20px;white-space:pre-line;", dlg);
  xabar.setAttribute("role", "status");

  var qator = ecoEl("div", null, "display:flex;gap:10px;margin-top:8px;", dlg);

  var yopish = ecoEl("button", "Yopish", ECO_BTN_GREY_CSS + "flex:1;", qator);
  yopish.type = "button";

  var saqla = ecoEl("button", "Zakazga saqlash", ECO_BTN_CSS + "flex:1;", qator);
  saqla.type = "button";

  var tanlangan = new Map();
  var joriyBolim = "HAMMASI";

  function qoldiqOl(mat) {
    var q = omborQoldiqlari.get(mat.id);
    return Number.isFinite(q) ? q : null;
  }

  function tanlanganChiz() {
    tanlanganJoy.replaceChildren();

    if (tanlangan.size === 0) {
      ecoEl("p", "Hali material tanlanmadi. Yuqoridagi ro'yxatdan materialga bosing.", "color:#64748b;margin:4px 0;", tanlanganJoy);
      return;
    }

    tanlangan.forEach(function (qiymat, id) {
      var mat = materiallar.filter(function (m) { return m.id === id; })[0];
      if (!mat) { return; }

      var q = qoldiqOl(mat);

      var karta = ecoEl("div", null, "border:1px solid #cbd5e1;border-radius:10px;padding:10px;margin:8px 0;", tanlanganJoy);

      var bosh = ecoEl("div", null, "display:flex;justify-content:space-between;gap:8px;align-items:center;", karta);

      ecoEl(
        "strong",
        mat.nom + " (" + mat.birlik + ")" + (q === null ? "" : " — qoldiq: " + (q / 100).toFixed(2)),
        "overflow-wrap:anywhere;",
        bosh
      );

      var x = ecoEl("button", "✕", "border:0;background:#fee2e2;color:#b91c1c;border-radius:8px;padding:6px 10px;cursor:pointer;font:inherit;", bosh);
      x.type = "button";
      x.onclick = function () {
        tanlangan.delete(id);
        tanlanganChiz();
        royxatChiz();
      };

      var inp = ecoEl("input", null, ECO_INPUT_CSS, karta);
      inp.type = "number";
      inp.min = "0";
      inp.step = "0.01";
      inp.placeholder = "Miqdor (" + mat.birlik + ")";
      inp.value = qiymat;

      inp.oninput = function () { tanlangan.set(id, inp.value); };
    });
  }

  function royxatChiz() {
    royxatJoy.replaceChildren();

    var korinadi = materiallar.filter(function (m) {
      if (joriyBolim === "HAMMASI") { return true; }
      if (joriyBolim === "BOLIMSIZ") { return !omborBolimiBormi(m); }
      return m.bolim === joriyBolim;
    });

    if (korinadi.length === 0) {
      ecoEl("p", "Bu bo'limda material yo'q.", "color:#64748b;margin:6px;", royxatJoy);
      return;
    }

    korinadi.forEach(function (mat) {
      var q = qoldiqOl(mat);
      var tanlandi = tanlangan.has(mat.id);

      var b = ecoEl(
        "button",
        mat.nom + " (" + mat.birlik + ") — " +
          (q === null ? "qoldiq kiritilmagan" : (q / 100).toFixed(2)),
        "display:block;width:100%;text-align:left;margin:4px 0;padding:11px;border-radius:8px;font:inherit;cursor:pointer;" +
          (tanlandi
            ? "border:1px solid #087f9c;background:#e6f4f8;color:#164e63;"
            : "border:1px solid #e2e8f0;background:#fff;color:#1e293b;") +
          (q === null ? "opacity:0.5;" : ""),
        royxatJoy
      );

      b.type = "button";

      b.onclick = function () {
        if (q === null) {
          xabar.style.color = "#b91c1c";
          xabar.textContent = mat.nom + ": avval Ombor bo'limida boshlang'ich qoldiqni kiriting.";
          return;
        }

        if (tanlangan.has(mat.id)) {
          tanlangan.delete(mat.id);
        } else {
          tanlangan.set(mat.id, "");
        }

        xabar.textContent = "";
        tanlanganChiz();
        royxatChiz();
      };
    });
  }

  function bolimTugmalariChiz() {
    bolimQatori.replaceChildren();

    [["HAMMASI", "Barchasi"]]
      .concat(omborBolimlari().map(function (b) { return [b, b]; }))
      .forEach(function (r) {
        var faol = joriyBolim === r[0];

        var b = ecoEl(
          "button",
          r[1],
          "padding:8px 12px;border-radius:9px;font:inherit;font-weight:700;cursor:pointer;" +
            (faol
              ? "border:1px solid #164e63;background:#164e63;color:#fff;"
              : "border:1px solid #cbd5e1;background:#fff;color:#164e63;"),
          bolimQatori
        );

        b.type = "button";

        b.onclick = function () {
          joriyBolim = r[0];
          bolimTugmalariChiz();
          royxatChiz();
        };
      });
  }

  /* Asosiy "Material hisobi" oqimining xabarlarini shu oynada ko'rsatish */

  var kuzatuvchi = new MutationObserver(function () {
    xabar.style.color = materialXabarEl.style.color || "#164e63";
    xabar.textContent = materialXabarEl.textContent;

    if (
      materialXabarEl.textContent.indexOf("Zakaz №") === 0 &&
      materialXabarEl.textContent.indexOf("tasdiqlandi") !== -1
    ) {
      tanlangan.clear();
      tanlanganChiz();
      royxatChiz();
    }
  });

  kuzatuvchi.observe(materialXabarEl, {
    childList: true,
    characterData: true,
    subtree: true
  });

  dlg.addEventListener("close", function () { kuzatuvchi.disconnect(); });

  yopish.onclick = function () { dlg.close(); };

  function bandKut() {
    saqla.disabled = true;

    var t = setInterval(function () {
      if (!materialSaqlashBtnEl.disabled) {
        clearInterval(t);
        saqla.disabled = false;
      }
    }, 300);
  }

  saqla.onclick = function () {
    if (saqla.disabled || materialSaqlashBtnEl.disabled) { return; }

    xabar.style.color = "#b91c1c";

    /* Oldingi tugallanmagan amal bo'lsa, avval o'sha tekshiriladi */

    var kutilayotgan = null;

    try { kutilayotgan = localStorage.getItem(ecoAddKey); } catch (e) {}

    if (kutilayotgan) {
      var davom = window.confirm(
        "Oldingi tugallanmagan amal bor. Yangi material qo'shishdan oldin " +
        "uni tekshirib yakunlash kerak.\nDavom etasizmi?"
      );

      if (!davom) { return; }

      bandKut();
      materialSaqlashBtnEl.click();
      return;
    }

    var raqam = Number(zakazIn.value);

    if (!Number.isSafeInteger(raqam) || raqam < 1) {
      xabar.textContent = "Zakaz raqamini to'g'ri kiriting.";
      return;
    }

    if (tanlangan.size === 0) {
      xabar.textContent = "Kamida bitta material tanlang.";
      return;
    }

    var qiymatlar = [];

    for (var pair of tanlangan.entries()) {
      var id = pair[0];
      var mat = materiallar.filter(function (m) { return m.id === id; })[0];

      if (!mat) { continue; }

      var matn = String(pair[1]).trim().replace(",", ".");

      if (!/^\d+(\.\d{1,2})?(?![\s\S])/.test(matn) || Number(matn) <= 0) {
        xabar.textContent = mat.nom + ": miqdorni to'g'ri kiriting (0 dan katta, ko'pi bilan 2 kasr xona).";
        return;
      }

      var q = qoldiqOl(mat);

      if (q === null || Math.round(Number(matn) * 100) > q) {
        xabar.textContent = mat.nom + ": ombor qoldig'i yetarli emas.";
        return;
      }

      qiymatlar.push([id, Number(matn)]);
    }

    if (qiymatlar.length === 0) {
      xabar.textContent = "Tanlangan materiallar topilmadi. Oynani yopib qayta oching.";
      return;
    }

    materialMiqdorlari.clear();

    qiymatlar.forEach(function (r) { materialMiqdorlari.set(r[0], r[1]); });

    materialZakazRaqamiEl.value = String(raqam);

    materialJadvaliniChiz();

    xabar.style.color = "#164e63";
    xabar.textContent = "Tekshirilmoqda...";

    bandKut();
    materialSaqlashBtnEl.click();
  };

  bolimTugmalariChiz();
  royxatChiz();
  tanlanganChiz();

  dlg.showModal();
  zakazIn.focus();
}

document.getElementById("omborZakazgaBtn").addEventListener("click", omborZakazgaDialogOch);

/* 34A-QISM TUGADI (ombor bo'limlari). */
