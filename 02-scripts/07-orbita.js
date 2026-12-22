/* Composición flotante de las notas de Elixir Parfum.
   Adaptada al estilo editorial de ELIXIR-PARFUM-web:
   notas enmarcando el frasco por ambos lados (delante y detrás),
   bokeh de primer plano en las esquinas inferiores, balanceo orgánico suave,
   paralaje con el cursor y transición de deriva con la bruma. */
const OrbitaElixir = (() => {
  const limitar = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
  const suave = (a, b, x) => {
    const t = limitar((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  const composicionBase = [
    { nota: 0, capa: "front", x: -0.19, y:  0.145, tam: 0.160, rot: -14, depth: 1.15, blur: "none", driftX: -24, driftY:  26, enterRot: -22 },
    { nota: 1, capa: "back",  x: -0.175, y: -0.20, tam: 0.158, rot: -16, depth: 0.78, blur: "none", driftX: -18, driftY: -34, enterRot: -26 },
    { nota: 2, capa: "front", x:  0.195, y: -0.13, tam: 0.160, rot:  16, depth: 1.25, blur: "none", driftX:  26, driftY: -24, enterRot:  26 },
    { nota: 0, capa: "back",  x:  0.185, y:  0.19, tam: 0.150, rot:  18, depth: 0.85, blur: "none", driftX:  22, driftY:  30, enterRot:  22, flip: true },
    { nota: 1, capa: "front", x: -0.37, y:  0.39,  tam: 0.195, rot: -26, depth: 1.65, blur: "deep", driftX: -40, driftY:  42, enterRot: -38 },
    { nota: 2, capa: "front", x:  0.39, y:  0.37,  tam: 0.175, rot:  24, depth: 1.55, blur: "soft", driftX:  38, driftY:  42, enterRot:  34 }
  ];

  function crear(grupo) {
    let nodos = [], ancho = 1, movil = false;
    let encimaNota = false, tocada = false;
    const origen = { x: 0, y: 0 };
    const puntos = [];
    const contenedor = grupo.closest(".portada");
    const selector = contenedor.querySelector("#miniaturas");
    const fondo = contenedor.querySelector("#polvo");

    function vincular(composicion) {
      const lista = composicion || composicionBase;
      nodos = Array.from(grupo.children, (el, idx) => ({
        el,
        giro: el.querySelector(".giro-nota"),
        cfg: lista[idx] || composicionBase[idx % composicionBase.length]
      }));
      encimaNota = false;
      tocada = false;
      aplicarMedidas();
    }

    function aplicarMedidas() {
      for (const { el, cfg } of nodos) {
        const esBokeh = cfg.blur === "soft" || cfg.blur === "deep";
        const pxTam = movil
          ? (esBokeh ? 0 : limitar(ancho * 0.215, 62, 108))
          : Math.round(ancho * cfg.tam);
        el.style.width = pxTam + "px";
        el.style.height = pxTam + "px";
        el.style.setProperty("--diametro", pxTam + "px");
      }
    }

    function medir() {
      const caja = grupo.getBoundingClientRect();
      const base = fondo.getBoundingClientRect();
      ancho = Math.max(1, caja.width);
      origen.x = caja.left - base.left + ancho * 0.5;
      origen.y = caja.top - base.top + caja.height * 0.5;
      movil = getComputedStyle(selector).flexDirection === "row";
      aplicarMedidas();
    }

    // Pasar el puntero sobre una nota pausa el avance automático del carrusel
    // para que puedas leerla o hacer clic cómodamente.
    grupo.addEventListener("pointerover", e => {
      if (e.pointerType === "mouse" && e.target.closest("button.ingrediente")) encimaNota = true;
    });
    grupo.addEventListener("pointerout", e => {
      if (e.pointerType === "mouse" && !e.relatedTarget?.closest?.("button.ingrediente")) encimaNota = false;
    });
    grupo.addEventListener("pointerdown", e => {
      if (e.target.closest("button.ingrediente")) tocada = true;
    });
    for (const tipo of ["pointerup", "pointercancel", "blur"]) {
      window.addEventListener(tipo, () => { tocada = false; });
    }

    function detenida() {
      return tocada || encimaNota || !!grupo.querySelector(":focus-visible");
    }
    function colocar() { /* La composición ya está equilibrada alrededor del frasco. */ }
    function pendiente() { return false; }

    function pintar(_dt, t, u, _quieta, reducido, _giro, mouseX = 0, mouseY = 0) {
      const transicion = u >= 0 && u < 1;
      const saliendo = transicion && u < 0.40;
      const factorMov = reducido ? 0 : 1;
      const esMovil = movil;
      const pxMouse = reducido || esMovil ? 0 : mouseX;
      const pyMouse = reducido || esMovil ? 0 : mouseY;

      puntos.length = 0;
      for (let i = 0; i < nodos.length; i++) {
        const { el, giro: contenedorGiro, cfg } = nodos[i];
        const esBokeh = cfg.blur === "soft" || cfg.blur === "deep";
        const desfase = [1, 0, 2][i % 3] * 0.038;

        // Salida hacia afuera en la bruma (0 -> 0.40) y entrada orgánica (0.40 -> 1.0)
        const desplazamiento = !transicion
          ? 0
          : saliendo
            ? suave(0.03 + desfase, 0.36 + desfase, u)
            : -(1 - suave(0.41 + desfase, 0.88 + desfase, u));
        const opacidad = !transicion
          ? 1
          : saliendo
            ? 1 - suave(0.04 + desfase, 0.35 + desfase, u)
            : suave(0.43 + desfase, 0.82 + desfase, u);

        // Coordenadas base alrededor del frasco (en móvil se simetrizan y se ocultan las esquinas bokeh)
        let bx, by;
        if (esMovil) {
          if (esBokeh) {
            el.style.opacity = "0";
            el.style.pointerEvents = "none";
            continue;
          }
          bx = (cfg.x < 0 ? -0.345 : 0.345) * ancho;
          by = cfg.y * 0.88 * ancho;
        } else {
          bx = cfg.x * ancho;
          by = cfg.y * ancho;
        }

        // Flotación suave orgánica tipo ELIXIR-PARFUM-web
        const bobY = Math.sin(t * (0.85 + (i % 3) * 0.16) + i * 1.5) * 6 * factorMov;
        const bobR = Math.cos(t * (0.65 + (i % 2) * 0.2) + i) * 2.1 * factorMov;

        // Deriva direccional durante la transición + paralaje suave con el ratón
        const escalaDeriva = esMovil ? 1.5 : 2.35;
        const scrollX = desplazamiento * cfg.driftX * escalaDeriva;
        const scrollY = desplazamiento * cfg.driftY * escalaDeriva;
        const scrollRot = desplazamiento * cfg.enterRot;
        const mX = pxMouse * 15 * cfg.depth;
        const mY = pyMouse * 11 * cfg.depth;

        const escala = limitar(1 - Math.abs(desplazamiento) * 0.18, 0.78, 1.02);
        const rotFinal = cfg.rot + scrollRot + bobR;

        const tx = bx + scrollX + mX;
        const ty = by + scrollY + mY + bobY;

        el.style.transform =
          "translate3d(" + tx.toFixed(1) + "px," + ty.toFixed(1) + "px,0) " +
          "translate(-50%,-50%) " +
          "scale(" + escala.toFixed(3) + ")";
        if (contenedorGiro) {
          contenedorGiro.style.transform = "rotate(" + rotFinal.toFixed(1) + "deg)";
        }
        el.style.zIndex = cfg.capa === "back" ? "1" : "4";
        el.style.opacity = opacidad.toFixed(3);
        el.style.pointerEvents = !esBokeh && opacidad > 0.55 && !transicion ? "auto" : "none";

        puntos.push({
          x: origen.x + tx,
          y: origen.y + ty,
          z: cfg.capa === "back" ? -1 : 1,
          escala,
          opacidad,
          blur: esBokeh,
          retraso: desfase,
          i
        });
      }
      return puntos;
    }

    return { vincular, medir, pintar, rastro: null, detenida, colocar, pendiente };
  }

  return { crear, composicionBase, suave };
})();
