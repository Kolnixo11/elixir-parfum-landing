/* Estilos visuales V9 por preset/familia. No contienen productos, precios ni
   datos de contacto: solo recursos de diseño y composición de notas flotantes.
   Es la única configuración visual que se incluye también en la exportación
   estática de pruebas. */
const ELIXIR_ESTILOS = Object.freeze({
  oud: {
    ambiente: "03-imagenes/05-ambientes/01-oud.webp",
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
  fleur: {
    ambiente: "03-imagenes/05-ambientes/02-fleur.webp",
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
  azur: {
    ambiente: "03-imagenes/05-ambientes/03-azur.webp",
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
  ambre: {
    ambiente: "03-imagenes/05-ambientes/04-ambre.webp",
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
});
