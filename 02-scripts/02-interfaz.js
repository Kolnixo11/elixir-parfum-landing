// La tienda funciona con archivos locales y consume /api/perfumes cuando el backend está disponible.
// Si la API no responde (copia estática de pruebas), usa el catálogo local de 01-catalogo.js.
(() => {
  "use strict";
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const { moneda, segundosPorPortada, musica, volumenMusica } = TIENDA;

  // Catálogo activo (todos los productos) y selección del hero (primeros 4 según `orden`).
  let productos = [];
  let destacados = [];
  let fuenteCatalogo = "local";
  let modoPrecio = "detal";
  let entregaElegida = "Delivery local";
  let destinoElegido = "";
  let familiaActual = "Todas";

  try {
    const guardado = localStorage.getItem("elixir-modo-precio");
    if (guardado === "mayor" || guardado === "detal") modoPrecio = guardado;
  } catch { /* almacenamiento bloqueado */ }

  // Referencias del DOM que se usan en varias secciones.
  const panel = $("#panel"), contenido = $("#contenido"), portada = $("#inicio");
  const acciones = $(".acciones");
  const grupoNotas = $("#notas");
  const reloj = $(".progreso span");
  const girar = $("#girar"), gesto = $("#gesto"), modelo = $("#modelo");
  const lienzo = $("#polvo"), vidrio = $("#vidrio"), escena = $("#escena");

  const dinero = new Intl.NumberFormat("es-VE", {
    style: "currency", currency: moneda, currencyDisplay: "narrowSymbol", minimumFractionDigits: 2
  });
  const formatoMoneda = valor => dinero.format(Number(valor) || 0);
  const descuentoDe = p => Math.min(90, Math.max(0, Math.round(Number(p?.descuento) || 0)));
  const precioListaDe = (p, modo = modoPrecio) => modo === "mayor"
    ? Number(p?.precio_mayor ?? p?.precio ?? 0)
    : Number(p?.precio_detal ?? p?.precio ?? 0);
  const precioDe = (p, modo = modoPrecio) => {
    const lista = precioListaDe(p, modo);
    const descuento = descuentoDe(p);
    return descuento > 0 ? Math.round(lista * (1 - descuento / 100) * 100) / 100 : lista;
  };
  const fotosDe = p => {
    const fotos = Array.isArray(p?.imagenes) ? p.imagenes.filter(Boolean) : [];
    if (fotos.length) return fotos;
    return p?.imagen_url ? [p.imagen_url] : [];
  };
  const precioHtml = p => {
    const descuento = descuentoDe(p);
    const final = escapar(formatoMoneda(precioDe(p)));
    if (!descuento) return `<strong class="precio-final">${final}</strong>`;
    const antes = escapar(formatoMoneda(precioListaDe(p)));
    return `<strong class="precio-final">${final}</strong><s class="precio-antes">${antes}</s><b class="descuento-etiqueta">-${descuento}%</b>`;
  };
  const porId = id => productos.find(p => String(p.id) === String(id));
  const stockDe = p => Math.max(0, Number(p?.stock) || 0);
  const enStock = p => stockDe(p) > 0;
  const claseStock = p => stockDe(p) <= 0 ? "agotado" : stockDe(p) <= 3 ? "pocas" : "";
  const textoStock = p => stockDe(p) <= 0 ? "Agotado" : stockDe(p) <= 3 ? `¡Últimas ${stockDe(p)} unidades!` : `${stockDe(p)} disponibles`;
  const textoStockCorto = p => stockDe(p) <= 0 ? "Agotado" : `${stockDe(p)} en stock`;
  const icono = id => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
  const formato = p => `${p.tipo || "Perfume"} · ${Number(p.ml) || 0}\u00A0ml`;
  const dos = n => String(n).padStart(2, "0");
  const escapar = t => String(t ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));

  // Imagen individual (API) o frasco de la lámina local (modo demostración).
  const foto = (p, clase = "") => p.imagen_url
    ? `<span class="foto-producto ${clase}" aria-hidden="true"><img src="${escapar(p.imagen_url)}" alt="" draggable="false" loading="lazy" decoding="async"></span>`
    : `<span class="frasco ${escapar(p.id)} ${clase}" aria-hidden="true"><img src="${escapar(p.frasco)}" style="--centro:${Number(p.posicion ?? 50)}" alt="" draggable="false"></span>`;
  const imagenRespaldo = p => p.visual3d
    ? `<span class="frasco ${escapar(p.id)}" aria-hidden="true"><img src="${escapar(p.frasco)}" style="--centro:${Number(p.posicion ?? 50)}" alt="" draggable="false"></span>`
    : `<span class="foto-producto" aria-hidden="true"><img src="${escapar(p.imagen_url)}" alt="" draggable="false"></span>`;

  const selectorModo = (variante = "") => `<div class="modo-precio ${variante}" role="group" aria-label="Modalidad de precios">
    <button type="button" data-accion="modo" data-modo="detal" aria-pressed="${modoPrecio === "detal"}">Detal</button>
    <button type="button" data-accion="modo" data-modo="mayor" aria-pressed="${modoPrecio === "mayor"}">Mayor</button>
  </div>`;
  function pintarModos() {
    $$("[data-accion='modo']").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.modo === modoPrecio)));
  }

  let toastTimer = 0;
  const aviso = (texto, visibleToast = false) => {
    $("#aviso").textContent = texto;
    const toast = $("#toast");
    if (visibleToast && toast) {
      toast.textContent = texto;
      toast.classList.add("visible");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove("visible"), 2600);
    }
  };
  const reducido = window.matchMedia("(prefers-reduced-motion: reduce)");

  // 01 · Preferencias locales. Si el navegador bloquea el almacenamiento, se mantienen en memoria.
  const llave = "elixir-parfum-v3";
  const favoritos = new Set(), bolsa = new Map();
  function cargarPreferencias() {
    try {
      const datos = JSON.parse(localStorage.getItem(llave) || "{}");
      const guardados = new Set((datos.favoritos || []).map(String));
      productos.forEach(p => {
        if (guardados.has(p.id)) favoritos.add(p.id);
        const n = datos.bolsa?.[p.id];
        const cantidad = typeof n === "string" ? Number(n) : n;
        if (Number.isInteger(cantidad) && cantidad > 0) {
          const maximo = Math.min(99, stockDe(p));
          if (maximo > 0) bolsa.set(p.id, Math.min(cantidad, maximo));
        }
      });
    } catch { /* El archivo local también funciona con el almacenamiento bloqueado. */ }
  }
  function actualizar() {
    const total = [...bolsa.values()].reduce((a, b) => a + b, 0);
    $("#total").textContent = total;
    $("#mi-bolsa").setAttribute("aria-label", "Abrir bolsa, unidades " + total);
    $("#hay-favoritos").hidden = favoritos.size === 0;
    $$('[data-accion="guardar"]').forEach(b => {
      const activo = favoritos.has(String(b.dataset.id));
      b.setAttribute("aria-pressed", activo);
      const nombre = porId(b.dataset.id)?.nombre || "";
      b.setAttribute("aria-label", (activo ? "Quitar de favoritos " : "Guardar en favoritos ") + nombre);
    });
    try {
      localStorage.setItem(llave, JSON.stringify({favoritos: [...favoritos], bolsa: Object.fromEntries(bolsa)}));
    } catch { /* En modo privado puede faltar espacio o permiso. */ }
  }
  const favorito = p => {
    const activo = favoritos.has(String(p.id));
    return `<button type="button" class="icono favorito" data-accion="guardar" data-id="${escapar(p.id)}"
    aria-pressed="${activo}" aria-label="${activo ? "Quitar de favoritos" : "Guardar en favoritos"} ${escapar(p.nombre)}">${icono("corazon")}</button>`;
  };

  // 01b · Música ambiental opcional (sin autoplay forzado; fade suave y pausa al ocultar pestaña).
  const btnMusica = $("#musica");
  const pista = musica ? new Audio() : null;
  let musicaActiva = false, musicaOculta = false, fadeRaf = 0;
  const volObjetivo = Math.max(0, Math.min(1, Number(volumenMusica ?? 0.32)));
  if (pista && btnMusica) {
    pista.src = musica;
    pista.loop = true;
    pista.preload = "none";
    pista.volume = 0;
    btnMusica.hidden = false;
  }
  function pintarBotonMusica() {
    if (!btnMusica) return;
    btnMusica.setAttribute("aria-pressed", String(musicaActiva));
    const etiqueta = musicaActiva ? "Silenciar música de fondo" : "Activar música de fondo";
    btnMusica.setAttribute("aria-label", etiqueta);
    btnMusica.title = etiqueta;
    btnMusica.innerHTML = icono(musicaActiva ? "sonido" : "silencio");
  }
  function fundirVolumen(destino, ms, alTerminar) {
    if (!pista) return;
    cancelAnimationFrame(fadeRaf);
    const inicio = performance.now();
    const desde = pista.volume;
    const paso = ahora => {
      const k = Math.min(1, (ahora - inicio) / ms);
      try { pista.volume = Math.max(0, Math.min(1, desde + (destino - desde) * k)); } catch { /* iOS Safari */ }
      if (k < 1) fadeRaf = requestAnimationFrame(paso);
      else if (alTerminar) alTerminar();
    };
    fadeRaf = requestAnimationFrame(paso);
  }
  async function alternarMusica() {
    if (!pista) return;
    if (musicaActiva) {
      musicaActiva = false;
      musicaOculta = false;
      pintarBotonMusica();
      fundirVolumen(0, 420, () => { if (!musicaActiva) pista.pause(); });
      aviso("Música en pausa", true);
      return;
    }
    try {
      pista.volume = 0;
      await pista.play();
      musicaActiva = true;
      musicaOculta = false;
      pintarBotonMusica();
      fundirVolumen(volObjetivo, 950);
      aviso("Música activada", true);
    } catch {
      musicaActiva = false;
      pintarBotonMusica();
      aviso("No se pudo reproducir el audio", true);
    }
  }
  document.addEventListener("visibilitychange", () => {
    if (!pista) return;
    if (document.hidden && musicaActiva) {
      musicaOculta = true;
      pista.pause();
    } else if (!document.hidden && musicaActiva && musicaOculta) {
      musicaOculta = false;
      pista.play().catch(() => {});
    }
  });

  // 02 · Carrusel sincronizado con la ficha, el precio, el botón y el contador.
  const duracion = Math.max(5, segundosPorPortada) * 1000;
  let actual = 0, pasado = 0, pausa = reducido.matches, visible = true, encima = false;
  let ultimo = performance.now(), raf = 0;
  // Las tres notas son botones reales. Se conserva el foco mientras se muestra el perfume.
  const etapas = ["Salida", "Corazón", "Fondo"];
  const orbita = OrbitaElixir.crear(grupoNotas, TIENDA);
  const tiempos = [
    "La primera impresión al aplicar el perfume.",
    "El aroma principal que aparece tras la salida.",
    "La estela que permanece en la piel."
  ];
  // Una sola imagen transparente contiene los doce motivos en tres columnas y cuatro filas.
  const motivo = (p,i) => `<span class="motivo" data-figura="${3 * (Number(p.filaNotas) || 0) + i}" aria-hidden="true">
    <img src="${escapar(TIENDA.imagenNotas)}" style="--x:${-i*100}%;--y:${-(Number(p.filaNotas) || 0)*100}%" alt="" draggable="false">
  </span>`;
  function mostrarNotas(p) {
    const composicion = p.composicionNotas || OrbitaElixir.composicionBase;
    const filtroBase = p.filtroNotas || "brightness(0.94) contrast(1.06) drop-shadow(0 22px 28px rgba(0, 0, 0, 0.55))";
    grupoNotas.setAttribute("aria-label", "Notas olfativas de " + p.nombre);
    grupoNotas.innerHTML = composicion.map((cfg) => {
      const i = cfg.nota;
      const nota = escapar(p.destacadas?.[i] || "Nota");
      const etapa = etapas[i] || "";
      const esBokeh = cfg.blur === "soft" || cfg.blur === "deep";
      const volteo = cfg.flip ? "transform:scaleX(-1);" : "";
      const filtro = esBokeh
        ? ""
        : `filter:${cfg.brillo ? `brightness(${cfg.brillo}) ` : ""}${filtroBase};`;
      const estiloEnvoltura = (volteo || filtro) ? ` style="${volteo}${filtro}"` : "";
      if (esBokeh) {
        return `<div class="ingrediente is-blur-${cfg.blur} capa-${cfg.capa}" aria-hidden="true">
          <span class="flotante"><span class="giro-nota"><span class="nota-envoltura"${volteo ? ` style="${volteo}"` : ""}>${motivo(p,i)}</span></span></span>
        </div>`;
      }
      return `<button type="button" class="ingrediente is-interactive etapa-${i} capa-${cfg.capa}" data-accion="notas" data-id="${escapar(p.id)}" data-indice="${i}"
        aria-haspopup="dialog" title="${nota} · ${etapa}" aria-label="${nota} · ${etapa} de ${escapar(p.nombre)}">
        <span class="flotante"><span class="giro-nota"><span class="nota-envoltura"${estiloEnvoltura}>${motivo(p,i)}</span></span>
          <span class="nombre-nota">${nota}</span>
        </span>
      </button>`;
    }).join("");
    orbita.vincular(composicion);
  }
  function verNotas(p,elegida) {
    abrir("notas", "Notas olfativas", `
      <div class="perfil-aroma" style="--tono:${escapar(p.tono || "127,21,10")}">${foto(p)}
        <div><p class="etiqueta">${escapar(p.familia)} · ${escapar(p.publico)}</p><h3>${escapar(p.nombre)}</h3>
        <p class="detalle-min">${formato(p)} · ${precioHtml(p)}</p>
        <span class="stock-linea ${claseStock(p)}">${escapar(textoStockCorto(p))}</span></div>
      </div>
      <div class="etapas" style="--tono:${escapar(p.tono || "127,21,10")}">
      ${etapas.map((etapa,i) => `<div class="etapa${i===elegida ? ' enfocada' : ''}">
        ${motivo(p,i)}<div><p class="etiqueta">${etapa}</p><strong>${escapar(p.notas?.[i] || "Por definir")}</strong><p>${tiempos[i]}</p></div>
      </div>`).join("")}
      </div>
      ${botonAgregar(p)}
      <button type="button" class="boton secundario directo-ficha" data-accion="directo" data-id="${escapar(p.id)}" ${enStock(p) ? "" : "disabled"}>Pedir por WhatsApp</button>
      <button type="button" class="boton secundario" data-accion="ficha" data-id="${escapar(p.id)}">Ver detalles del perfume</button>
    `);
  }
  function pausaVisual() {
    portada.classList.toggle("quieta", pausa || panel.open || !visible || document.hidden);
  }
  let estaIniciado = false;
  function prepararMiniaturas() {
    $("#miniaturas").innerHTML = destacados.map((p, i) => `<button type="button" class="muestra" data-indice="${i}"
      aria-pressed="${i === 0}" aria-label="Mostrar ${escapar(p.nombre)}" title="${escapar(p.nombre)}" data-accion="elegir">${foto(p)}</button>`).join("");
    $("#paginas").textContent = dos(destacados.length);
  }
  function mostrar(i, manual = false) {
    if (!destacados.length) return;
    actual = (i + destacados.length) % destacados.length;
    const p = destacados[actual];
    pasado = 0;
    portada.dataset.perfume = p.id;
    portada.style.setProperty("--tono", p.tono);
    portada.style.setProperty("--luz", p.luz);
    $("#respaldo").innerHTML = imagenRespaldo(p);
    mostrarNotas(p);
    $$(".muestra").forEach((b, n) => b.setAttribute("aria-pressed", String(n === actual)));
    const descuento = descuentoDe(p);
    const bloqueDescuento = descuento > 0
      ? `<span class="precio-secundario"><s class="precio-antes" data-precio-antes-portada>${formatoMoneda(precioListaDe(p))}</s><b class="descuento-etiqueta">-${descuento}%</b></span>`
      : "";
    $("#texto-portada").innerHTML = `<p class="etiqueta">${escapar(p.tipo)}<i aria-hidden="true"></i>${escapar(p.publico)}</p>
      <h1 class="${String(p.nombre).length > 9 ? "largo" : ""}">${escapar(p.nombre)}</h1>
      <p class="descripcion">${escapar(p.frase)}</p>
      <p class="precio"><strong data-precio-portada>${formatoMoneda(precioDe(p))}</strong>${bloqueDescuento}<span>${Number(p.ml) || 0} ml</span></p>
      <div class="opciones-compra">${selectorModo()}<span class="stock-info ${claseStock(p)}">${escapar(textoStock(p))}</span></div>`;
    seleccionarModelo(manual || estaIniciado);
    estaIniciado = true;
    if (!reducido.matches) $("#texto-portada").animate(
      [{opacity:0,transform:"translateY(16px)"},{opacity:1,transform:"translateY(0)"}],
      {duration:590, easing:"cubic-bezier(.2,.74,.28,1)"}
    );
    $("#pagina").textContent = dos(actual + 1);
    const hayStock = enStock(p);
    $("#agregar").dataset.id = $("#detalles").dataset.id = $("#directo").dataset.id = p.id;
    $("#agregar").disabled = !hayStock;
    $("#directo").disabled = !hayStock;
    $("#agregar-texto").textContent = hayStock ? "Añadir a la bolsa" : "Agotado";
    $("#directo").title = hayStock ? "Pedir por WhatsApp" : "Agotado";
    $("#directo").setAttribute("aria-label", hayStock ? "Pedir " + p.nombre + " por WhatsApp" : p.nombre + " agotado");
    $("#agregar").setAttribute("aria-label", hayStock ? "Añadir a la bolsa " + p.nombre : p.nombre + " agotado");
    if (manual) aviso(p.nombre + ", " + formatoMoneda(precioDe(p)));
    actualizarBarra();
  }
  function actualizarBarra() {
    if (!destacados.length) return;
    reloj.style.transform = "scaleX(" + ((actual + (pausa ? 1 : pasado / duracion)) / destacados.length) + ")";
  }
  function control() {
    pausaVisual();
    const b = $("#reproduccion");
    b.innerHTML = icono(pausa ? "reproducir" : "pausa");
    b.title = pausa ? "Reproducir carrusel" : "Pausar carrusel";
    b.setAttribute("aria-label", b.title);
    actualizarBarra();
  }
  function centrarModelo() {
    if (scrollY > 70 && innerHeight >= 575) {
      window.scrollTo({top:0,behavior:reducido.matches?"instant":"smooth"});
    }
  }
  // Salida, punto de máxima densidad del humo y revelado escalonado.
  // El frasco, las tres notas, el precio y las acciones cambian en el mismo fotograma.
  const segundoCambio = Math.max(1.6, TIENDA.segundosDeBruma || 2.15);
  let viaje = null, siguiente = null, progreso = -1, posicionNotas = [];
  const normalizar = i => (i + Math.max(1, destacados.length)) % Math.max(1, destacados.length);
  const destino = () => siguiente?.indice ?? viaje?.indice ?? actual;
  const suavizar = OrbitaElixir.suave;
  function bloquearCambio(estado) {
    portada.classList.toggle("cambiando", estado);
    grupoNotas.inert = estado;
    acciones.inert = estado;
    acciones.setAttribute("aria-busy", String(estado));
    girar.disabled = estado;
  }
  function pendientes() {
    $$(".muestra").forEach((b,i) => b.classList.toggle("pendiente", i === destino() && i !== actual));
  }
  function solicitar(i, manual = false) {
    if (!destacados.length) return;
    const indice = normalizar(i);
    if (reducido.matches) {
      mostrar(indice, manual); dibujarNotas(0); return;
    }
    if (viaje) {
      if (!viaje.cambiado) { viaje.indice = indice; viaje.manual = manual; }
      else siguiente = indice === actual ? null : {indice, manual};
      pendientes(); return;
    }
    if (indice === actual) { pasado = 0; actualizarBarra(); return; }
    viaje = {indice, manual, edad:0, cambiado:false};
    progreso = 0;
    bloquearCambio(true); pendientes(); arrancar();
  }
  function terminar() {
    viaje = null; progreso = -1;
    modelo.style.opacity = ""; $("#respaldo").style.opacity = "";
    $("#texto-portada").style.opacity = "";
    bloquearCambio(false); pendientes();
  }
  function avanzar(dt) {
    if (!viaje) return;
    viaje.edad += dt;
    progreso = Math.min(1, viaje.edad / segundoCambio);
    if (progreso >= .40 && !viaje.cambiado) {
      viaje.cambiado = true;
      mostrar(viaje.indice, viaje.manual);
      pendientes();
    }
    const valor = progreso < .4 ? 1 - suavizar(.17,.39,progreso) : suavizar(.423,.69,progreso);
    modelo.style.opacity = valor;
    $("#respaldo").style.opacity = valor;
    $("#texto-portada").style.opacity = progreso < .4 ? 1 - suavizar(.20,.40,progreso) : 1;
    if (progreso >= 1) {
      const pedido = siguiente;
      siguiente = null; terminar();
      if (pedido) solicitar(pedido.indice, pedido.manual);
    }
  }
  function dibujarNotas(dt) {
    posicionNotas = orbita.pintar(dt, tiempo, progreso, pausa || !!agarre, reducido.matches, giro, suaveRatonX, suaveRatonY);
  }
  function elegir(i) {
    // Reiniciar el intervalo sin inmovilizar las notas. Se respeta la pausa explícita.
    if (!destacados.length) return;
    centrarModelo(); solicitar(i, true); control();
  }
  $("#reproduccion").addEventListener("click", () => {
    pausa = !pausa;
    if (pausa && !viaje && !reducido.matches) orbita.colocar();
    control(); arrancar();
  });
  grupoNotas.addEventListener("focusin", e => {
    if (e.target.matches(":focus-visible") && !viaje && !reducido.matches) {
      orbita.colocar(); arrancar();
    }
  });
  $("#miniaturas").addEventListener("keydown", e => {
    const orden = {ArrowUp:-1, ArrowLeft:-1, ArrowDown:1, ArrowRight:1};
    if (orden[e.key] && destacados.length) {
      e.preventDefault(); elegir(destino() + orden[e.key]); $$(".muestra")[destino()]?.focus();
    }
  });
  acciones.addEventListener("pointerenter", e => { encima = e.pointerType === "mouse"; });
  acciones.addEventListener("pointerleave", () => { encima = false; });

  // 03 · Una sola línea de tiempo para cámara, rotación, cambio de perfume y nube.
  const atomizador = BrumaElixir.crear(lienzo);
  let visor = null, listo = false, tiempo = 0, cambio = 2, giro = 0, vuelta = null;
  let agarre = null, objetivo = 0, previo = 0, inicioVuelta = 0;
  let puntero = 0, inclinacion = 0, ratonX = 0, ratonY = 0, suaveRatonX = 0, suaveRatonY = 0, rotarHasta = 0, altitud = 0;
  const TAU = Math.PI * 2;
  const suave = t => t*t*(3 - 2*t);
  let fondos = [];

  function crearFondos() {
    escena.querySelectorAll("img.fondo").forEach(img => img.remove());
    fondos = destacados.map((p, i) => {
      const f = new Image(); f.alt = ""; f.className = "fondo";
      if (!i) f.fetchPriority = "high";
      f.src = p.ambiente;
      escena.append(f);
      return f;
    });
  }
  const clave3d = p => p && p.visual3d ? p.visual3d : null;
  function seleccionarModelo(animar) {
    if (agarre) gesto.classList.remove("agarrado");
    cambio = animar && !reducido.matches ? 0 : 2;
    giro = objetivo = 0; vuelta = null; agarre = null; puntero = 0; inclinacion = 0; ratonX = 0; ratonY = 0;
    fondos.forEach((img, i) => img.classList.toggle("activa", i === actual));
    sincronizar();
    arrancar();
  }
  function sincronizar() {
    const p = destacados[actual];
    const clave = clave3d(p);
    listo = !!(visor && clave && visor.disponible(clave) && fondos[actual] && fondos[actual].naturalWidth);
    modelo.hidden = girar.hidden = !listo;
    portada.classList.toggle("con-modelo", listo);
    if (listo) dibujar();
    if (p) girar.setAttribute("aria-label", "Girar el frasco de " + p.nombre + " 360 grados");
  }
  function cargarVisor() {
    if (!destacados.length) return;
    try { visor = FrascosElixir.iniciar(vidrio); } catch { visor = null; }
    if (!visor) { sincronizar(); return; }
    const vivo = visor;
    destacados.forEach((p, i) => {
      Promise.all([vivo.preparar(p), fondos[i].decode()]).then(() => {
        if (visor === vivo && actual === i) { sincronizar(); arrancar(); }
      }).catch(() => { if (visor === vivo && actual === i) sincronizar(); });
    });
  }
  vidrio.addEventListener("webglcontextlost", e => { e.preventDefault(); visor = null; sincronizar(); });
  vidrio.addEventListener("webglcontextrestored", cargarVisor);
  function redimensionar() {
    orbita.medir(); atomizador.adaptar(escena, grupoNotas); dibujarNotas(0); dibujar();
  }
  function dibujar() {
    const p = destacados[actual];
    const clave = clave3d(p);
    if (!listo || !clave) return;
    const indice = ["oud", "fleur", "azur", "ambre"].indexOf(clave);
    const ondas = reducido.matches ? 0 : 1;
    const salida = viaje && !viaje.cambiado ? suavizar(.045,.415,progreso) : 0;
    const entrada = Math.pow(Math.max(0, 1 - cambio / 1.17), 3);
    const aire = Math.sin(tiempo * 1.52 + actual * 1.82) * ondas;
    const base = [-.205,.09,-.11,.15][indice] || 0;
    const guiño = Math.sin(tiempo * 1.14 + actual) * .112 * ondas;
    const ry = giro + base + guiño + inclinacion * .22 + entrada * 2.38 - salida * 1.47;
    const rz = ([.092,-.107,.093,-.078][indice] || 0) + aire * .027 - entrada * .12 + salida * .08;
    const rx = -.044 + Math.sin(tiempo * .8) * .042 * ondas + altitud;
    const y = .026 * aire - .07 * entrada + .045 * salida;
    visor.dibujar(clave, ry, rz, rx, y, 1 - .38 * entrada - .21 * salida, tiempo);
  }
  function rotar() {
    if (!listo) return;
    pasado = 0;
    centrarModelo();
    inicioVuelta = giro;
    objetivo = Math.floor(giro / TAU + .5) * TAU + TAU;
    vuelta = 0; arrancar();
  }
  girar.addEventListener("click", rotar);
  gesto.addEventListener("pointerdown", e => {
    if (e.button !== 0 || !e.isPrimary) return;
    gesto.setPointerCapture(e.pointerId);
    agarre = {x:e.clientX,y:e.clientY,base:giro,id:e.pointerId,movido:false};
    vuelta = null; objetivo = giro; pasado = 0; gesto.classList.add("agarrado"); arrancar();
  });
  gesto.addEventListener("pointermove", e => {
    if (!agarre || agarre.id !== e.pointerId) return;
    const dx = e.clientX - agarre.x;
    if (Math.abs(dx) > 4) agarre.movido = true;
    objetivo = agarre.base + dx * TAU / (Math.max(180, gesto.clientWidth) * 1.35);
    altitud = Math.max(-.28, Math.min(.28, (e.clientY - agarre.y) / 600));
    arrancar();
  });
  function soltar(e) {
    if (!agarre || e.pointerId !== agarre.id) return;
    const clic = e.type === "pointerup" && !agarre.movido;
    agarre = null; gesto.classList.remove("agarrado");
    if (clic) rotar();
    else { rotarHasta = tiempo + .48; arrancar(); }
  }
  ["pointerup","pointercancel","lostpointercapture"].forEach(ev => gesto.addEventListener(ev, soltar));
  portada.addEventListener("pointermove", e => {
    if (e.pointerType === "mouse" && !reducido.matches) {
      puntero = (e.clientX / innerWidth - .5) * 1.4;
      ratonX = Math.max(-1, Math.min(1, (e.clientX / innerWidth - .5) * 2));
      ratonY = Math.max(-1, Math.min(1, (e.clientY / innerHeight - .5) * 2));
    }
  });
  portada.addEventListener("pointerleave", () => { puntero = 0; ratonX = 0; ratonY = 0; });
  let toque;
  portada.addEventListener("touchstart", e => {
    toque = !e.target.closest("a,button,#gesto") && e.touches.length === 1 ? e.touches[0] : null;
  }, {passive:true});
  portada.addEventListener("touchend", e => {
    if (!toque) return;
    const dx = e.changedTouches[0].clientX - toque.clientX;
    const dy = e.changedTouches[0].clientY - toque.clientY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.7) elegir(destino() + (dx < 0 ? 1 : -1));
    toque = null;
  }, {passive:true});

  function fotograma(ahora) {
    raf = 0;
    if (document.hidden || !visible || panel.open) return;
    const dt = Math.min(Math.max(0, ahora - ultimo), 155);
    if (dt < 1000 / 65 && !agarre) { raf = requestAnimationFrame(fotograma); return; }
    ultimo = ahora;
    const activo = viaje || !pausa || orbita.pendiente() || agarre || vuelta !== null || cambio < 1.6 || rotarHasta > tiempo || Math.abs(giro - objetivo) > .001 || Math.abs(altitud) > .001 || Math.abs(ratonX - suaveRatonX) > .004 || Math.abs(ratonY - suaveRatonY) > .004;
    if (!activo) return;
    tiempo += dt / 1000; cambio += dt / 1000;
    if (!viaje && !pausa && !agarre && vuelta === null && !encima && !acciones.contains(document.activeElement)
        && !orbita.detenida() && !portada.querySelector(".muestra:focus-visible")) pasado += dt;
    if (!viaje && pasado >= duracion && destacados.length > 1) solicitar(actual + 1);
    avanzar(dt / 1000);
    actualizarBarra();
    if (vuelta !== null) {
      vuelta = Math.min(1, vuelta + dt / (reducido.matches ? 2600 : 2120));
      giro = inicioVuelta + (objetivo - inicioVuelta) * suave(vuelta);
      if (vuelta >= 1) { vuelta = null; giro = objetivo = 0; }
    } else {
      if (!agarre && tiempo >= rotarHasta) objetivo = Math.round(objetivo / TAU) * TAU;
      giro += (objetivo - giro) * (1 - Math.exp(-dt / (agarre ? 42 : 175)));
    }
    if (!agarre) altitud *= Math.exp(-dt / 120);
    const suavizado = 1 - Math.exp(-dt / 215);
    inclinacion += (puntero - inclinacion) * suavizado;
    suaveRatonX += (ratonX - suaveRatonX) * suavizado;
    suaveRatonY += (ratonY - suaveRatonY) * suavizado;
    dibujar(); dibujarNotas(dt / 1000);
    if (!reducido.matches && (tiempo - previo > .032 || viaje || cambio < 1.6)) {
      atomizador.pintar(tiempo, progreso, destacados[actual]?.luz || "242,152,75", posicionNotas, orbita.rastro);
      previo = tiempo;
    }
    if (!raf) raf = requestAnimationFrame(fotograma);
  }
  function arrancar() {
    if (raf || !visible || document.hidden || panel.open) return;
    ultimo = performance.now(); raf = requestAnimationFrame(fotograma);
  }
  document.addEventListener("visibilitychange", () => { pausaVisual(); arrancar(); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; pausaVisual(); arrancar(); }).observe(portada);
  window.addEventListener("resize", redimensionar);
  reducido.addEventListener("change", () => {
    if (!destacados.length) return;
    const indice = destino(); siguiente = null; terminar();
    pausa = reducido.matches; control(); atomizador.limpiar(); mostrar(indice); redimensionar();
  });

  // 04 · Catálogo (consume los productos activos que llegan de /api/perfumes).
  function iniciarFiltros() {
    const filtros = ["Todas", ...new Set(productos.map(p => p.familia).filter(Boolean))];
    $("#filtros").innerHTML = filtros.map(f => `<button type="button" data-accion="filtrar" data-familia="${escapar(f)}">${escapar(f)}</button>`).join("");
  }
  function listar(familia) {
    familiaActual = familia || "Todas";
    const lista = productos.filter(p => familiaActual === "Todas" || p.familia === familiaActual);
    $$("#filtros button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.familia === familiaActual)));
    $("#productos").innerHTML = lista.length ? lista.map(p => `<article class="tarjeta" style="--tono:${escapar(p.tono || "127,21,10")}" data-id="${escapar(p.id)}">
      <button type="button" class="preview" data-accion="ficha" data-id="${escapar(p.id)}" aria-label="Ver detalles de ${escapar(p.nombre)}">
        ${foto(p)}
        ${p.mas_vendido ? '<span class="etiqueta-vendido">Más vendido</span>' : ""}
        ${descuentoDe(p) > 0 ? `<span class="descuento-sello" aria-hidden="true">-${descuentoDe(p)}%</span>` : ""}
      </button>
      ${favorito(p)}
      <div class="datos-tarjeta">
        <div>
          <p class="marca-producto">${escapar(p.marca || "Elixir Parfum")}</p>
          <h3><button type="button" data-accion="ficha" data-id="${escapar(p.id)}">${escapar(p.nombre)}</button></h3>
          <p class="detalle-min">${formato(p)}</p>
          <span class="valor-producto">${precioHtml(p)}</span>
          <span class="stock-tarjeta ${claseStock(p)}">${escapar(textoStockCorto(p))}</span>
        </div>
        <button type="button" class="icono rapido" aria-label="${enStock(p) ? "Añadir a la bolsa " + escapar(p.nombre) : escapar(p.nombre) + " agotado"}" data-accion="agregar" data-id="${escapar(p.id)}" ${enStock(p) ? "" : "disabled"}>${icono("mas")}</button>
      </div>
    </article>`).join("") : '<p class="catalogo-vacio">No hay fragancias disponibles por ahora.</p>';
    $("#coincidencias").textContent = lista.length + (lista.length === 1 ? " fragancia" : " fragancias");
    pintarModos();
  }
  function refrescarModo() {
    pintarModos();
    const p = destacados[actual];
    if (p) {
      $$("[data-precio-portada]").forEach(el => { el.textContent = formatoMoneda(precioDe(p)); });
      $$("[data-precio-antes-portada]").forEach(el => { el.textContent = formatoMoneda(precioListaDe(p)); });
    }
    listar(familiaActual);
    if (!panel.open) return;
    if (vista === "ficha" && fichaActual) {
      const pf = porId(fichaActual.id);
      if (pf) abrir("ficha", pf.nombre, fichaHtml(pf, fichaActual.sugerencia, fichaActual.volver));
    } else if (vista === "directo" && pedidoDirectoId) {
      const pd = porId(pedidoDirectoId);
      if (pd) pedirUno(pd);
    } else if (vista === "bolsa") {
      verBolsa();
    }
  }
  function navegacion() {
    const sy = window.scrollY || window.pageYOffset || 0;
    $("#cabecera").classList.toggle("desplazada", sy > 4);
    let id = "inicio";
    for (const s of $$("main section")) if (s.getBoundingClientRect().top < innerHeight * .4) id = s.id;
    if (innerHeight + sy >= document.documentElement.scrollHeight - 4) id = "esencia";
    $$(".enlaces a").forEach(a => {
      if (a.hash === "#" + id) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", navegacion, {passive:true});
  window.addEventListener("hashchange", () => setTimeout(navegacion, 50));
  window.addEventListener("pageshow", navegacion);

  // 05 · Ventanas de producto, búsqueda, guía y selección local
  let vista = "", consulta = "", origen = "";
  let fichaActual = null, pedidoDirectoId = null, pedidoActual = null, pedidoAbierto = null;
  let galeriaActual = { id: null, indice: 0 };
  function abrir(tipo, titulo, html) {
    vista = tipo;
    $("#titulo-panel").textContent = titulo;
    contenido.innerHTML = html;
    if (!panel.open) {
      if (typeof panel.showModal === "function") panel.showModal();
      else panel.setAttribute("open", "");
    }
    pausaVisual();
    panel.scrollTop = 0;
    $("#titulo-panel").focus({preventScroll:true});
  }
  function cerrar() { panel.close(); }
  panel.addEventListener("close", () => {
    vista = ""; origen = ""; fichaActual = null; pedidoDirectoId = null; pedidoActual = null; pedidoAbierto = null;
    galeriaActual = { id: null, indice: 0 };
    pausaVisual(); arrancar();
  });
  panel.addEventListener("click", e => {
    if (e.target !== panel) return;
    const r = panel.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) cerrar();
  });
  const irCatalogo = '<a class="boton" href="#catalogo" data-accion="cerrar">Explorar catálogo</a>';
  const botonAgregar = p => `<button type="button" class="boton" data-accion="agregar" data-id="${escapar(p.id)}" ${enStock(p) ? "" : "disabled"}>${icono("bolsa")}${enStock(p) ? "Añadir a la bolsa" : "Agotado"}</button>`;

  function calcularPedido(lineas) {
    return PedidosElixir.preparar(lineas, { ...TIENDA, productos }, {
      modo: modoPrecio, entrega: entregaElegida, destino: destinoElegido
    });
  }
  function accionesPedido(lineas) {
    pedidoActual = { lineas };
    const { enlace, texto } = calcularPedido(lineas);
    pedidoAbierto = { enlace, texto };
    const esLocal = entregaElegida === "Delivery local";
    return `<div class="resumen-modo"><span>Precios <strong>${modoPrecio === "mayor" ? "Mayor" : "Detal"}</strong></span>${selectorModo("claro")}</div>
      <div class="entrega-pedido">
        <p class="etiqueta">Tipo de entrega</p>
        <div class="entrega-opciones" role="group" aria-label="Tipo de entrega">
          <button type="button" data-accion="entrega" data-entrega="Delivery local" aria-pressed="${esLocal}">Delivery local</button>
          <button type="button" data-accion="entrega" data-entrega="Envío nacional" aria-pressed="${!esLocal}">Envío nacional</button>
        </div>
        <label for="destino-pedido">Ciudad o zona de entrega <span>(opcional)</span></label>
        <input type="text" id="destino-pedido" maxlength="120" autocomplete="off" placeholder="${esLocal ? "Ej.: Chacao, Caracas" : "Ej.: Valencia, Carabobo"}" value="${escapar(destinoElegido)}">
      </div>
      <div class="pedido-wa">
        ${enlace ? `<a class="boton whatsapp" id="enlace-whatsapp" href="${escapar(enlace)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${icono("whatsapp")}Pedir por WhatsApp</a>` : '<p class="aviso-pedido">Falta el número de la tienda. Puedes copiar tu pedido.</p>'}
        <p class="nota">El mensaje se abre en WhatsApp para que confirmes el envío. La tienda te indicará disponibilidad, costo de entrega y forma de pago.</p>
        <details><summary>Ver mensaje del pedido</summary><p class="texto-pedido" id="texto-pedido">${escapar(texto)}</p></details>
        <button type="button" class="copiar-pedido" data-accion="copiar">${icono("copiar")}Copiar pedido</button>
        <div id="estado-copia" role="status"></div>
      </div>`;
  }
  function actualizarPedidoDinamico() {
    if (!pedidoActual) return;
    const resultado = calcularPedido(pedidoActual.lineas);
    pedidoAbierto = { enlace: resultado.enlace, texto: resultado.texto };
    const enlaceEl = $("#enlace-whatsapp");
    if (enlaceEl) {
      if (resultado.enlace) enlaceEl.setAttribute("href", resultado.enlace);
      else enlaceEl.removeAttribute("href");
    }
    const textoEl = $("#texto-pedido");
    if (textoEl) textoEl.textContent = resultado.texto;
    const estado = $("#estado-copia");
    if (estado) estado.innerHTML = "";
  }
  function pintarEntrega() {
    $$(".entrega-opciones button").forEach(b => {
      const esNacional = b.dataset.entrega === "Envío nacional";
      b.setAttribute("aria-pressed", String(esNacional === (entregaElegida === "Envío nacional")));
    });
    const campo = $("#destino-pedido");
    if (campo) campo.placeholder = entregaElegida === "Delivery local" ? "Ej.: Chacao, Caracas" : "Ej.: Valencia, Carabobo";
  }
  contenido.addEventListener("input", e => {
    if (e.target.id === "destino-pedido") {
      destinoElegido = e.target.value.slice(0, 120);
      actualizarPedidoDinamico();
    }
  });
  function pedirUno(p) {
    if (!p) return;
    pedidoDirectoId = p.id;
    abrir("directo", "Pedido directo", `<div class="linea">${linea(p)}</div>
      <p class="nota">Vas a pedir una unidad de ${escapar(p.nombre)}. Tu bolsa se mantiene aparte.</p>
      <p class="stock-linea ${claseStock(p)}">${escapar(textoStock(p))}</p>
      ${accionesPedido([[p.id, 1]])}
      <button type="button" class="boton secundario" data-accion="agregar" data-id="${escapar(p.id)}" ${enStock(p) ? "" : "disabled"}>Añadir a la bolsa y ajustar cantidad</button>`);
  }
  function galeriaFichaHtml(p) {
    const fotos = fotosDe(p);
    if (!fotos.length) return `<div class="preview" style="--tono:${escapar(p.tono || "127,21,10")}">${foto(p)}</div>`;
    const total = fotos.length;
    const indice = galeriaActual.id === p.id ? ((galeriaActual.indice % total) + total) % total : 0;
    const descuento = descuentoDe(p);
    return `<div class="galeria-producto">
      <div class="preview" style="--tono:${escapar(p.tono || "127,21,10")}">
        <span class="foto-producto"><img data-galeria-principal src="${escapar(fotos[indice])}" alt="${escapar(p.nombre)} - foto ${indice + 1}" draggable="false"></span>
        ${descuento > 0 ? `<span class="galeria-descuento">-${descuento}%</span>` : ""}
        ${total > 1 ? `<button type="button" class="galeria-flecha galeria-flecha--anterior" data-accion="foto-anterior" aria-label="Foto anterior">‹</button>
        <button type="button" class="galeria-flecha galeria-flecha--siguiente" data-accion="foto-siguiente" aria-label="Foto siguiente">›</button>
        <span class="galeria-contador" data-galeria-contador aria-live="polite">${indice + 1} / ${total}</span>` : ""}
      </div>
      ${total > 1 ? `<div class="galeria-miniaturas" role="group" aria-label="Fotos de ${escapar(p.nombre)}">${fotos.map((url, i) => `<button type="button" class="galeria-mini" data-accion="foto" data-indice="${i}" aria-pressed="${i === indice}" aria-label="Ver foto ${i + 1} de ${total}"><img src="${escapar(url)}" alt="" loading="lazy" decoding="async"></button>`).join("")}</div>` : ""}
    </div>`;
  }
  function actualizarGaleria(p) {
    const fotos = fotosDe(p);
    if (!fotos.length) return;
    const total = fotos.length;
    const indice = ((galeriaActual.indice % total) + total) % total;
    galeriaActual = { id: p.id, indice };
    const principal = contenido.querySelector("[data-galeria-principal]");
    if (principal) {
      principal.src = fotos[indice];
      principal.alt = `${p.nombre} - foto ${indice + 1}`;
    }
    contenido.querySelectorAll("[data-accion='foto']").forEach(boton => {
      boton.setAttribute("aria-pressed", String(Number(boton.dataset.indice) === indice));
    });
    const contador = contenido.querySelector("[data-galeria-contador]");
    if (contador) contador.textContent = `${indice + 1} / ${total}`;
  }
  function fichaHtml(p, sugerencia, volver) {
    const hayStock = enStock(p);
    return `${galeriaFichaHtml(p)}
      <div class="fila ficha">
        <div>
          <p class="etiqueta">${sugerencia ? "Tu recomendación" : escapar([p.familia, p.publico, p.marca].filter(Boolean).join(" · "))}</p>
          <p class="ficha-precio-linea">${formato(p)} · ${precioHtml(p)}</p>
          <span class="stock-linea ${claseStock(p)}">${escapar(textoStock(p))}</span>
        </div>${favorito(p)}
      </div>
      <div class="resumen-modo"><span>Precio <strong>${modoPrecio === "mayor" ? "Mayor" : "Detal"}</strong></span>${selectorModo("claro")}</div>
      <p>${escapar(p.frase)}</p>
      <dl class="piramide">${etapas.map((k,i) => `<div><dt>${k}</dt><dd>${motivo(p,i)}${escapar(p.notas?.[i] || "Por definir")}</dd></div>`).join("")}${p.intensidad ? `<div><dt>Intensidad</dt><dd>${escapar(p.intensidad)}</dd></div>` : ""}</dl>
      ${p.momento ? `<p>${escapar(p.momento)}</p>` : ""}${botonAgregar(p)}
      <button type="button" class="boton secundario directo-ficha" data-accion="directo" data-id="${escapar(p.id)}" ${hayStock ? "" : "disabled"}>${icono("whatsapp")}Pedir este perfume por WhatsApp</button>
      ${volver ? `<button type="button" class="boton secundario" data-accion="${escapar(origen)}">${escapar(volver)}</button>` : ""}`;
  }
  function verFicha(p, sugerencia = false) {
    if (!p) return;
    if (vista !== "ficha") origen = vista;
    if (galeriaActual.id !== p.id) galeriaActual = { id: p.id, indice: 0 };
    const volver = {buscar:"Volver a la búsqueda",favoritos:"Volver a favoritos",bolsa:"Volver a la bolsa",guia:"Repetir la guía"}[origen];
    fichaActual = { id: p.id, sugerencia, volver };
    abrir("ficha", p.nombre, fichaHtml(p, sugerencia, volver));
  }
  const linea = p => `<button type="button" class="seleccion" data-accion="ficha" data-id="${escapar(p.id)}">${foto(p)}
      <span><span class="nombre">${escapar(p.nombre)}</span><span class="detalle-min">${formato(p)} · <span class="stock-linea ${claseStock(p)}">${escapar(textoStockCorto(p))}</span></span><span class="precio-linea">${precioHtml(p)}</span></span></button>`;
  const resultados = lista => lista.map(p => `<div class="linea">${linea(p)}<div class="controles">${favorito(p)}
    <button type="button" class="icono rapido" aria-label="${enStock(p) ? "Añadir a la bolsa " + escapar(p.nombre) : escapar(p.nombre) + " agotado"}" data-accion="agregar" data-id="${escapar(p.id)}" ${enStock(p) ? "" : "disabled"}>${icono("mas")}</button></div></div>`).join("");
  function verFavoritos() {
    const lista = productos.filter(p => favoritos.has(String(p.id)));
    abrir("favoritos", "Favoritos", lista.length ? resultados(lista) :
      '<div class="vacia"><h3>Aún no tienes favoritos.</h3><p>Toca el corazón en el catálogo para guardar una fragancia.</p></div>' + irCatalogo);
  }
  function buscar() {
    if (vista !== "ficha") consulta = "";
    abrir("buscar", "Buscar perfumes", `<label for="busqueda">Nombre, marca, familia o nota olfativa</label>
      <input type="search" id="busqueda" placeholder="Prueba con rosa, ámbar o menta" autocomplete="off">
      <div id="resultados" aria-live="polite"></div>`);
    const campo = $("#busqueda"), limpio = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const filtrar = () => {
      consulta = campo.value;
      const terminos = limpio(consulta).trim().split(/\s+/).filter(Boolean);
      const lista = productos.filter(p => {
        const texto = limpio([p.nombre, p.marca, p.familia, p.publico, p.tipo, ...(p.notas || [])].join(" "));
        return terminos.every(t => texto.includes(t));
      });
      $("#resultados").innerHTML = lista.length ? resultados(lista) : '<p class="vacia">No hay coincidencias. Prueba con otra nota o familia.</p>';
    };
    campo.value = consulta;
    campo.addEventListener("input", filtrar);
    filtrar(); campo.focus();
  }
  function guia() {
    abrir("guia", "Tu fragancia", `<p>¿Qué aroma te gustaría llevar hoy?</p>
      ${productos.map(p => `<button type="button" class="selector" data-accion="sugerir" data-id="${escapar(p.id)}">
        ${escapar(p.familia === "Fresca" ? "Fresco" : p.familia === "Amaderada" ? "Amaderado" : p.familia)}
        <small>${escapar(p.notas?.[1] || "")} · ${escapar(p.notas?.[2] || "")}</small></button>`).join("")}`);
  }
  function menu() {
    abrir("menu", "Elixir Parfum", `<a class="selector" href="#inicio" data-accion="cerrar">Inicio</a>
      <a class="selector" href="#catalogo" data-accion="cerrar">Catálogo</a>
      <a class="selector" href="#esencia" data-accion="cerrar">Nuestra esencia</a>
      <button type="button" class="selector" data-accion="guia">Encuentra tu fragancia</button>`);
  }
  function verBolsa(foco = "") {
    if (!bolsa.size) {
      abrir("bolsa","Tu bolsa",'<div class="vacia"><h3>Tu bolsa está vacía.</h3><p>Elige un perfume para empezar tu selección.</p></div>' + irCatalogo);
      return;
    }
    const subtotal = calcularPedido(bolsa).subtotal;
    const filas = [...bolsa].map(([id,n]) => {
      const p = porId(id);
      if (!p) return "";
      const maximo = Math.min(99, stockDe(p));
      return `<div class="linea">
        <button type="button" class="icono" style="width:auto;height:auto" data-accion="ficha" data-id="${escapar(id)}" aria-label="Detalles de ${escapar(p.nombre)}">${foto(p)}</button>
        <div style="flex:1"><span class="nombre">${escapar(p.nombre)}</span>
          <span class="detalle-min">${Number(p.ml) || 0} ml · ${formatoMoneda(precioDe(p))} c/u (${modoPrecio === "mayor" ? "Mayor" : "Detal"})${descuentoDe(p) > 0 ? ` · <b class="descuento-etiqueta">-${descuentoDe(p)}%</b>` : ""}</span>
          <span class="stock-linea ${claseStock(p)}">${escapar(textoStockCorto(p))}</span>
          <div class="unidades">
            <button type="button" class="icono" id="menos-${escapar(id)}" data-accion="restar" data-id="${escapar(id)}" aria-label="Restar una unidad de ${escapar(p.nombre)}" ${n === 1 ? "disabled" : ""}>${icono("menos")}</button>
            <span>${n}</span>
            <button type="button" class="icono" id="mas-${escapar(id)}" data-accion="agregar" data-id="${escapar(id)}" aria-label="Sumar una unidad de ${escapar(p.nombre)}" ${n >= maximo ? "disabled" : ""}>${icono("mas")}</button>
          </div>
        </div>
        <button type="button" class="icono" data-accion="eliminar" data-id="${escapar(id)}" aria-label="Eliminar ${escapar(p.nombre)}">${icono("papelera")}</button>
      </div>`;
    }).join("");
    const scroll = panel.scrollTop;
    abrir("bolsa", "Tu bolsa", filas + `<div class="fila subtotal"><span>Subtotal (${escapar(moneda)})</span><strong>${subtotal}</strong></div>
      ${accionesPedido(bolsa)}
      <button type="button" class="boton secundario" data-accion="cerrar">Seguir explorando</button>`);
    if (foco) {
      panel.scrollTop = scroll;
      const btn = document.getElementById(foco);
      if (btn && !btn.disabled) btn.focus({preventScroll:true});
    }
  }
  async function copiar() {
    if (!pedidoAbierto) return;
    const salida = $("#estado-copia");
    const resumen = pedidoAbierto.texto;
    try {
      await navigator.clipboard.writeText(resumen);
      salida.innerHTML = '<p class="respuesta">Pedido copiado.</p>';
      aviso("Pedido copiado.", true);
    } catch {
      salida.innerHTML = '<label class="nota" for="resumen">Selecciona el texto y usa Copiar.</label><textarea readonly id="resumen"></textarea>';
      const txt = salida.querySelector("textarea");
      txt.value = resumen; txt.focus(); txt.select();
    }
  }

  document.addEventListener("click", e => {
    const b = e.target.closest("[data-accion]");
    if (!b || b.disabled) return;
    const {accion, id, indice, familia, modo, entrega} = b.dataset;
    const p = id !== undefined ? porId(id) : undefined;
    switch (accion) {
      case "cerrar": cerrar(); break;
      case "elegir": elegir(Number(indice)); break;
      case "filtrar": listar(familia); break;
      case "modo": {
        const nuevo = modo === "mayor" ? "mayor" : "detal";
        if (nuevo === modoPrecio) break;
        modoPrecio = nuevo;
        try { localStorage.setItem("elixir-modo-precio", modoPrecio); } catch { /* sin almacenamiento */ }
        refrescarModo();
        break;
      }
      case "entrega":
        entregaElegida = entrega === "Envío nacional" ? "Envío nacional" : "Delivery local";
        pintarEntrega();
        actualizarPedidoDinamico();
        break;
      case "foto": {
        const pf = fichaActual ? porId(fichaActual.id) : null;
        if (!pf) break;
        const total = fotosDe(pf).length;
        const elegida = Number(indice);
        if (elegida >= 0 && elegida < total) {
          galeriaActual = { id: pf.id, indice: elegida };
          actualizarGaleria(pf);
        }
        break;
      }
      case "foto-anterior":
      case "foto-siguiente": {
        const pf = fichaActual ? porId(fichaActual.id) : null;
        if (!pf) break;
        const total = fotosDe(pf).length;
        if (total < 2) break;
        const base = galeriaActual.id === pf.id ? galeriaActual.indice : 0;
        galeriaActual = { id: pf.id, indice: base + (accion === "foto-siguiente" ? 1 : -1) };
        actualizarGaleria(pf);
        break;
      }
      case "notas": if (p) verNotas(p, Number(indice)); break;
      case "ficha": if (p) verFicha(p); break;
      case "menu": menu(); break;
      case "guia": guia(); break;
      case "sugerir": if (p) verFicha(p, true); break;
      case "favoritos": verFavoritos(); break;
      case "guardar":
        if (!p) break;
        if (favoritos.has(id)) favoritos.delete(id); else favoritos.add(id);
        actualizar();
        aviso(p.nombre + (favoritos.has(id) ? " guardado en favoritos" : " eliminado de favoritos"), true);
        if (vista === "favoritos") verFavoritos();
        break;
      case "bolsa": verBolsa(); break;
      case "buscar": buscar(); break;
      case "directo":
        if (p && enStock(p)) pedirUno(p);
        else if (p) aviso(p.nombre + " está agotado", true);
        break;
      case "copiar": copiar(); break;
      case "musica": alternarMusica(); break;
      case "agregar":
      case "restar":
      case "eliminar": {
        if (!p) break;
        if (accion !== "eliminar" && !enStock(p)) { aviso(p.nombre + " está agotado", true); break; }
        const actuales = bolsa.get(id) || 0;
        const maximo = Math.min(99, stockDe(p));
        if (accion === "agregar" && actuales >= maximo) {
          aviso("Solo hay " + stockDe(p) + " unidades disponibles de " + p.nombre, true);
          break;
        }
        const cantidad = accion === "eliminar" ? 0 : Math.min(maximo, Math.max(0, actuales + (accion === "agregar" ? 1 : -1)));
        if (cantidad > 0) bolsa.set(id, cantidad); else bolsa.delete(id);
        actualizar(); verBolsa(vista === "bolsa" ? b.id : "");
        aviso(p.nombre + ", unidades en la bolsa: " + cantidad);
        break;
      }
      default: break;
    }
  });

  function pantallaVacia() {
    portada.classList.add("sin-catalogo");
    $("#texto-portada").innerHTML = `<p class="etiqueta">Elixir Parfum</p>
      <h1 class="largo">Próximamente</h1>
      <p class="descripcion">No hay fragancias disponibles en este momento.</p>`;
    acciones.hidden = true;
    $("#miniaturas").hidden = true;
    $(".control").hidden = true;
    $("#girar").hidden = true;
    grupoNotas.innerHTML = "";
  }

  async function iniciarAplicacion() {
    const datos = await APIElixir.cargarCatalogo();
    productos = datos.productos;
    destacados = productos.slice(0, 4);
    fuenteCatalogo = datos.fuente;
    document.documentElement.dataset.catalogo = fuenteCatalogo;

    $("#modo-catalogo").innerHTML = selectorModo("claro");
    iniciarFiltros();
    cargarPreferencias();
    pintarModos();

    if (destacados.length) {
      prepararMiniaturas();
      crearFondos();
      mostrar(0);
      control();
    } else {
      pantallaVacia();
    }
    listar("Todas");
    actualizar();
    navegacion();
    if (destacados.length) {
      redimensionar();
      cargarVisor();
      arrancar();
    }
  }

  iniciarAplicacion();
})();
