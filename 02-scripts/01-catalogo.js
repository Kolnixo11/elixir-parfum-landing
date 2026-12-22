// Edita aquí las fragancias. Mantén cada id único y estable para conservar la bolsa.
// Los precios de muestra se expresan en dólares. Las imágenes son rutas desde index.html.
// Cada producto define `filtroNotas` y `composicionNotas` (coordenadas relativas al frasco,
// inspiradas en la composición flotante con profundidad de campo de ELIXIR-PARFUM-web).
const TIENDA = {
  moneda: "USD",
  whatsapp: "+584220232302", // Número de la tienda con prefijo internacional
  segundosPorPortada: 10.8,
  segundosPorVuelta: 10.8,
  segundosDeBruma: 2.15,
  // Audio opcional de fondo (reemplaza el archivo o deja "" para desactivar)
  musica: "05-audio/01-musica.m4a",
  volumenMusica: 0.32,
  // Cada fila de la imagen tiene tres columnas. Las columnas siguen el orden de las notas.
  imagenNotas: "03-imagenes/01-notas/01-notas.webp",
  productos: [
    {
      ambiente: "03-imagenes/05-ambientes/01-oud.webp",
      id: "oud", nombre: "Oud Royal", familia: "Amaderada", publico: "Unisex",
      tipo: "Eau de Parfum", ml: 100, precio: 89, precioMayor: 65, descuento: 0, stock: 12,
      frase: "La rosa de Damasco se funde con la madera de oud sobre un fondo cálido de ámbar.",
      notas: ["Azafrán y pimienta rosa", "Rosa de Damasco", "Madera de oud y ámbar"],
      intensidad: "Intensa", momento: "Para una cena o una noche especial.",
      filaNotas: 0, destacadas: ["Azafrán", "Rosa de Damasco", "Oud"],
      frasco: "03-imagenes/02-frascos/01-elixir.webp", posicion: 14.49,
      tono: "127, 21, 10", luz: "242, 152, 75",
      filtroNotas: "brightness(0.94) contrast(1.08) saturate(1.10) sepia(0.08) drop-shadow(0 22px 28px rgba(20, 5, 2, 0.62))",
      composicionNotas: [
        // 4 notas nítidas enmarcando el frasco (2 al frente, 2 detrás)
        { nota: 1, capa: "front", x: -0.19, y:  0.145, tam: 0.165, rot: -14, depth: 1.15, blur: "none", driftX: -24, driftY:  26, enterRot: -22 },
        { nota: 2, capa: "front", x:  0.195, y: -0.135, tam: 0.160, rot:  16, depth: 1.25, blur: "none", driftX:  28, driftY: -24, enterRot:  26, brillo: 1.22 },
        { nota: 0, capa: "back",  x: -0.17, y: -0.205, tam: 0.155, rot: -16, depth: 0.78, blur: "none", driftX: -18, driftY: -32, enterRot: -24 },
        { nota: 0, capa: "back",  x:  0.205, y:  0.185, tam: 0.150, rot:  18, depth: 0.85, blur: "none", driftX:  22, driftY:  30, enterRot:  20, flip: true },
        // 2 elementos en primer plano desenfocados (bokeh) en las esquinas inferiores
        { nota: 1, capa: "front", x: -0.37, y:  0.39,  tam: 0.195, rot: -26, depth: 1.65, blur: "deep", driftX: -42, driftY:  40, enterRot: -36 },
        { nota: 2, capa: "front", x:  0.39, y:  0.37,  tam: 0.175, rot:  24, depth: 1.55, blur: "soft", driftX:  38, driftY:  42, enterRot:  34, brillo: 1.12 }
      ]
    },
    {
      ambiente: "03-imagenes/05-ambientes/02-fleur.webp",
      id: "fleur", nombre: "Fleur de Soie", familia: "Floral", publico: "Mujer",
      tipo: "Eau de Parfum", ml: 75, precio: 79, precioMayor: 59, descuento: 15, stock: 8,
      frase: "Un toque jugoso de lichi abre paso a la peonía y a un suave velo de almizcle blanco.",
      notas: ["Lichi y pera", "Peonía y rosa", "Algodón, almizcle blanco y cedro"],
      intensidad: "Suave", momento: "Para una mañana tranquila o una tarde al aire libre.",
      filaNotas: 1, destacadas: ["Lichi", "Peonía", "Algodón"],
      frasco: "03-imagenes/02-frascos/01-elixir.webp", posicion: 37.9,
      tono: "141, 45, 72", luz: "255, 171, 177",
      filtroNotas: "brightness(0.95) contrast(1.06) saturate(1.08) drop-shadow(0 22px 28px rgba(32, 6, 18, 0.54))",
      composicionNotas: [
        { nota: 0, capa: "front", x: -0.205, y:  0.14,  tam: 0.158, rot: -12, depth: 1.15, blur: "none", driftX: -24, driftY:  24, enterRot: -22 },
        { nota: 2, capa: "back",  x: -0.18,  y: -0.20,  tam: 0.165, rot: -18, depth: 0.78, blur: "none", driftX: -18, driftY: -34, enterRot: -26 },
        { nota: 1, capa: "front", x:  0.215, y: -0.125, tam: 0.168, rot:  16, depth: 1.25, blur: "none", driftX:  26, driftY: -24, enterRot:  26 },
        { nota: 0, capa: "back",  x:  0.215, y:  0.180, tam: 0.148, rot:  14, depth: 0.85, blur: "none", driftX:  24, driftY:  28, enterRot:  22, flip: true },
        { nota: 1, capa: "front", x: -0.37,  y:  0.39,  tam: 0.205, rot: -24, depth: 1.65, blur: "deep", driftX: -40, driftY:  42, enterRot: -38 },
        { nota: 2, capa: "front", x:  0.39,  y:  0.37,  tam: 0.180, rot:  22, depth: 1.50, blur: "soft", driftX:  38, driftY:  42, enterRot:  32 }
      ]
    },
    {
      ambiente: "03-imagenes/05-ambientes/03-azur.webp",
      id: "azur", nombre: "Azur", familia: "Fresca", publico: "Hombre",
      tipo: "Eau de Parfum", ml: 100, precio: 75, precioMayor: 56, descuento: 0, stock: 15,
      frase: "Bergamota y menta sobre un acorde marino que recuerda la brisa de la costa.",
      notas: ["Bergamota y lima", "Menta y acorde marino", "Vetiver y cedro"],
      intensidad: "Media", momento: "Para el día a día, especialmente cuando hace calor.",
      filaNotas: 2, destacadas: ["Bergamota", "Menta", "Vetiver"],
      frasco: "03-imagenes/02-frascos/01-elixir.webp", posicion: 61.14,
      tono: "0, 89, 105", luz: "101, 211, 232",
      filtroNotas: "brightness(0.94) contrast(1.07) saturate(1.09) drop-shadow(0 22px 28px rgba(2, 18, 24, 0.58))",
      composicionNotas: [
        { nota: 0, capa: "front", x: -0.175, y:  0.145, tam: 0.158, rot: -14, depth: 1.15, blur: "none", driftX: -24, driftY:  26, enterRot: -20 },
        { nota: 1, capa: "back",  x: -0.165, y: -0.195, tam: 0.162, rot: -18, depth: 0.80, blur: "none", driftX: -20, driftY: -34, enterRot: -26 },
        { nota: 2, capa: "front", x:  0.185, y: -0.135, tam: 0.160, rot:  18, depth: 1.25, blur: "none", driftX:  26, driftY: -26, enterRot:  28 },
        { nota: 1, capa: "back",  x:  0.195, y:  0.185, tam: 0.152, rot:  16, depth: 0.85, blur: "none", driftX:  24, driftY:  28, enterRot:  24, flip: true },
        { nota: 0, capa: "front", x: -0.37,  y:  0.39,  tam: 0.195, rot: -26, depth: 1.65, blur: "deep", driftX: -40, driftY:  42, enterRot: -40 },
        { nota: 1, capa: "front", x:  0.39,  y:  0.37,  tam: 0.178, rot:  24, depth: 1.55, blur: "soft", driftX:  38, driftY:  42, enterRot:  36, flip: true }
      ]
    },
    {
      ambiente: "03-imagenes/05-ambientes/04-ambre.webp",
      id: "ambre", nombre: "Ambre Nuit", familia: "Dulce", publico: "Unisex",
      tipo: "Eau de Parfum", ml: 100, precio: 95, precioMayor: 70, descuento: 0, stock: 6,
      frase: "La vainilla y el ámbar se mezclan con un toque de canela y madera de sándalo.",
      notas: ["Canela y mandarina", "Orquídea y vainilla", "Ámbar, vainilla y sándalo"],
      intensidad: "Intensa", momento: "Para tardes frescas y planes después del atardecer.",
      filaNotas: 3, destacadas: ["Canela", "Orquídea", "Vainilla"],
      frasco: "03-imagenes/02-frascos/01-elixir.webp", posicion: 84.44,
      tono: "122, 57, 6", luz: "255, 181, 74",
      filtroNotas: "brightness(0.93) contrast(1.08) saturate(1.11) sepia(0.10) drop-shadow(0 22px 28px rgba(24, 9, 2, 0.58))",
      composicionNotas: [
        { nota: 0, capa: "front", x: -0.195, y:  0.15,  tam: 0.160, rot: -12, depth: 1.15, blur: "none", driftX: -24, driftY:  26, enterRot: -22 },
        { nota: 1, capa: "back",  x: -0.175, y: -0.20,  tam: 0.162, rot: -16, depth: 0.78, blur: "none", driftX: -18, driftY: -34, enterRot: -26 },
        { nota: 2, capa: "front", x:  0.20,  y: -0.13,  tam: 0.165, rot:  14, depth: 1.25, blur: "none", driftX:  26, driftY: -24, enterRot:  26 },
        { nota: 0, capa: "back",  x:  0.210, y:  0.185, tam: 0.148, rot:  22, depth: 0.85, blur: "none", driftX:  22, driftY:  30, enterRot:  24, flip: true },
        { nota: 2, capa: "front", x: -0.37,  y:  0.39,  tam: 0.200, rot: -26, depth: 1.65, blur: "deep", driftX: -40, driftY:  42, enterRot: -38 },
        { nota: 1, capa: "front", x:  0.39,  y:  0.37,  tam: 0.175, rot:  22, depth: 1.55, blur: "soft", driftX:  38, driftY:  42, enterRot:  34 }
      ]
    }
  ]
};

/* Puente entre la API real (/api/perfumes) y la landing.
   Si la API no responde (por ejemplo en la copia estática de pruebas),
   se usa TIENDA.productos como catálogo local de respaldo. */
const APIElixir = (() => {
  const ESTILOS = Object.fromEntries(TIENDA.productos.map(p => [p.id, p]));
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

  const notaCorta = (texto) => {
    const valor = String(texto ?? "").trim();
    if (!valor) return "Nota";
    return valor.split(/\s*(?:,|;|\/|\by\b)\s*/i)[0].trim() || "Nota";
  };

  const estiloDe = (familia, categoria, nombre) => {
    const claveNombre = PRESET_POR_NOMBRE[normalizarTexto(nombre)] || null;
    const clave = claveNombre || ESTILO_POR_FAMILIA[familia] || (categoria === "Damas" ? "fleur" : "azur");
    return { clave: claveNombre, estilo: ESTILOS[clave] || ESTILOS.oud };
  };

  function deApi(p) {
    const { clave, estilo } = estiloDe(p.familia, p.categoria, p.nombre);
    const salida = String(p.notas_salida || "").trim();
    const corazon = String(p.notas_corazon || "").trim();
    const fondo = String(p.notas_fondo || "").trim();
    return {
      // Estilo visual (fondos, notas ilustradas y visor 3D) asociado a la familia o al preset.
      ambiente: estilo.ambiente,
      filaNotas: estilo.filaNotas,
      tono: estilo.tono,
      luz: estilo.luz,
      filtroNotas: estilo.filtroNotas,
      composicionNotas: estilo.composicionNotas,
      frasco: estilo.frasco,
      posicion: estilo.posicion,
      id: String(p.id),
      apiId: p.id,
      fuente: "api",
      visual3d: clave,
      nombre: p.nombre,
      marca: p.marca || "Elixir Parfum",
      categoria: p.categoria,
      publico: p.categoria,
      familia: p.familia || "Otras",
      tipo: "Perfume",
      ml: Number(p.ml),
      descripcion: p.descripcion || "",
      frase: p.descripcion || "Una fragancia de Elixir Parfum.",
      notas: [salida || "Por definir", corazon || "Por definir", fondo || "Por definir"],
      destacadas: [notaCorta(salida), notaCorta(corazon), notaCorta(fondo)],
      precio_detal: Number(p.precio_detal),
      precio_mayor: Number(p.precio_mayor),
      descuento: Math.min(90, Math.max(0, Math.round(Number(p.descuento) || 0))),
      stock: Math.max(0, Number(p.stock) || 0),
      mas_vendido: Boolean(p.mas_vendido),
      activo: Boolean(p.activo),
      imagen_url: p.imagen_url || "",
      imagenes: Array.isArray(p.imagenes)
        ? p.imagenes.map((foto) => typeof foto === "string" ? foto : foto?.imagen_url).filter(Boolean)
        : (p.imagen_url ? [p.imagen_url] : []),
      orden: Number(p.orden) || 0,
      updated_at: p.updated_at || ""
    };
  }

  function deLocal(p) {
    const categoria = p.publico === "Mujer" ? "Damas" : p.publico === "Hombre" ? "Caballeros" : "Unisex";
    return {
      ...p,
      id: String(p.id),
      fuente: "local",
      visual3d: p.id,
      categoria,
      marca: p.marca || "Elixir Parfum",
      publico: p.publico,
      tipo: p.tipo || "Perfume",
      precio_detal: Number(p.precio),
      precio_mayor: Number(p.precioMayor ?? Math.round(p.precio * 0.8 * 100) / 100),
      descuento: Math.min(90, Math.max(0, Math.round(Number(p.descuento) || 0))),
      stock: Number.isFinite(Number(p.stock)) ? Number(p.stock) : 20,
      activo: true,
      imagen_url: null,
      imagenes: []
    };
  }

  async function cargarCatalogo() {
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
      return { fuente: "local", productos: TIENDA.productos.map(deLocal), error };
    }
  }

  return { cargarCatalogo, ESTILOS };
})();
