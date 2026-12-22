// Pedidos directos, sin servidor. Se prepara el texto solo con artículos del catálogo.
// El navegador contacta con WhatsApp únicamente si el cliente pulsa el enlace.
const PedidosElixir = (() => {
  function preparar(lineas, config) {
    const numero = String(config.whatsapp || "").replace(/[\s()+-]/g, "");
    const valido = /^[1-9]\d{7,14}$/.test(numero);
    const formato = new Intl.NumberFormat("es-VE", {
      style: "currency", currency: config.moneda, currencyDisplay: "narrowSymbol",
      minimumFractionDigits: 2, maximumFractionDigits: 2
    });
    const totales = [];
    let centimos = 0;
    for (const [id,cantidad] of lineas) {
      const p = config.productos.find(item => item.id === id);
      if (!p || !Number.isInteger(cantidad) || cantidad < 1 || cantidad > 99) continue;
      const unidad = Math.round(p.precio * 100);
      centimos += unidad * cantidad;
      totales.push(cantidad + " × " + p.nombre + " (" + p.ml + " ml)" +
        " · " + formato.format(unidad / 100) + " c/u = " + formato.format(unidad * cantidad / 100));
    }
    const subtotal = formato.format(centimos / 100);
    const texto = totales.length ? [
      "¡Hola, Elixir Parfum! Me gustaría pedir:", "", ...totales, "",
      "Subtotal: " + subtotal + " " + config.moneda, "",
      "¿Me confirman la disponibilidad, el precio final y las opciones de entrega y pago?"
    ].join("\n") : "";
    return {
      texto, subtotal, numero,
      enlace: valido && texto ? "https://wa.me/" + numero + "?text=" + encodeURIComponent(texto) : ""
    };
  }
  return { preparar };
})();
