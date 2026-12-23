/* Vistas compartidas V9 por la landing y la vista previa del panel.
   No modifica estado global: recibe el producto ya preparado por APIElixir/NotasElixir. */
const VistasElixir = (() => {
  "use strict";
  const ETAPAS = ["Salida", "Corazón", "Fondo"];
  const escapar = t => String(t ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
  const monedaActual = () => (typeof TIENDA !== "undefined" && TIENDA && TIENDA.moneda) || "USD";
  const formatos = new Map();
  function formatoMoneda(valor, moneda = monedaActual()) {
    if (!formatos.has(moneda)) {
      formatos.set(moneda, new Intl.NumberFormat("es-VE", {
        style: "currency", currency: moneda, currencyDisplay: "narrowSymbol",
        minimumFractionDigits: 2, maximumFractionDigits: 2
      }));
    }
    return formatos.get(moneda).format(Number(valor) || 0);
  }
  const icono = id => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
  const normalizarDescuento = p => Math.min(90, Math.max(0, Math.round(Number(p && p.descuento) || 0)));
  const precioLista = (p, modo = "detal") => modo === "mayor"
    ? Number(p?.precio_mayor ?? p?.precio ?? 0)
    : Number(p?.precio_detal ?? p?.precio ?? 0);
  // Mismo redondeo que 02-scripts/03-pedidos.js: descuento por unidad y después por cantidad.
  const precioDe = (p, modo = "detal") => PedidosElixir.precioCentimos(precioLista(p, modo), normalizarDescuento(p)) / 100;
  const etiquetaModo = (modo = "detal") => modo === "mayor" ? "Al mayor" : "Al detal";
  const stockDe = p => Math.max(0, Number(p?.stock) || 0);
  const enStock = p => stockDe(p) > 0;
  const claseStock = p => stockDe(p) <= 0 ? "agotado" : stockDe(p) <= 3 ? "pocas" : "";
  const textoStock = p => stockDe(p) === 1 ? "Última unidad" : stockDe(p) <= 0 ? "Agotado" : stockDe(p) <= 3 ? `Últimas ${stockDe(p)} unidades` : `${stockDe(p)} disponibles`;
  const textoStockCorto = p => stockDe(p) <= 0 ? "Agotado" : `${stockDe(p)} en stock`;

  // Imagen individual (API) o frasco de la lámina local (modo demostración).
  const fotoHtml = (p, clase = "") => p.fuente === "api" && !p.imagen_url
    ? '<span class="sin-foto">Sin foto</span>'
    : p.imagen_url
    ? `<span class="foto-producto ${clase}" aria-hidden="true"><img src="${escapar(p.imagen_url)}" alt="" draggable="false" loading="lazy" decoding="async"></span>`
    : `<span class="frasco ${escapar(p.id)} ${clase}" aria-hidden="true"><img src="${escapar(p.frasco)}" style="--centro:${Number(p.posicion ?? 50)}" alt="" draggable="false"></span>`;
  const imagenRespaldo = p => !p.visual3d && !p.imagen_url ? "" : p.visual3d
    ? `<span class="frasco ${escapar(p.id)}" aria-hidden="true"><img src="${escapar(p.frasco)}" style="--centro:${Number(p.posicion ?? 50)}" alt="" draggable="false"></span>`
    : `<span class="foto-producto" aria-hidden="true"><img src="${escapar(p.imagen_url)}" alt="" draggable="false"></span>`;

  function tarifas(p, modo = "detal", { accionModo = "modo" } = {}) {
    const descuento = normalizarDescuento(p);
    return `<div class="tarifas" role="group" aria-label="Precio por unidad en ${escapar(monedaActual())}">
      ${["detal", "mayor"].map(m => `<button type="button" class="${precioLista(p, m) >= 10000 ? "larga" : ""}" data-accion="${escapar(accionModo)}" data-modo="${m}" aria-pressed="${modo === m}">
        <span class="nombre-tarifa">${etiquetaModo(m)}<span aria-hidden="true">✓</span></span>
        <strong>${formatoMoneda(precioDe(p, m))}<small> ${escapar(monedaActual())}</small></strong>
        ${descuento ? `<span class="rebaja"><s>${formatoMoneda(precioLista(p, m))}</s> −${descuento}%</span>` : ""}
      </button>`).join("")}
    </div>`;
  }

  function pintarModos(raiz, modo, accionModo = "modo") {
    raiz.querySelectorAll(`[data-accion="${accionModo}"]`).forEach(b => {
      b.setAttribute("aria-pressed", String(b.dataset.modo === modo));
    });
  }

  const favoriteHtml = (p, activo = false) => `<button type="button" class="icono favorito" data-accion="guardar" data-id="${escapar(p.id)}"
    aria-pressed="${Boolean(activo)}" aria-label="${activo ? "Quitar de favoritos" : "Guardar en favoritos"} ${escapar(p.nombre)}">${icono("corazon")}</button>`;
  const botonAgregar = p => `<button type="button" class="boton" data-accion="agregar" data-id="${escapar(p.id)}" ${enStock(p) ? "" : "disabled"}>${icono("bolsa")}${enStock(p) ? "Añadir a la bolsa" : "Agotado"}</button>`;

  function tarjetaHtml(p, { modo = "detal", esFavorito = false } = {}) {
    const descuento = normalizarDescuento(p);
    const etiquetaStock = claseStock(p)
      ? `<span class="etiqueta-vendido">${escapar(textoStock(p))}</span>`
      : p.mas_vendido ? '<span class="etiqueta-vendido">Más vendido</span>' : "";
    return `<article class="tarjeta" style="--tono:${escapar(p.tono || "127,21,10")}" data-id="${escapar(p.id)}">
      <button type="button" class="preview" data-accion="ficha" data-id="${escapar(p.id)}" aria-label="Ver detalles de ${escapar(p.nombre)}">
        ${fotoHtml(p)}
        ${etiquetaStock}
      </button>
      ${favoriteHtml(p, esFavorito)}
      <div class="datos-tarjeta">
        <div>
          ${p.marca && p.marca !== "Elixir Parfum" ? `<p class="marca-producto">${escapar(p.marca)}</p>` : ""}
          <h3><button type="button" data-accion="ficha" data-id="${escapar(p.id)}">${escapar(p.nombre)}</button></h3>
          <p class="detalle-min">${escapar(p.familia)} · ${Number(p.ml) || 0} ml</p>
          <span class="valor-producto"><small>${etiquetaModo(modo)}</small><strong>${formatoMoneda(precioDe(p, modo))}</strong>${descuento ? `<span class="rebaja"><s>${formatoMoneda(precioLista(p, modo))}</s> −${descuento}%</span>` : ""}</span>
        </div>
        <button type="button" class="icono rapido" aria-label="${enStock(p) ? "Añadir a la bolsa " + escapar(p.nombre) : escapar(p.nombre) + " agotado"}" data-accion="agregar" data-id="${escapar(p.id)}" ${enStock(p) ? "" : "disabled"}>${icono("mas")}</button>
      </div>
    </article>`;
  }

  const sticker = n => n?.imagen ? `<span class="motivo" aria-hidden="true"><img src="${escapar(n.imagen)}" alt="" loading="lazy" decoding="async" draggable="false"></span>` : "";
  const motivo = (p, i) => sticker(p.principales?.[i]);
  const listaNotas = grupo => (grupo || []).map(n => `<span class="nota-item">${sticker(n)}<span>${escapar(n.nombre)}</span></span>`).join("");

  function perfilBreve(p) {
    const familia = String(p.familia || "").trim().toLocaleLowerCase("es");
    const publico = String(p.publico || "").trim().toLocaleLowerCase("es");
    const destinatario = ["mujer", "damas"].includes(publico) ? "para mujer"
      : ["hombre", "caballeros"].includes(publico) ? "para hombre"
      : publico === "unisex" ? "unisex" : publico ? "para " + publico : "";
    const perfil = [familia !== "otras" && familia, destinatario].filter(Boolean).join(" ");
    return perfil ? "Fragancia " + perfil : "";
  }

  function relato(p) {
    const texto = (p.portada || p.frase || "").trim();
    if (texto.length <= 115) return texto;
    const inicio = texto.slice(0, 112);
    return inicio.replace(/\s+\S*$/, "").replace(/[.,;:]$/, "") + "…";
  }

  function acordes(p, { accionNotas = "notas" } = {}) {
    const botones = (p.destacadas || []).map((nota, i) => {
      if (!nota || nota === "Nota" || nota === "Por definir") return "";
      const nombre = escapar(nota);
      const imagen = motivo(p, i);
      // Si la nota no tiene sticker, se conserva la etiqueta legible sin imagen rota.
      const boton = `<button class="acorde" type="button" data-accion="${escapar(accionNotas)}" data-id="${escapar(p.id)}" data-indice="${i}"
        aria-haspopup="dialog" aria-label="${ETAPAS[i]} · ${nombre}. Ver notas de ${escapar(p.nombre)}">
        ${imagen}
        <span class="nombre-acorde"><small>${ETAPAS[i]}</small><span>${nombre}</span></span>
      </button>`;
      return imagen ? boton : boton.replace('class="acorde"', 'class="acorde acorde--texto"');
    }).join("");
    return botones ? `<div class="acordes" role="group" aria-label="Evolución de la fragancia">${botones}</div>` : "";
  }

  function heroHtml(p, { modo = "detal", accionModo = "modo", accionNotas = "notas" } = {}) {
    const titulo = String(p.nombre || "").length > 14 ? "extenso" : String(p.nombre || "").length > 9 ? "largo" : "";
    const perfil = perfilBreve(p);
    const resumen = relato(p);
    const formatoVenta = [p.tipo || "Perfume", Number(p.ml) > 0 && (Number(p.ml) + "\u00A0ml")].filter(Boolean).join(" de ");
    return `
      <h1 class="${titulo}">${escapar(p.nombre)}</h1>
      ${perfil ? `<p class="perfil-breve">${escapar(perfil)}</p>` : ""}
      <p class="descripcion">${escapar(resumen)} <button type="button" class="leer" data-accion="ficha" id="detalles" aria-haspopup="dialog" aria-label="Ver detalles de ${escapar(p.nombre)}">Ver detalles</button></p>
      ${acordes(p, { accionNotas })}
      <div class="compra">
        <p class="formato-venta">${escapar(formatoVenta)} <span>Precio por unidad</span></p>
        ${tarifas(p, modo, { accionModo })}
      </div>
      ${claseStock(p) === "pocas" ? `<p class="stock-info">${escapar(textoStock(p))}</p>` : ""}`;
  }

  function fichaHtml(p, {
    modo = "detal", esFavorito = false, sugerencia = false, volver = "", origen = "",
    whatsappActivo = false, accionModo = "modo", accionNotas = "notas"
  } = {}) {
    const notas = ETAPAS.map((etapa, i) => {
      const nota = p.notas?.[i];
      const grupo = p.grupos?.[i] || [];
      if (!grupo.length) return "";
      if (!nota || nota === "Por definir") return "";
      return `<div><dt>${etapa}</dt><dd class="lista-notas">${listaNotas(grupo)}</dd></div>`;
    }).join("");
    const perfil = perfilBreve(p);
    const marca = p.marca && p.marca !== "Elixir Parfum" ? p.marca : "";
    const titulo = [marca, p.tipo, Number(p.ml) > 0 ? p.ml + " ml" : ""].filter(Boolean).join(" · ");
    return `<div class="ficha-scroll" tabindex="0" role="region" aria-label="Información del perfume">
      <div id="galeria" role="group" aria-label="Imágenes de ${escapar(p.nombre)}" style="--tono:${escapar(p.tono || "127,21,10")}">
        <div class="vitrina">
          <div class="foto-activa"></div>
          ${favoriteHtml(p, esFavorito)}
          <button class="icono anterior" type="button" data-paso="-1" aria-label="Imagen anterior">${icono("siguiente")}</button>
          <button class="icono siguiente" type="button" data-paso="1" aria-label="Imagen siguiente">${icono("siguiente")}</button>
          <span class="contador-fotos" aria-live="polite" aria-atomic="true"></span>
        </div>
        <div class="tira" role="group" aria-label="Elegir imagen"></div>
      </div>
      <div class="datos-ficha"><strong>${escapar(titulo)}</strong>
        <span class="stock-linea ${claseStock(p)}">${escapar(textoStock(p))}</span>
      </div>
      ${sugerencia ? '<p class="recomendado">Tu recomendación</p>' : ""}
      ${p.frase ? `<p class="relato-ficha">${escapar(p.frase)}</p>` : ""}
      ${notas || perfil || p.intensidad || p.momento ? `<section class="detalle-aroma">
        <h3>${notas ? "Notas olfativas" : "Perfil olfativo"}</h3>
        <dl class="piramide">${notas}</dl>
        <p>${[perfil, p.intensidad && "Intensidad " + String(p.intensidad).toLocaleLowerCase("es")].filter(Boolean).map(escapar).join(" · ")}</p>
        ${p.momento ? `<p>${escapar(p.momento)}</p>` : ""}
      </section>` : ""}
      ${volver ? `<button type="button" class="volver-ficha" data-accion="${escapar(origen)}">${icono("flecha")}${escapar(volver)}</button>` : ""}
    </div>
    <div class="compra-ficha">
      ${tarifas(p, modo, { accionModo })}
      <div class="acciones-ficha">
        ${botonAgregar(p)}
        <button type="button" class="boton pedido-directo" data-accion="directo" data-id="${escapar(p.id)}" aria-label="${whatsappActivo ? "Pedir por WhatsApp" : "Ver pedido"}" ${enStock(p) ? "" : "disabled"}>${whatsappActivo ? icono("whatsapp") + "WhatsApp" : "Ver pedido"}</button>
      </div>
    </div>`;
  }

  // La galería solo se monta al abrir una ficha o en la vista previa del panel.
  // contenedor: elemento que contiene #galeria (por defecto, document).
  function montarGaleria(p, contenedor = document) {
    const raiz = contenedor && contenedor.id === "galeria" ? contenedor : (contenedor || document).querySelector("#galeria");
    if (!raiz) return;
    const vitrina = raiz.querySelector(".vitrina");
    const visor = raiz.querySelector(".foto-activa");
    const tira = raiz.querySelector(".tira");
    const indicador = raiz.querySelector(".contador-fotos");
    const flechas = [...raiz.querySelectorAll("[data-paso]")];
    let fotos = (p.imagenes || []).map((src, i) => ({
      src, ambiente: p.ambienteGaleria && i === 1 ? p.ambiente : "",
      nombre: p.ambienteGaleria && i >= 2 ? ETAPAS[i - 2] + " · " + p.destacadas[i - 2] : p.nombre
    })).filter(item => typeof item.src === "string" && item.src.trim());
    let actual = 0;

    function imagen(item, alt) {
      const img = new Image();
      img.alt = alt;
      img.draggable = false;
      img.decoding = "async";
      img.addEventListener("error", () => {
        const posicion = fotos.indexOf(item);
        if (posicion < 0 || !raiz.isConnected) return;
        fotos.splice(posicion, 1);
        if (posicion < actual) actual--;
        dibujarTira();
        mostrarFoto(Math.min(actual, fotos.length - 1));
      }, {once: true});
      img.src = item.src;
      return img;
    }
    function mostrarFoto(indice) {
      visor.replaceChildren();
      if (!fotos.length) {
        visor.textContent = "Imagen no disponible";
        indicador.textContent = "";
        [tira, indicador, ...flechas].forEach(el => { el.hidden = true; });
        return;
      }
      actual = (indice + fotos.length) % fotos.length;
      const item = fotos[actual];
      visor.classList.toggle("con-ambiente", Boolean(item.ambiente));
      visor.style.backgroundImage = item.ambiente ? 'url("' + item.ambiente + '")' : "";
      visor.append(imagen(item, item.nombre + ", imagen " + (actual + 1) + " de " + fotos.length));
      if (item.nombre !== p.nombre) {
        const pie = document.createElement("span");
        pie.textContent = item.nombre;
        visor.append(pie);
      }
      indicador.textContent = (actual + 1) + " / " + fotos.length;
      [...tira.children].forEach((b, i) => b.setAttribute("aria-pressed", String(i === actual)));
    }
    function dibujarTira() {
      tira.replaceChildren();
      [tira, indicador, ...flechas].forEach(el => { el.hidden = fotos.length < 2; });
      if (fotos.length < 2) return;
      fotos.forEach((item, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.setAttribute("aria-label", "Ver imagen " + (i + 1) + " de " + fotos.length + ", " + item.nombre);
        if (item.ambiente) {
          b.className = "con-ambiente";
          b.style.backgroundImage = 'url("' + item.ambiente + '")';
        }
        b.append(imagen(item, ""));
        b.addEventListener("click", () => mostrarFoto(i));
        tira.append(b);
      });
    }
    flechas.forEach(b => b.addEventListener("click", () => mostrarFoto(actual + Number(b.dataset.paso))));
    raiz.addEventListener("keydown", e => {
      if (fotos.length < 2 || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
      e.preventDefault();
      mostrarFoto(({ArrowLeft: actual - 1, ArrowRight: actual + 1, Home: 0, End: fotos.length - 1})[e.key]);
      if (tira.contains(e.target) && tira.children[actual]) tira.children[actual].focus({preventScroll: true});
    });
    let toque = null;
    vitrina.addEventListener("pointerdown", e => {
      if (!e.isPrimary || e.button !== 0 || fotos.length < 2 || e.target.closest("button")) return;
      toque = {x: e.clientX, y: e.clientY, id: e.pointerId};
      try { vitrina.setPointerCapture?.(e.pointerId); } catch { /* puntero sintético o ya liberado */ }
    });
    vitrina.addEventListener("pointerup", e => {
      if (!toque || toque.id !== e.pointerId) return;
      const dx = e.clientX - toque.x, dy = e.clientY - toque.y;
      toque = null;
      if (Math.abs(dx) > 38 && Math.abs(dx) > Math.abs(dy) * 1.45) mostrarFoto(actual + (dx < 0 ? 1 : -1));
    });
    for (const tipo of ["pointercancel", "lostpointercapture"]) {
      vitrina.addEventListener(tipo, () => { toque = null; });
    }
    dibujarTira();
    mostrarFoto(0);
  }

  // Si un sticker no carga, se oculta su hueco y el acorde conserva solo el texto.
  if (typeof document !== "undefined") {
    document.addEventListener("error", e => {
      const img = e.target;
      if (!img || img.tagName !== "IMG") return;
      const motivo = img.closest(".motivo");
      if (!motivo) return;
      motivo.hidden = true;
      const acorde = motivo.closest(".acorde");
      if (acorde) acorde.classList.add("acorde--texto");
    }, true);
  }

  return {
    ETAPAS, escapar, formatoMoneda, icono, normalizarDescuento,
    precioLista, precioDe, etiquetaModo,
    stockDe, enStock, claseStock, textoStock, textoStockCorto,
    fotoHtml, imagenRespaldo, tarifas, pintarModos,
    favoritoHtml: favoriteHtml, favorito: favoriteHtml, botonAgregar,
    tarjetaHtml, acordes, heroHtml, fichaHtml, montarGaleria,
    stickerNota: sticker, motivo, listaNotas, perfilBreve, relato
  };
})();
