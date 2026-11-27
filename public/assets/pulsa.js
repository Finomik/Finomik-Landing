/* Aviso "Pulsa aquí" en las pantallas de prueba de alumnos y profesores.
   En cada pantalla señala lo principal que se puede tocar; desaparece en cuanto se toca. */
(function () {
  var es = (document.documentElement.lang || "es").indexOf("es") === 0;
  var TXT = es ? "Pulsa aquí" : "Tap here";
  // Por cada maqueta: lo que se señala en cada pantalla (en orden)
  var MAPA = {
    devA: ["#curNode", "#playBtn", ".opts .opt", "#buy", ".eli:not(.on)", ".shop button:not(.own)"],
    devT: [".st", ".tg", ".ck:not(.on)"]
  };
  var MANO = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10"/><path d="M12 9.5a1.5 1.5 0 0 1 3 0V11"/><path d="M15 10.5a1.5 1.5 0 0 1 3 0V14a6 6 0 0 1-6 6h-.5a6 6 0 0 1-4.9-2.5L4.3 14a1.5 1.5 0 0 1 2.4-1.8L9 15"/></svg>';

  Object.keys(MAPA).forEach(function (id) {
    var dev = document.getElementById(id);
    if (!dev) return;
    var hechos = {}, actual = null;
    var aviso = document.createElement("span");
    aviso.className = "pulsa";
    aviso.setAttribute("aria-hidden", "true");
    aviso.innerHTML = MANO + "<b>" + TXT + "</b>";
    dev.appendChild(aviso);

    function pantalla() {
      var s = dev.querySelectorAll(".screen");
      for (var i = 0; i < s.length; i++) if (s[i].classList.contains("on")) return [i, s[i]];
      return [-1, null];
    }
    function colocar() {
      var p = pantalla(), i = p[0], s = p[1];
      if (actual) actual.classList.remove("pulsa-on");
      actual = null;
      var sel = MAPA[id][i];
      var t = s && sel && !hechos[i] ? s.querySelector(sel) : null;
      if (!t || !t.offsetParent) { aviso.classList.remove("ver"); return; }
      actual = t;
      t.classList.add("pulsa-on");
      var d = dev.getBoundingClientRect(), r = t.getBoundingClientRect();
      var x = r.left - d.left + r.width / 2, y = r.top - d.top;
      var abajo = y < 44;
      aviso.classList.toggle("abajo", abajo);
      x = Math.max(60, Math.min(d.width - 60, x));
      aviso.style.left = x + "px";
      aviso.style.top = (abajo ? y + r.height + 10 : y - 10) + "px";
      aviso.classList.add("ver");
    }
    dev.addEventListener("click", function (e) {
      if (actual && (e.target === actual || actual.contains(e.target))) {
        hechos[pantalla()[0]] = true;
      }
      setTimeout(colocar, 350);
    }, true);
    // solo cuando cambia de pantalla (no con los cambios que hace este mismo aviso)
    new MutationObserver(function (ms) {
      for (var k = 0; k < ms.length; k++) if (ms[k].target.classList.contains("screen")) { setTimeout(colocar, 60); return; }
    })
      .observe(dev, { subtree: true, attributes: true, attributeFilter: ["class"] });
    window.addEventListener("resize", colocar);
    // se coloca cuando la maqueta entra en pantalla (por si se anima al aparecer)
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { if (en[0].isIntersecting) setTimeout(colocar, 700); }).observe(dev);
    }
    setTimeout(colocar, 800);
  });
})();
