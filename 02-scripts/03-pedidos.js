// Pedidos directos, sin servidor. Se prepara el texto solo con artículos del catálogo.
// El navegador contacta con WhatsApp únicamente si el cliente pulsa el enlace.
const PedidosElixir = (() => {
  const descuentoDe = (p) => Math.min(90, Math.max(0, Math.round(Number(p && p.descuento) || 0)));

  const precioCentimos = (lista, descuento = 0) =>
    Math.round(Math.round(lista * 100) * (100 - descuento) / 100);

  function preparar(lineas, config, opciones = {}) {
    const numero = String(config.whatsapp || "").replace(/[\s()+-]/g, "");
    const valido = /^[1-9]\d{7,14}$/.test(numero);
    const formato = new Intl.NumberFormat("es-VE", {
      style: "currency", currency: config.moneda, currencyDisplay: "narrowSymbol",
      minimumFractionDigits: 2, maximumFractionDigits: 2
    });

    const modo = opciones.modo === "mayor" ? "mayor" : "detal";
    const entrega = opciones.entrega === "Envío nacional" ? "Envío nacional" : "Delivery local";
    const destino = String(opciones.destino || "").trim().replace(/\s+/g, " ").slice(0, 120);

    const totales = [];
    let centimos = 0;
    let ahorroCentimos = 0;

    for (const [id, cantidad] of lineas) {
      const p = config.productos.find(item => String(item.id) === String(id));
      if (!p || !Number.isInteger(cantidad) || cantidad < 1 || cantidad > 99) continue;

      // Precio de lista según la modalidad elegida (Detal o Mayor).
      const precioLista = modo === "mayor"
        ? Number(p.precio_mayor ?? p.precio ?? 0)
        : Number(p.precio_detal ?? p.precio ?? 0);
      const unidadLista = Math.round(precioLista * 100);

      // El descuento porcentual se aplica igual a Detal y a Mayor.
      const descuento = descuentoDe(p);
      const unidadFinal = precioCentimos(precioLista, descuento);
      const ahorroUnidad = Math.max(0, unidadLista - unidadFinal);

      centimos += unidadFinal * cantidad;
      ahorroCentimos += ahorroUnidad * cantidad;

      const detalleDescuento = descuento > 0
        ? ` (${descuento}% dto., antes ${formato.format(unidadLista / 100)})`
        : "";
      totales.push(
        cantidad + " × " + p.nombre + " (" + p.ml + " ml)" +
        " · " + formato.format(unidadFinal / 100) + " c/u" + detalleDescuento +
        " = " + formato.format(unidadFinal * cantidad / 100)
      );
    }

    const subtotal = formato.format(centimos / 100);
    const texto = totales.length ? [
      "¡Hola, Elixir Parfum! Me gustaría pedir:", "",
      "Modalidad de precios: " + (modo === "mayor" ? "Mayor" : "Detal"), "",
      ...totales, "",
      ...(ahorroCentimos > 0 ? ["Ahorro por descuentos: " + formato.format(ahorroCentimos / 100) + " " + config.moneda, ""] : []),
      "Subtotal: " + subtotal + " " + config.moneda,
      "Entrega: " + entrega + (destino ? " · " + destino : ""), "",
      "¿Me confirman disponibilidad, costo de " +
        (entrega === "Delivery local" ? "delivery" : "envío") +
        " y forma de pago?"
    ].join("\n") : "";

    return {
      texto, subtotal, numero, modo, entrega, destino,
      ahorro: formato.format(ahorroCentimos / 100),
      enlace: valido && texto ? "https://wa.me/" + numero + "?text=" + encodeURIComponent(texto) : ""
    };
  }
  return { preparar, precioCentimos };
})();
