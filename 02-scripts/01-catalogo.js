// Puente de la tienda V9:
// - En HTTP normal (servidor Express) consulta la API real: /api/perfumes y /api/configuracion.
// - En la exportación estática de pruebas (window.ELIXIR_MODO_ESTATICO) lee los recursos
//   publicados en datos/catalogo.json y datos/tienda.json, sin llamar a /api.
// - Solo la demo abierta como archivo (file://) o el HTML portátil usan los datos locales de muestra.
const TIENDA_DEMO_LOCAL = typeof TIENDA_DEMO !== "undefined" && TIENDA_DEMO && typeof TIENDA_DEMO === "object" ? TIENDA_DEMO : null;
const TIENDA = {
  moneda: "USD",
  whatsapp: TIENDA_DEMO_LOCAL && typeof TIENDA_DEMO_LOCAL.whatsapp === "string" ? TIENDA_DEMO_LOCAL.whatsapp : "",
  segundosPorVuelta: 10.8,
  segundosDeBruma: 2.15,
  // Audio opcional de fondo (reemplaza el archivo o deja "" para desactivar)
  musica: "05-audio/01-musica.m4a",
  volumenMusica: 0.32,
  productos: TIENDA_DEMO_LOCAL && Array.isArray(TIENDA_DEMO_LOCAL.productos) ? TIENDA_DEMO_LOCAL.productos : []
};

/* Puente entre la API real (/api/perfumes), la exportación estática y la demo local. */
const APIElixir = (() => {
  const ESTILOS = typeof ELIXIR_ESTILOS !== "undefined" ? ELIXIR_ESTILOS : {};
  const PRESET_POR_NOMBRE = {
    "oud royal": "oud",
    "fleur de soie": "fleur",
    "azur": "azur",
    "ambre nuit": "ambre"
  };
  const ESTILO_POR_FAMILIA = {
    Amaderada: "oud",
    Floral: "fleur",
    Fresca: "azur",
    Dulce: "ambre"
  };

  const normalizarTexto = (texto) => String(texto ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

  const estiloDe = (familia, categoria, nombre) => {
    const claveNombre = PRESET_POR_NOMBRE[normalizarTexto(nombre)] || null;
    const clave = claveNombre || ESTILO_POR_FAMILIA[familia] || (categoria === "Damas" ? "fleur" : "azur");
    return { clave: claveNombre, estilo: ESTILOS[clave] || ESTILOS.oud || {} };
  };

  // El panel ordena las fotos por orden e id. La primera es la portada.
  function fotosDe(p) {
    const originales = Array.isArray(p.imagenes) ? p.imagenes : [];
    const urls = originales.map((foto,i) => ({
      src: typeof foto === "string" ? foto : foto?.imagen_url,
      orden: Number.isFinite(Number(foto?.orden)) ? Number(foto.orden) : i
    })).sort((a,b)=>a.orden-b.orden).map(f=>f.src);
    const validas = urls.filter(x=>typeof x==="string" && x.trim()).map(x=>x.trim());
    if (!validas.length && typeof p.imagen_url === "string" && p.imagen_url.trim()) validas.push(p.imagen_url.trim());
    return [...new Set(validas)].slice(0,5);
  }
  function deApi(p) {
    const imagenes = fotosDe(p);
    const { clave, estilo } = estiloDe(p.familia, p.categoria, p.nombre);
    return {
      ...estilo,
      id: String(p.id),
      apiId: p.id,
      fuente: "api",
      portada: p.descripcion || "",
      intensidad: p.intensidad || "",
      momento: p.momento || "",
      // Solo las fotos iniciales corresponden a los modelos 3D de muestra.
      visual3d: clave && imagenes[0]?.split("/").pop() === ("seed-" + normalizarTexto(p.nombre).replaceAll(" ","-") + ".webp") ? clave : null,
      nombre: p.nombre,
      marca: p.marca || "Elixir Parfum",
      categoria: p.categoria,
      publico: p.categoria,
      familia: p.familia || "Otras",
      tipo: p.tipo || "Perfume",
      ml: Number(p.ml),
      descripcion: p.descripcion || "",
      frase: p.descripcion || "",
      ...NotasElixir.preparar(p),
      precio_detal: Number(p.precio_detal),
      precio_mayor: Number(p.precio_mayor),
      stock: Math.max(0, Number(p.stock) || 0),
      mas_vendido: Boolean(p.mas_vendido),
      activo: p.activo === undefined ? true : Boolean(p.activo),
      descuento: Math.min(90,Math.max(0,Math.round(Number(p.descuento)||0))),
      imagen_url: imagenes[0] || "",
      imagenes,
      orden: Number(p.orden) || 0,
      updated_at: p.updated_at || ""
    };
  }

  // Solo para la demo sin servidor. Se sustituye el conjunto al recibir fotos reales.
  const muestras = TIENDA_DEMO_LOCAL && TIENDA_DEMO_LOCAL.galeriaDemo && typeof TIENDA_DEMO_LOCAL.galeriaDemo === "object"
    ? TIENDA_DEMO_LOCAL.galeriaDemo
    : {};
  function deLocal(p) {
    const estilo = ESTILOS[p.id] || ESTILOS.oud || {};
    const base = { ...estilo, ...p };
    const imagenes = fotosDe(base);
    const ejemplo = !imagenes.length && muestras[p.id];
    if (ejemplo) {
      const [principal,...notas] = muestras[p.id];
      imagenes.push(principal,principal,...notas);
    }
    const categoria = p.publico === "Mujer" ? "Damas" : p.publico === "Hombre" ? "Caballeros" : "Unisex";
    return {
      ...base,
      ...NotasElixir.preparar(base),
      id: String(p.id),
      fuente: "local",
      visual3d: p.id,
      categoria,
      marca: p.marca || "Elixir Parfum",
      publico: p.publico,
      tipo: p.tipo || "Perfume",
      precio_detal: Number(p.precio),
      precio_mayor: Number(p.precioMayor ?? Math.round(p.precio * 0.8 * 100) / 100),
      stock: Number.isFinite(Number(p.stock)) ? Number(p.stock) : 20,
      activo: true,
      imagenes,
      ambienteGaleria: Boolean(ejemplo),
      imagen_url: ejemplo ? null : imagenes[0] || null
    };
  }

  // Modo estático explícito: solo se activa si el paquete de pruebas incluye
  // 00-modo-estatico.js. Nunca se deduce por dominio ni por protocolo file://.
  const MODO_ESTATICO = (() => {
    const config = typeof window !== "undefined" ? window.ELIXIR_MODO_ESTATICO : null;
    if (!config || typeof config !== "object") return null;
    if (typeof config.catalogo !== "string" || typeof config.tienda !== "string") return null;
    const recursoLocal = (ruta) => /^datos\/[A-Za-z0-9._/-]+(?:\?[A-Za-z0-9._=&-]+)?$/.test(ruta) && !ruta.includes("..");
    if (!recursoLocal(config.catalogo) || !recursoLocal(config.tienda)) return null;
    return Object.freeze({ catalogo: config.catalogo, tienda: config.tienda });
  })();

  async function leerJsonEstatico(ruta) {
    const respuesta = await fetch(ruta, {
      cache: "no-store",
      headers: { Accept: "application/json" }
    });
    if (!respuesta.ok) throw new Error("Recurso estático no disponible");
    return respuesta.json();
  }

  async function cargarCatalogo() {
    if (MODO_ESTATICO) {
      try {
        const datos = await leerJsonEstatico(MODO_ESTATICO.catalogo);
        if (!Array.isArray(datos)) throw new Error("Catálogo estático inválido");
        return { fuente: "estatico", productos: datos.map(deApi) };
      } catch (error) {
        return { fuente: "error", productos: [], error };
      }
    }
    if (location.protocol === "file:") return { fuente: "local", productos: TIENDA.productos.map(deLocal) };
    try {
      const control = new AbortController();
      const limite = setTimeout(() => control.abort(), 4500);
      let respuesta;
      try {
        respuesta = await fetch("/api/perfumes", {
          headers: { Accept: "application/json" },
          cache: "no-store",
          signal: control.signal
        });
      } finally {
        clearTimeout(limite);
      }
      const tipo = respuesta.headers.get("content-type") || "";
      if (!respuesta.ok || !tipo.includes("application/json")) throw new Error("API no disponible");
      const datos = await respuesta.json();
      if (!Array.isArray(datos)) throw new Error("Respuesta de API inválida");
      return { fuente: "api", productos: datos.map(deApi) };
    } catch (error) {
      if (ESTILOS.oud?.frasco?.startsWith("data:")) return {fuente:"local", productos:TIENDA.productos.map(deLocal)};
      return { fuente:"error", productos:[], error };
    }
  }

  async function leerWhatsapp() {
    if (MODO_ESTATICO) {
      try {
        const { whatsapp } = await leerJsonEstatico(MODO_ESTATICO.tienda);
        return typeof whatsapp === "string" && /^\+?[1-9]\d{7,14}$/.test(whatsapp) ? whatsapp : "";
      } catch { return ""; }
    }
    if (location.protocol === "file:") return TIENDA.whatsapp;
    const control = new AbortController();
    const limite = setTimeout(() => control.abort(), 3200);
    try {
      const r = await fetch("/api/configuracion", {
        cache:"no-store", signal:control.signal, headers:{Accept:"application/json"}
      });
      if (!r.ok) return "";
      const { whatsapp } = await r.json();
      return typeof whatsapp === "string" && /^\+?[1-9]\d{7,14}$/.test(whatsapp) ? whatsapp : "";
    } catch { return ""; }
    finally { clearTimeout(limite); }
  }
  return { cargarCatalogo, leerWhatsapp, deApi, ESTILOS, esEstatico: Boolean(MODO_ESTATICO) };
})();
