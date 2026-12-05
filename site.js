/* JSW Halo landing page: all interactivity, no framework (~3 KB).
   Mobile menu, scroll reveal, coverage calculator, enquiry form. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Mobile menu ---------- */
  var btn = $("#menu-btn"), nav = $("#mobile-nav");
  if (btn && nav) {
    var setOpen = function (open) {
      nav.hidden = !open;
      btn.setAttribute("aria-expanded", String(open));
      btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      document.body.style.overflow = open ? "hidden" : "";
    };
    btn.addEventListener("click", function () { setOpen(nav.hidden); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !nav.hidden) { setOpen(false); btn.focus(); }
    });
  }

  /* ---------- Scroll reveal (one observer, transform + opacity only) ---------- */
  var els = $$(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px 15% 0px" });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- Coverage calculator ---------- */
  var calc = $("#calc");
  if (calc) {
    var form = $("form", calc);
    var covMin = +calc.dataset.covMin, covMax = +calc.dataset.covMax;
    var DOOR = 21, WINDOW = 15;
    var fmt1 = function (n) { return n.toLocaleString("en-IN", { maximumFractionDigits: 1, minimumFractionDigits: 1 }); };
    var packPlan = function (litres) {
      var need = Math.ceil(litres * 10) / 10, best = null, sizes = [20, 10, 4, 1];
      if (need <= 0) return [];
      for (var a = 0; a <= Math.ceil(need / 20); a++)
        for (var b = 0; b <= 2; b++)
          for (var c = 0; c <= 3; c++)
            for (var d = 0; d <= 4; d++) {
              var total = a * 20 + b * 10 + c * 4 + d;
              if (total < need) continue;
              var waste = total - need, count = a + b + c + d;
              if (!best || waste < best.waste - 0.01 || (Math.abs(waste - best.waste) < 0.01 && count < best.count))
                best = { packs: [a, b, c, d], waste: waste, count: count };
            }
      return best.packs.map(function (n, i) { return { size: sizes[i], n: n }; }).filter(function (p) { return p.n > 0; });
    };
    var val = function (name) {
      var el = form.elements[name], v = parseFloat(el.value);
      if (!isFinite(v)) return 0;
      return Math.min(+el.max, Math.max(+el.min, v));
    };
    var area = 0;
    var update = function () {
      var l = val("l"), w = val("w"), h = val("h");
      var walls = Math.max(0, 2 * (l + w) * h - val("doors") * DOOR - val("windows") * WINDOW);
      area = Math.round((walls + (form.elements.ceiling.checked ? l * w : 0)) * val("rooms"));
      var maxL = area / covMin;
      $$('[data-out="area"]', calc).forEach(function (s) { s.textContent = area.toLocaleString("en-IN"); });
      $('[data-out="litres"]', calc).textContent = fmt1(area / covMax) + "–" + fmt1(maxL);
      $('[data-out="packs"]', calc).textContent =
        packPlan(maxL).map(function (p) { return p.n + " × " + p.size + " L"; }).join(" + ") || "–";
      $$(".preset", calc).forEach(function (b) {
        b.setAttribute("aria-pressed", String(+b.dataset.l === l && +b.dataset.w === w));
      });
    };
    form.addEventListener("input", update);
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    $$(".preset", calc).forEach(function (b) {
      b.addEventListener("click", function () {
        form.elements.l.value = b.dataset.l;
        form.elements.w.value = b.dataset.w;
        update();
      });
    });
    $("#calc-quote").addEventListener("click", function () {
      var a = $("#enq-area");
      if (a) a.value = String(area);
    });
    update();
  }

  /* ---------- Enquiry form ---------- */
  var enq = $("#enquiry"), done = $("#enquiry-done");
  if (enq && done) {
    var setErr = function (k, msg) {
      var p = $("#enq-" + k + "-err"), field = enq.elements[k];
      p.textContent = msg || "";
      p.hidden = !msg;
      if (field && field.setAttribute) {
        if (msg) { field.setAttribute("aria-invalid", "true"); field.setAttribute("aria-describedby", p.id); }
        else { field.removeAttribute("aria-invalid"); field.removeAttribute("aria-describedby"); }
      }
    };
    enq.elements.area.addEventListener("input", function (e) { e.target.value = e.target.value.replace(/\D/g, ""); });
    enq.addEventListener("submit", function (e) {
      e.preventDefault();
      var f = enq.elements;
      var name = f.name.value.trim();
      var phone = f.phone.value.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
      var errs = {
        name: name.length < 2 ? "Please enter your name." : "",
        phone: /^[6-9]\d{9}$/.test(phone) ? "" : "Enter a 10-digit Indian mobile number.",
        city: f.city.value ? "" : "Choose your city.",
        consent: f.consent.checked ? "" : "Please agree to be contacted.",
      };
      var first = null;
      Object.keys(errs).forEach(function (k) { setErr(k, errs[k]); if (errs[k] && !first) first = k; });
      if (first) { f[first].focus(); return; }
      $('[data-out="first-name"]', done).textContent = name.split(" ")[0];
      enq.hidden = true;
      done.hidden = false;
      done.focus();
    });
    $("#enquiry-edit").addEventListener("click", function () {
      done.hidden = true;
      enq.hidden = false;
      enq.elements.name.focus();
    });
  }
})();
