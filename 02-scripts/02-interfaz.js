// La tienda funciona con archivos locales. No hay peticiones a un servidor de pedidos.
(() => {
  "use strict";
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const {productos, moneda, segundosPorPortada, musica, volumenMusica} = TIENDA;
  const dinero = new Intl.NumberFormat("es-VE", {
    style: "currency", currency: moneda, currencyDisplay: "narrowSymbol", minimumFractionDigits: 2
  });
  const precio = p => dinero.format(p);
  const porId = id => productos.find(p => p.id === id);
  const icono = id => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
  const frasco = p => `<span class="frasco ${p.id}" aria-hidden="true"><img src="${p.frasco}"
    style="--centro:${p.posicion ?? 50}" alt="" draggable="false"></span>`;
  const formato = p => p.tipo + " · " + p.ml + "\u00A0ml";
  const dos = n => String(n).padStart(2, "0");
  const escapar = t => String(t).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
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
  const panel = $("#panel"), contenido = $("#contenido"), portada = $("#inicio");

  // 01 · Preferencias locales. Si el navegador bloquea el almacenamiento, se mantienen en memoria.
  const llave = "elixir-parfum-v3";
  const favoritos = new Set(), bolsa = new Map();
  try {
    const datos = JSON.parse(localStorage.getItem(llave) || "{}");
    productos.forEach(p => {
      if (datos.favoritos?.includes(p.id)) favoritos.add(p.id);
      const n = datos.bolsa?.[p.id];
      if (Number.isInteger(n) && n > 0 && n <= 99) bolsa.set(p.id, n);
    });
  } catch { /* El archivo local también funciona con el almacenamiento bloqueado. */ }
  function actualizar() {
    const total = [...bolsa.values()].reduce((a, b) => a + b, 0);
    $("#total").textContent = total;
    $("#mi-bolsa").setAttribute("aria-label", "Abrir bolsa, unidades " + total);
    $("#hay-favoritos").hidden = favoritos.size === 0;
    $$('[data-accion="guardar"]').forEach(b => {
      const activo = favoritos.has(b.dataset.id);
      b.setAttribute("aria-pressed", activo);
      b.setAttribute("aria-label", (activo ? "Quitar de favoritos " : "Guardar en favoritos ") + porId(b.dataset.id).nombre);
    });
    try {
      localStorage.setItem(llave, JSON.stringify({favoritos: [...favoritos], bolsa: Object.fromEntries(bolsa)}));
    } catch { /* En modo privado puede faltar espacio o permiso. */ }
  }
  const favorito = p => `<button class="icono favorito" data-accion="guardar" data-id="${p.id}"
    aria-pressed="${favoritos.has(p.id)}" aria-label="${favoritos.has(p.id) ? "Quitar de favoritos" : "Guardar en favoritos"} ${p.nombre}">${icono("corazon")}</button>`;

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
  const reloj = $(".progreso span");
  // Las tres notas son botones reales. Se conserva el foco mientras se muestra el perfume.
  const etapas = ["Salida", "Corazón", "Fondo"];
  const grupoNotas = $("#notas");
  const orbita = OrbitaElixir.crear(grupoNotas,TIENDA);
  const tiempos = [
    "La primera impresión al aplicar el perfume.",
    "El aroma principal que aparece tras la salida.",
    "La estela que permanece en la piel."
  ];
  // Una sola imagen transparente contiene los doce motivos en tres columnas y cuatro filas.
  const motivo = (p,i) => `<span class="motivo" data-figura="${3*p.filaNotas+i}" aria-hidden="true">
    <img src="${TIENDA.imagenNotas}" style="--x:${-i*100}%;--y:${-p.filaNotas*100}%" alt="" draggable="false">
  </span>`;
  function mostrarNotas(p) {
    const composicion = p.composicionNotas || OrbitaElixir.composicionBase;
    const filtroBase = p.filtroNotas || "brightness(0.94) contrast(1.06) drop-shadow(0 22px 28px rgba(0, 0, 0, 0.55))";
    grupoNotas.setAttribute("aria-label","Notas olfativas de " + p.nombre);
    grupoNotas.innerHTML = composicion.map((cfg) => {
      const i = cfg.nota;
      const nota = p.destacadas[i];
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
      return `<button class="ingrediente is-interactive etapa-${i} capa-${cfg.capa}" data-accion="notas" data-id="${p.id}" data-indice="${i}"
        aria-haspopup="dialog" title="${nota} · ${etapas[i]}" aria-label="${nota} · ${etapas[i]} de ${p.nombre}">
        <span class="flotante"><span class="giro-nota"><span class="nota-envoltura"${estiloEnvoltura}>${motivo(p,i)}</span></span>
          <span class="nombre-nota">${nota}</span>
        </span>
      </button>`;
    }).join("");
    orbita.vincular(composicion);
  }
  function verNotas(p,elegida) {
    abrir("notas", "Notas olfativas", `
      <div class="perfil-aroma" style="--tono:${p.tono}">${frasco(p)}
        <div><p class="etiqueta">${p.familia} · ${p.publico}</p><h3>${p.nombre}</h3>
        <p class="detalle-min">${formato(p)} · ${precio(p.precio)}</p></div>
      </div>
      <div class="etapas" style="--tono:${p.tono}">
      ${etapas.map((etapa,i) => `<div class="etapa${i===elegida ? ' enfocada' : ''}">
        ${motivo(p,i)}<div><p class="etiqueta">${etapa}</p><strong>${p.notas[i]}</strong><p>${tiempos[i]}</p></div>
      </div>`).join("")}
      </div>
      ${botonAgregar(p)}
      <button class="boton secundario directo-ficha" data-accion="directo" data-id="${p.id}">Pedir por WhatsApp</button>
      <button class="boton secundario" data-accion="ficha" data-id="${p.id}">Ver detalles del perfume</button>
    `);
  }
  function pausaVisual() {
    portada.classList.toggle("quieta",pausa || panel.open || !visible || document.hidden);
  }
  $("#miniaturas").innerHTML = productos.map((p, i) => `<button class="muestra" data-indice="${i}"
    aria-label="Mostrar ${p.nombre}" title="${p.nombre}" data-accion="elegir">${frasco(p)}</button>`).join("");
  $("#paginas").textContent = dos(productos.length);
  let estaIniciado = false;
  function mostrar(i, manual = false) {
    actual = (i + productos.length) % productos.length;
    const p = productos[actual];
    pasado = 0;
    portada.dataset.perfume = p.id;
    portada.style.setProperty("--tono", p.tono);
    portada.style.setProperty("--luz", p.luz);
    $("#respaldo").innerHTML = frasco(p);
    mostrarNotas(p);
    $$(".muestra").forEach((b, n) => b.setAttribute("aria-pressed", n === actual));
    $("#texto-portada").innerHTML = `<p class="etiqueta">${p.tipo}<i aria-hidden="true"></i>${p.publico}</p>
      <h1 class="${p.nombre.length > 9 ? "largo" : ""}">${p.nombre}</h1>
      <p class="descripcion">${p.frase}</p>
      <p class="precio"><strong>${precio(p.precio)}</strong><span>${p.ml} ml</span></p>`;
    seleccionarModelo(manual || estaIniciado);
    estaIniciado=true;
    if (!reducido.matches) $("#texto-portada").animate(
      [{opacity:0,transform:"translateY(16px)"},{opacity:1,transform:"translateY(0)"}],
      {duration:590, easing:"cubic-bezier(.2,.74,.28,1)"}
    );
    $("#pagina").textContent = dos(actual + 1);
    $("#agregar").dataset.id = $("#detalles").dataset.id = $("#directo").dataset.id = p.id;
    $("#directo").setAttribute("aria-label", "Pedir " + p.nombre + " por WhatsApp");
    $("#agregar").setAttribute("aria-label","Añadir a la bolsa " + p.nombre);
    if (manual) aviso(p.nombre + ", " + precio(p.precio));
    actualizarBarra();
  }
  function actualizarBarra() {
    reloj.style.transform = "scaleX(" + ((actual + (pausa ? 1 : pasado / duracion)) / productos.length) + ")";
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
  const segundoCambio=Math.max(1.6,TIENDA.segundosDeBruma||2.15);
  let viaje=null, siguiente=null, progreso=-1, posicionNotas=[];
  const normalizar = i=>(i+productos.length)%productos.length;
  const destino = ()=>siguiente?.indice ?? viaje?.indice ?? actual;
  const suavizar=OrbitaElixir.suave;
  function bloquearCambio(estado){
    portada.classList.toggle("cambiando",estado);
    grupoNotas.inert=estado;
    acciones.inert=estado;
    acciones.setAttribute("aria-busy",String(estado));
    girar.disabled=estado;
  }
  function pendientes(){
    $$(".muestra").forEach((b,i)=>b.classList.toggle("pendiente",i===destino() && i!==actual));
  }
  function solicitar(i,manual=false){
    const indice=normalizar(i);
    if(reducido.matches) {
      mostrar(indice,manual);dibujarNotas(0);return;
    }
    if(viaje){
      if(!viaje.cambiado){viaje.indice=indice;viaje.manual=manual;}
      else siguiente=indice===actual ? null : {indice,manual};
      pendientes();return;
    }
    if(indice===actual){pasado=0;actualizarBarra();return;}
    viaje={indice,manual,edad:0,cambiado:false};
    progreso=0;
    bloquearCambio(true);pendientes();arrancar();
  }
  function terminar(){
    viaje=null;progreso=-1;
    modelo.style.opacity="";$("#respaldo").style.opacity="";
    $("#texto-portada").style.opacity="";
    bloquearCambio(false);pendientes();
  }
  function avanzar(dt){
    if(!viaje) return;
    viaje.edad+=dt;
    progreso=Math.min(1,viaje.edad/segundoCambio);
    if(progreso>=.40 && !viaje.cambiado) {
      viaje.cambiado=true;
      mostrar(viaje.indice,viaje.manual);
      pendientes();
    }
    const valor = progreso < .4 ? 1-suavizar(.17,.39,progreso) : suavizar(.423,.69,progreso);
    modelo.style.opacity=valor;
    $("#respaldo").style.opacity=valor;
    $("#texto-portada").style.opacity=progreso<.4 ? 1-suavizar(.20,.40,progreso) : 1;
    if(progreso>=1){
      const pedido=siguiente;
      siguiente=null;terminar();
      if(pedido) solicitar(pedido.indice,pedido.manual);
    }
  }
  function dibujarNotas(dt){
    posicionNotas=orbita.pintar(dt,tiempo,progreso,pausa || !!agarre,reducido.matches,giro,suaveRatonX,suaveRatonY);
  }

  function elegir(i) {
    // Reiniciar el intervalo sin inmovilizar las notas. Se respeta la pausa explícita.
    centrarModelo(); solicitar(i, true); control();
  }
  $("#reproduccion").addEventListener("click", () => {
    pausa = !pausa;
    if (pausa && !viaje && !reducido.matches) orbita.colocar();
    control(); arrancar();
  });
  grupoNotas.addEventListener("focusin",e=>{
    if(e.target.matches(":focus-visible") && !viaje && !reducido.matches){
      orbita.colocar();arrancar();
    }
  });
  $("#miniaturas").addEventListener("keydown", e => {
    const orden = {ArrowUp:-1, ArrowLeft:-1, ArrowDown:1, ArrowRight:1};
    if (orden[e.key]) { e.preventDefault(); elegir(destino() + orden[e.key]); $$(".muestra")[destino()].focus(); }
  });
  const acciones = $(".acciones");
  for (const zona of [acciones]){
    zona.addEventListener("pointerenter", e => { encima = e.pointerType === "mouse"; });
    zona.addEventListener("pointerleave", () => { encima = false; });
  }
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

  // 03 · Una sola línea de tiempo para cámara, rotación, cambio de perfume y nube.
  const lienzo = $("#polvo"), vidrio = $("#vidrio"), escena = $("#escena");
  const atomizador = BrumaElixir.crear(lienzo);
  const girar = $("#girar"), gesto = $("#gesto"), modelo = $("#modelo");
  let visor = null, listo = false, tiempo = 0, cambio = 2, giro = 0, vuelta = null;
  let agarre = null, objetivo = 0, previo = 0, inicioVuelta = 0;
  let puntero = 0, inclinacion = 0, ratonX = 0, ratonY = 0, suaveRatonX = 0, suaveRatonY = 0, rotarHasta = 0, altitud=0;
  const TAU = Math.PI * 2;
  const suave = t => t*t*(3 - 2*t);
  const fondos = productos.map((p,i) => {
    const f = new Image();f.alt="";f.className="fondo";if(!i) f.fetchPriority="high";f.src=p.ambiente;
    escena.append(f);return f;
  });
  function seleccionarModelo(animar) {
    if (agarre) gesto.classList.remove("agarrado");
    cambio = animar && !reducido.matches ? 0 : 2;
    giro=objetivo=0;vuelta=null;agarre=null;puntero=0;inclinacion=0;ratonX=0;ratonY=0;
    fondos.forEach((img,i) => img.classList.toggle("activa", i===actual));
    sincronizar();
    arrancar();
  }
  function sincronizar(){
    const p=productos[actual];
    listo=!!(visor && visor.disponible(p.id) && fondos[actual].naturalWidth);
    modelo.hidden=girar.hidden=!listo;
    portada.classList.toggle("con-modelo",listo);
    if (listo) dibujar();
    girar.setAttribute("aria-label","Girar el frasco de "+p.nombre+" 360 grados");
  }
  function cargarVisor() {
    try { visor=FrascosElixir.iniciar(vidrio); } catch {visor=null;}
    if (!visor) {sincronizar();return;}
    const vivo=visor;
    productos.forEach((p,i)=>{
      Promise.all([vivo.preparar(p),fondos[i].decode()]).then(()=>{
        if (visor===vivo && actual===i) {sincronizar();arrancar();}
      }).catch(()=>{if(visor===vivo && actual===i) sincronizar();});
    });
  }
  vidrio.addEventListener("webglcontextlost",e=>{e.preventDefault();visor=null;sincronizar()});
  vidrio.addEventListener("webglcontextrestored",cargarVisor);
  function redimensionar(){
    orbita.medir();atomizador.adaptar(escena,grupoNotas);dibujarNotas(0);dibujar();
  }
  function dibujar(){
    if (!listo) return;
    const ondas=reducido.matches ? 0 : 1;
    const salida = viaje && !viaje.cambiado ? suavizar(.045,.415,progreso) : 0;
    const entrada = Math.pow(Math.max(0,1-cambio/1.17),3);
    const aire = Math.sin(tiempo*1.52 + actual*1.82)*ondas;
    const base = [-.205,.09,-.11,.15][actual] || 0;
    const guiño = Math.sin(tiempo*1.14+actual)*.112*ondas;
    const ry = giro + base + guiño + inclinacion*.22 + entrada*2.38 - salida*1.47;
    const rz = [.092,-.107,.093,-.078][actual] + aire*.027 - entrada*.12 + salida*.08;
    const rx = -.044 + Math.sin(tiempo*.8)*.042*ondas + altitud;
    const y = .026*aire-.07*entrada+.045*salida;
    visor.dibujar(productos[actual].id,ry,rz,rx,y,1-.38*entrada-.21*salida,tiempo);
  }
  function rotar(){
    if(!listo) return;
    pasado=0;
    centrarModelo();
    inicioVuelta=giro;
    objetivo=Math.floor(giro/TAU+.5)*TAU + TAU;
    vuelta=0;arrancar();
  }
  girar.addEventListener("click", rotar);
  gesto.addEventListener("pointerdown",e=>{
    if (e.button!==0 || !e.isPrimary) return;
    gesto.setPointerCapture(e.pointerId);
    agarre={x:e.clientX,y:e.clientY,base:giro,id:e.pointerId,movido:false};
    vuelta=null;objetivo=giro;pasado=0;gesto.classList.add("agarrado");arrancar();
  });
  gesto.addEventListener("pointermove",e=>{
    if(!agarre || agarre.id!==e.pointerId) return;
    const dx=e.clientX-agarre.x;
    if(Math.abs(dx)>4) agarre.movido=true;
    objetivo=agarre.base+dx*TAU/(Math.max(180,gesto.clientWidth)*1.35);
    altitud=Math.max(-.28,Math.min(.28,(e.clientY-agarre.y)/600));
    arrancar();
  });
  function soltar(e) {
    if(!agarre || e.pointerId!==agarre.id) return;
    const clic=e.type==="pointerup" && !agarre.movido;
    agarre=null;gesto.classList.remove("agarrado");
    if(clic) rotar();
    else { rotarHasta=tiempo+.48; arrancar(); }
  }
  ["pointerup","pointercancel","lostpointercapture"].forEach(ev=>gesto.addEventListener(ev,soltar));
  portada.addEventListener("pointermove",e=>{
    if(e.pointerType==="mouse" && !reducido.matches) {
      puntero=(e.clientX/innerWidth-.5)*1.4;
      ratonX=Math.max(-1,Math.min(1,(e.clientX/innerWidth-.5)*2));
      ratonY=Math.max(-1,Math.min(1,(e.clientY/innerHeight-.5)*2));
    }
  });
  portada.addEventListener("pointerleave",()=>{puntero=0;ratonX=0;ratonY=0;});
  function fotograma(ahora) {
    raf=0;
    if (document.hidden || !visible || panel.open) return;
    const dt = Math.min(Math.max(0,ahora-ultimo),155);
    if(dt < 1000/65 && !agarre) {raf=requestAnimationFrame(fotograma);return;}
    ultimo=ahora;
    const activo=viaje || !pausa || orbita.pendiente() || agarre || vuelta!==null || cambio<1.6 || rotarHasta>tiempo || Math.abs(giro-objetivo)>.001 || Math.abs(altitud)>.001 || Math.abs(ratonX-suaveRatonX)>.004 || Math.abs(ratonY-suaveRatonY)>.004;
    if (!activo) return;
    tiempo+=dt/1000; cambio+=dt/1000;
    if (!viaje && !pausa && !agarre && vuelta===null && !encima && !acciones.contains(document.activeElement)
        && !orbita.detenida() && !portada.querySelector(".muestra:focus-visible")) pasado+=dt;
    if (!viaje && pasado>=duracion) solicitar(actual+1);
    avanzar(dt/1000);
    actualizarBarra();
    if (vuelta!==null) {
      vuelta=Math.min(1,vuelta+dt/(reducido.matches ? 2600 : 2120));
      giro=inicioVuelta+(objetivo-inicioVuelta)*suave(vuelta);
      if (vuelta>=1) {vuelta=null;giro=objetivo=0;}
    } else {
      if(!agarre && tiempo>=rotarHasta) objetivo=Math.round(objetivo/TAU)*TAU;
      giro+=(objetivo-giro)*(1-Math.exp(-dt/(agarre?42:175)));
    }
    if (!agarre) altitud*=Math.exp(-dt/120);
    const suavizado=1-Math.exp(-dt/215);
    inclinacion+=(puntero-inclinacion)*suavizado;
    suaveRatonX+=(ratonX-suaveRatonX)*suavizado;
    suaveRatonY+=(ratonY-suaveRatonY)*suavizado;
    dibujar();dibujarNotas(dt/1000);
    if(!reducido.matches && (tiempo-previo>.032 || viaje || cambio<1.6)){
      atomizador.pintar(tiempo,progreso,productos[actual].luz,posicionNotas,orbita.rastro);previo=tiempo;
    }
    if (!raf) raf=requestAnimationFrame(fotograma);
  }
  function arrancar() {
    if (raf || !visible || document.hidden || panel.open) return;
    ultimo=performance.now();raf=requestAnimationFrame(fotograma);
  }
  document.addEventListener("visibilitychange", () => {pausaVisual(); arrancar();});
  new IntersectionObserver(([e]) => { visible=e.isIntersecting;pausaVisual();arrancar(); }).observe(portada);
  window.addEventListener("resize",redimensionar);
  reducido.addEventListener("change", () => {
    const indice=destino();siguiente=null;terminar();
    pausa=reducido.matches;control();atomizador.limpiar();mostrar(indice);redimensionar();
  });

  // 04 · Catálogo
  const filtros = ["Todas", ...new Set(productos.map(p => p.familia))];
  $("#filtros").innerHTML = filtros.map(f => `<button data-accion="filtrar" data-familia="${f}">${f}</button>`).join("");
  function listar(familia) {
    const lista = productos.filter(p => familia === "Todas" || p.familia === familia);
    $$("#filtros button").forEach(b => b.setAttribute("aria-pressed", b.dataset.familia === familia));
    $("#productos").innerHTML = lista.map(p => `<article class="tarjeta" style="--tono:${p.tono}">
      <button class="preview" data-accion="ficha" data-id="${p.id}" aria-label="Ver detalles de ${p.nombre}">${frasco(p)}</button>
      ${favorito(p)}
      <div class="datos-tarjeta">
        <div>
          <h3><button data-accion="ficha" data-id="${p.id}">${p.nombre}</button></h3>
          <p class="detalle-min">${formato(p)}</p>
          <span class="valor-producto">${precio(p.precio)}</span>
        </div>
        <button class="icono rapido" aria-label="Añadir a la bolsa ${p.nombre}" data-accion="agregar" data-id="${p.id}">${icono("mas")}</button>
      </div>
    </article>`).join("");
    $("#coincidencias").textContent = lista.length + (lista.length === 1 ? " fragancia" : " fragancias");
  }
  function navegacion() {
    const sy = window.scrollY || window.pageYOffset || 0;
    $("#cabecera").classList.toggle("desplazada", sy > 4);
    let id = "inicio";
    for (const s of $$("main section")) if (s.getBoundingClientRect().top < innerHeight*.4) id = s.id;
    if (innerHeight + sy >= document.documentElement.scrollHeight - 4) id = "esencia";
    $$(".enlaces a").forEach(a => {
      if (a.hash === "#" + id) a.setAttribute("aria-current","location");
      else a.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", navegacion, {passive:true});
  window.addEventListener("hashchange", () => setTimeout(navegacion, 50));
  window.addEventListener("pageshow", navegacion);

  // 05 · Ventanas de producto, búsqueda, guía y selección local
  let vista = "", consulta = "", origen = "";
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
  panel.addEventListener("close", () => {vista = ""; origen = ""; pausaVisual(); arrancar();});
  panel.addEventListener("click", e => {
    if (e.target !== panel) return;
    const r = panel.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) cerrar();
  });
  const irCatalogo = '<a class="boton" href="#catalogo" data-accion="cerrar">Explorar catálogo</a>';
  const botonAgregar = p => `<button class="boton" data-accion="agregar" data-id="${p.id}">${icono("bolsa")}Añadir a la bolsa</button>`;
  let pedidoAbierto;
  function accionesPedido(lineas) {
    pedidoAbierto = PedidosElixir.preparar(lineas, TIENDA);
    const {enlace, texto} = pedidoAbierto;
    return `<div class="pedido-wa">
      ${enlace ? `<a class="boton whatsapp" href="${enlace}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">
        ${icono("whatsapp")}Pedir por WhatsApp</a>` : '<p>Falta el número de la tienda. Puedes copiar tu pedido.</p>'}
      <p class="nota">Precios de muestra. Confirma el envío del mensaje en WhatsApp. La tienda te indicará el costo de entrega y la forma de pago.</p>
      <details><summary>Ver mensaje del pedido</summary><p class="texto-pedido">${escapar(texto)}</p></details>
      <button class="copiar-pedido" data-accion="copiar">${icono("copiar")}Copiar pedido</button>
      <div id="estado-copia" role="status"></div></div>`;
  }
  function pedirUno(p) {
    abrir("directo", "Pedido directo", `<div class="linea">${linea(p)}</div>
      <p class="nota">Vas a pedir una unidad de ${p.nombre}. Tu bolsa se mantiene aparte.</p>
      ${accionesPedido([[p.id, 1]])}
      <button class="boton secundario" data-accion="agregar" data-id="${p.id}">Añadir a la bolsa y ajustar cantidad</button>`);
  }
  function verFicha(p, sugerencia = false) {
    origen = vista;
    const volver = {buscar:"Volver a la búsqueda",favoritos:"Volver a favoritos",bolsa:"Volver a la bolsa",guia:"Repetir la guía"}[origen];
    abrir("ficha", p.nombre, `
      <div class="preview" style="--tono:${p.tono}">${frasco(p)}</div>
      <div class="fila ficha">
        <div>
          <p class="etiqueta">${sugerencia ? "Tu recomendación" : p.familia + " · " + p.publico}</p>
          <p>${formato(p)} · ${precio(p.precio)}</p>
        </div>${favorito(p)}
      </div>
      <p>${p.frase}</p>
      <dl class="piramide">${[...etapas,"Intensidad"].map((k,i) =>
        `<div><dt>${k}</dt><dd>${i<3 ? motivo(p,i) : ""}${p.notas[i] || p.intensidad}</dd></div>`).join("")}</dl>
      <p>${p.momento}</p>${botonAgregar(p)}
      <button class="boton secundario directo-ficha" data-accion="directo" data-id="${p.id}">${icono("whatsapp")}Pedir este perfume por WhatsApp</button>
      ${volver ? `<button class="boton secundario" data-accion="${origen}">${volver}</button>` : ""}
    `);
  }
  const linea = p => `<button class="seleccion" data-accion="ficha" data-id="${p.id}">${frasco(p)}
      <span><span class="nombre">${p.nombre}</span><span class="detalle-min">${formato(p)}</span>${precio(p.precio)}</span></button>`;
  const resultados = lista => lista.map(p => `<div class="linea">${linea(p)}<div class="controles">${favorito(p)}
    <button class="icono rapido" aria-label="Añadir a la bolsa ${p.nombre}" data-accion="agregar" data-id="${p.id}">${icono("mas")}</button></div></div>`).join("");
  function verFavoritos() {
    const lista = productos.filter(p => favoritos.has(p.id));
    abrir("favoritos", "Favoritos", lista.length ? resultados(lista) :
      '<div class="vacia"><h3>Aún no tienes favoritos.</h3><p>Toca el corazón en el catálogo para guardar una fragancia.</p></div>' + irCatalogo);
  }
  function buscar() {
    if (vista !== "ficha") consulta = "";
    abrir("buscar", "Buscar perfumes", `<label for="busqueda">Nombre, familia o nota olfativa</label>
      <input type="search" id="busqueda" placeholder="Prueba con rosa, ámbar o menta" autocomplete="off">
      <div id="resultados" aria-live="polite"></div>`);
    const campo = $("#busqueda"), limpio = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const filtrar = () => {
      consulta = campo.value;
      const terminos = limpio(consulta).trim().split(/\s+/);
      const lista = productos.filter(p => {
        const texto = limpio([p.nombre,p.familia,p.publico,p.tipo,...p.notas].join(" "));
        return terminos.every(t => texto.includes(t));
      });
      $("#resultados").innerHTML = lista.length ? resultados(lista) : '<p class="vacia">No hay coincidencias. Prueba con otra nota o familia.</p>';
    };
    campo.value = consulta;
    campo.addEventListener("input",filtrar);
    filtrar();campo.focus();
  }
  function guia() {
    abrir("guia", "Tu fragancia", `<p>¿Qué aroma te gustaría llevar hoy?</p>
      ${productos.map(p => `<button class="selector" data-accion="sugerir" data-id="${p.id}">
        ${p.familia === "Fresca" ? "Fresco" : p.familia === "Amaderada" ? "Amaderado" : p.familia}
        <small>${p.notas[1]} · ${p.notas[2]}</small></button>`).join("")}`);
  }
  function menu() {
    abrir("menu", "Elixir Parfum", `<a class="selector" href="#inicio" data-accion="cerrar">Inicio</a>
      <a class="selector" href="#catalogo" data-accion="cerrar">Catálogo</a>
      <a class="selector" href="#esencia" data-accion="cerrar">Nuestra esencia</a>
      <button class="selector" data-accion="guia">Encuentra tu fragancia</button>`);
  }
  function verBolsa(foco = "") {
    if (!bolsa.size) {
      abrir("bolsa","Tu bolsa",'<div class="vacia"><h3>Tu bolsa está vacía.</h3><p>Elige un perfume para empezar tu selección.</p></div>' + irCatalogo);
      return;
    }
    const subtotal = PedidosElixir.preparar(bolsa, TIENDA).subtotal;
    const filas = [...bolsa].map(([id,n]) => {
      const p = porId(id);
      return `<div class="linea">
        <button class="icono" style="width:auto;height:auto" data-accion="ficha" data-id="${id}" aria-label="Detalles de ${p.nombre}">${frasco(p)}</button>
        <div style="flex:1"><span class="nombre">${p.nombre}</span>
          <span class="detalle-min">${p.ml} ml · ${precio(p.precio)} c/u</span>
          <div class="unidades">
            <button class="icono" id="menos-${id}" data-accion="restar" data-id="${id}" aria-label="Restar una unidad de ${p.nombre}" ${n===1 ? "disabled" : ""}>${icono("menos")}</button>
            <span>${n}</span>
            <button class="icono" id="mas-${id}" data-accion="agregar" data-id="${id}" aria-label="Sumar una unidad de ${p.nombre}" ${n===99 ? "disabled" : ""}>${icono("mas")}</button>
          </div>
        </div>
        <button class="icono" data-accion="eliminar" data-id="${id}" aria-label="Eliminar ${p.nombre}">${icono("papelera")}</button>
      </div>`;
    }).join("");
    const scroll = panel.scrollTop;
    abrir("bolsa","Tu bolsa",filas + `<div class="fila subtotal"><span>Subtotal (${moneda})</span><strong>${subtotal}</strong></div>
      ${accionesPedido(bolsa)}
      <button class="boton secundario" data-accion="cerrar">Seguir explorando</button>`);
    if (foco) {
      panel.scrollTop = scroll;
      const btn = document.getElementById(foco);
      if (btn && !btn.disabled) btn.focus({preventScroll:true});
    }
  }
  async function copiar() {
    const salida = $("#estado-copia");
    const resumen = pedidoAbierto.texto;
    try {
      await navigator.clipboard.writeText(resumen);
      salida.innerHTML = '<p class="respuesta">Pedido copiado.</p>';
      aviso("Pedido copiado.", true);
    } catch {
      salida.innerHTML = '<label class="nota" for="resumen">Selecciona el texto y usa Copiar.</label><textarea readonly id="resumen"></textarea>';
      const txt = salida.querySelector("textarea");
      txt.value = resumen;txt.focus();txt.select();
    }
  }
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-accion]");
    if (!b || b.disabled) return;
    const {accion, id, indice, familia} = b.dataset;
    const p = porId(id);
    switch (accion) {
      case "cerrar": cerrar();break;
      case "elegir": elegir(Number(indice));break;
      case "filtrar": listar(familia);break;
      case "notas": verNotas(p, Number(indice));break;
      case "ficha": verFicha(p);break;
      case "menu": menu();break;
      case "guia": guia();break;
      case "sugerir": verFicha(p,true);break;
      case "favoritos": verFavoritos();break;
      case "guardar":
        if (favoritos.has(id)) favoritos.delete(id); else favoritos.add(id);
        actualizar();
        aviso(p.nombre + (favoritos.has(id) ? " guardado en favoritos" : " eliminado de favoritos"), true);
        if (vista === "favoritos") verFavoritos();
        break;
      case "bolsa": verBolsa();break;
      case "buscar": buscar();break;
      case "directo": pedirUno(p);break;
      case "copiar": copiar();break;
      case "musica": alternarMusica();break;
      case "agregar":
      case "restar":
      case "eliminar": {
        const cantidad = accion === "eliminar" ? 0 : Math.min(99, (bolsa.get(id) || 0) + (accion === "agregar" ? 1 : -1));
        if (cantidad > 0) bolsa.set(id,cantidad); else bolsa.delete(id);
        actualizar();verBolsa(vista === "bolsa" ? b.id : "");
        aviso(p.nombre + ", unidades en la bolsa " + cantidad);
        break;
      }
    }
  });
  mostrar(0);control();listar("Todas");actualizar();navegacion();redimensionar();cargarVisor();arrancar();
})();
