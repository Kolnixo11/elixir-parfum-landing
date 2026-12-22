// Niebla de suelo y ráfagas de atomizador. Las texturas de vapor se calculan una vez.
// La ráfaga tiene un frente rápido, remolinos que se expanden y gotas que se frenan.
const BrumaElixir = (() => {
  function nube(semilla) {
    let s=semilla;
    const azar=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296);
    const tabla=Float32Array.from({length:65536},azar);
    const m=t=>t*t*(3-2*t);
    function n(x,y){
      const ix=Math.floor(x),iy=Math.floor(y);
      const a=m(x-ix),b=m(y-iy);
      const i=(ix&255)+((iy&255)<<8),j=((ix+1)&255)+((iy&255)<<8);
      return (1-b)*((1-a)*tabla[i]+a*tabla[j])+b*((1-a)*tabla[(i+256)&65535]+a*tabla[(j+256)&65535]);
    }
    const lado=256, c=document.createElement("canvas");
    c.width=c.height=lado;
    const g=c.getContext("2d"), pixels=g.createImageData(lado,lado);
    for (let j=0,k=0;j<lado;j++) for(let i=0;i<lado;i++,k+=4){
      const x=(i-128)/128,y=(j-128)/128;
      const r=Math.sqrt(x*x+y*y);
      if(r>.997) continue;
      const t=2.1*(1-r)+.65*n(x*3,y*3);
      const u=x*Math.cos(t)-y*Math.sin(t),v=x*Math.sin(t)+y*Math.cos(t);
      let a=3.6*u+1.8*n(u*2,v*2)+.36*n(u*5,v*5);
      let b=3.6*v+1.75*n(u*2+33,v*2)+.32*n(u*6+7,v*6);
      let f=0;
      for(let oct=0,p=.47;oct<6;oct++,p*=.56) {
        f+=p*n(a,b);
        const ax=a*1.62-b*1.22; b=a*1.22+b*1.62; a=ax;
      }
      const filamento=Math.max(0,1-11*Math.abs(f-.56));
      const densidad=(.045+Math.max(0,f-.305)*2.27+filamento*.268)*m(Math.min(1,(1-r)*1.65));
      const gris=141+124*f+azar()*15;
      pixels.data[k]=gris;pixels.data[k+1]=gris*.964;pixels.data[k+2]=gris*.913;
      pixels.data[k+3]=Math.min(255,densidad*245);
    }
    g.putImageData(pixels,0,0);
    return c;
  }
  function crear(lienzo) {
    const g=lienzo.getContext("2d");
    if(!g) return {adaptar(){},pintar(){},limpiar(){}};
    const vapor=[];
    const random=(a,b)=>a+(b-a)*Math.random();
    const motas=Array.from({length:155},()=>[Math.random(),Math.random(),random(.4,1.65),random(0,6.28)]);
    const gotas=Array.from({length:1570},()=>[random(.05,.96),random(-1,1)*Math.random(),random(.18,1.5),random(0,.3)]);
    const copos=Array.from({length:24},(_,i)=>[(i/24),random(-.6,.6),random(.65,1),random(-1,1)]);
    let w,h,x,y,tam;
    function adaptar(escena,grupo) {
      w=lienzo.clientWidth;h=lienzo.clientHeight;
      const factor=Math.min(1.5,window.devicePixelRatio||1,1280/w);
      lienzo.width=w*factor;lienzo.height=h*factor;
      g.setTransform(factor,0,0,factor,0,0);
      const caja=grupo.getBoundingClientRect(), rect=lienzo.getBoundingClientRect();
      x=caja.left-rect.left+caja.width*.5;
      y=caja.top-rect.top+caja.height*.5;tam=caja.width;
    }
    function humo(i,cx,cy,rx,ry,rad,alpha) {
      if(alpha<.002 || !vapor.length) return;
      g.save();g.globalAlpha=Math.min(1,alpha);
      g.translate(cx,cy);g.rotate(rad);g.drawImage(vapor[i%vapor.length],-rx,-ry,rx*2,ry*2);g.restore();
    }
    function limpiar(){g.clearRect(0,0,w,h);}
    // Arco muy corto de luz y gotas. Se atenúa al pasar por el plano posterior.
    function estela(p,t,rastro){
      if(p.opacidad<.04) return;
      const trazo=[], largo=18;
      for(let j=0;j<=largo;j++) trazo.push(rastro(p,j/largo));
      const k=p.opacidad;
      g.lineCap="round";
      g.strokeStyle="#ffdfa5";
      for(let j=2;j<largo;j++){
        const a=trazo[j],b=trazo[j+1];
        const luz=k*a.visible*Math.sin(Math.PI*j/largo);
        if(luz<.025) continue;
        g.globalAlpha=luz*.24;
        g.lineWidth=Math.max(.55,tam*.0011);
        g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();
      }
      for(let j=0;j<46;j++){
        const [q,d,r,lag]=gotas[p.i*48+j];
        const edad=(q+1.3+t*(.21+lag*.4))%1;
        const a=trazo[Math.floor(edad*largo)];
        if(a.visible<.05) continue;
        const delta=tam*(.018+.042*edad);
        const xx=a.x+delta*Math.cos(j*2.34+edad*2)*r;
        const yy=a.y+delta*(Math.sin(j*.58+edad*2)+d)*.73;
        const f=.58+.42*Math.cos(8*t+j*46);
        const rad=Math.max(.36,tam*.0015*r);
        g.fillStyle=j%4?"#ffdfa6":"#fffaf2";
        g.globalAlpha=a.visible*k*f*(1-edad)*.94;
        g.beginPath();g.arc(xx,yy,rad,0,Math.PI*2);g.fill();
        if(j%13===0) {
          g.globalAlpha*=.33;
          g.fillRect(xx-rad*3,yy-.4,rad*6,.8);
          g.fillRect(xx-.4,yy-rad*3,.8,rad*6);
        }
      }
    }
    const suave=(a,b,u)=>{
      const q=Math.max(0,Math.min(1,(u-a)/(b-a)));
      return q*q*(3-2*q);
    };
    function transicion(t,u,rgb,notas){
      // La nube entra desde la derecha y envuelve la botella antes del relevo.
      // Las volutas toman el tinte del siguiente perfume al disiparse.
      const nubeCentral=suave(.018,.36,u)*(1-suave(.405,.86,u));
      const onda=suave(.015,.51,u);
      const salida=suave(.37,.95,u);
      const fuerza=suave(.01,.123,u)*(1-suave(.27,.62,u));
      const brillo=suave(.23,.394,u)*(1-suave(.40,.7,u));
      const origenX=x+.472*tam;
      const cenX=x+tam*(.46-.49*onda-.34*salida);
      const cenY=y+tam*(.018-.052*onda-.094*salida);
      g.globalCompositeOperation="source-over";
      // Pluma principal con capas que ascienden y se expanden a diferente velocidad.
      for(let i=0;i<copos.length;i++){
        const [p,d,k,r]=copos[i],ang=i*2.4+u*.76*r;
        const A=onda*.54+.46;
        const cx=cenX+tam*(Math.cos(ang)*(.024+A*.26*p)+.086*d*salida);
        const cy=cenY+tam*(Math.sin(ang)*(.025+A*.258*p)+.036*d-.135*p*salida);
        const radio=tam*k*(.071+.146*onda+.071*salida);
        const presencia=nubeCentral*(.27+.25*p)*(1-.19*salida);
        humo(i,cx,cy,radio*1.21,radio*.97,r*3+r*u*2.6,presencia);
      }
      // La luz atraviesa el centro de la nube en el instante del cambio.
      if(brillo>.001){
        const r=tam*(.22+.085*onda);
        const luz=g.createRadialGradient(cenX,cenY,0,cenX,cenY,r);
        luz.addColorStop(0,"rgba(255,247,228,.56)");
        luz.addColorStop(.52,"rgba(255,237,217,.24)");luz.addColorStop(1,"rgba(255,230,221,0)");
        g.globalAlpha=brillo;g.fillStyle=luz;
        g.fillRect(cenX-r,cenY-r,2*r,2*r);
      }
      // Cada ingrediente arrastra su propia voluta hasta ocultarse y emerge bajo otra.
      for(const p of notas){
        if(p.blur) continue;
        const n=p.i;
        const retraso=typeof p.retraso==="number" ? p.retraso : [1,0,2][n%3]*.044;
        const local=u<.40 ? suave(.006+retraso,.134+retraso,u)*(1-suave(.19,.395,u)):
           suave(.407,.55+retraso,u)*(1-suave(.60+retraso,.89+retraso,u));
        const reloj=u<.40 ? u*2.5 : (u-.4)/.6;
        for(let j=0;j<5;j++){
          const a=2.39*j+reloj*(j%2?-1.9:2.1)+n;
          const r=tam*(.035+.042*reloj+.014*(j%3));
          const cx=p.x+tam*Math.cos(a)*(.022+.024*reloj);
          const cy=p.y+tam*(Math.sin(a)*(.024+.028*reloj)-.044*reloj);
          humo(3*n+j,cx,cy,r*1.46,r*1.14,a+reloj*.65,local*(.62-j*.057));
        }
      }
      // Luz de borde en el vapor. Se conserva el alfa para no teñir el fondo.
      const color=g.createLinearGradient(x-tam*.36,y+tam*.15,x+tam*.4,y-tam*.22);
      color.addColorStop(0,"rgba("+rgb+",.48)");color.addColorStop(.53,"rgba(255,241,224,.12)");
      color.addColorStop(1,"rgba("+rgb+",.44)");
      g.globalCompositeOperation="source-atop";
      g.globalAlpha=.88-.55*brillo;g.fillStyle=color;g.fillRect(0,0,w,h);
      g.globalCompositeOperation="screen";
      // Un chorro breve rompe en microgotas. El vapor permanece tras ellas.
      if(fuerza>.01) {
        g.fillStyle="#fff3d7";
        for(const [q,d,r,lag] of gotas){
          const edad=Math.max(0,u-lag*.54);
          if (!edad) continue;
          const distancia=tam*(.2+q)*(1-Math.exp(-edad*5.85));
          const cx=origenX-distancia,cy=y+tam*(.045+edad*edad*.145)+distancia*(d*.43-.09);
          g.globalAlpha=fuerza*.68*(.43+.38*r);
          g.fillRect(cx,cy,r*(1.1+Math.exp(-edad*12)*5.5),r*.94);
        }
      }
    }
    function pintar(t,u,rgb,notas,rastro) {
      limpiar();
      if(!vapor.length) vapor.push(nube(103));
      else if(vapor.length<4) vapor.push(nube(103+vapor.length*703));
      g.globalCompositeOperation="screen";
      g.fillStyle="rgb("+rgb+")";
      for(const [px,py,r,f] of motas){
        g.globalAlpha=(.25+.24*Math.sin(t+f))*(px<.38 ? .39:1);
        const a=(px*w+Math.sin(t*.39+f)*15),b=h-(py*h+t*(r+1)*6)%h;
        g.beginPath();g.arc(a,b,r*.82,0,6.284);g.fill();
      }
      for(let i=0;i<7;i++){
        const ang=i*6.283/7+t*.13;
        humo(i,x+tam*.46*Math.cos(ang),y+tam*(.338+.049*Math.sin(ang*2)),
          tam*.255,tam*(.066+.013*Math.sin(ang)),.09*Math.cos(ang),.11+.035*Math.cos(ang));
      }
      if(rastro) for(const p of notas) estela(p,t,rastro);
      if(u>=0 && u<1) transicion(t,u,rgb,notas);
      g.globalAlpha=1;g.globalCompositeOperation="source-over";
    }
    return {adaptar,pintar,limpiar};
  }
  return {crear};
})();

// Segundo atomizador. La posición inicial depende del recorte de la foto en cada ancho.
(() => {
  const area = document.querySelector("#esencia");
  const imagen = area.querySelector("img");
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden","true");canvas.id="pulverizador";
  imagen.after(canvas);
  const g=canvas.getContext("2d");
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  if(!g || !("IntersectionObserver" in window)) return;
  let raf=0,inicio=0,prev=0;
  const lluvia=Array.from({length:1650},()=>({
    velocidad:.5+Math.random()*.56,altura:(Math.random()-.5)*Math.random()*.54,
    inicio:Math.random()*.67,radio:.3+Math.random()*.96,profundidad:.7+Math.random()*.3
  }));
  function pintar(t){
    if(motion.matches) return parar();
    const dt=(t-inicio)*.001;
    if(dt>2.72) return parar();
    raf=requestAnimationFrame(pintar);
    if(t-prev<31) return;
    prev=t;
    const caja=imagen.getBoundingClientRect(),base=area.getBoundingClientRect();
    const w=base.width,h=base.height;
    if(canvas.width!==Math.round(w)||canvas.height!==Math.round(h)){
      canvas.width=Math.round(w);canvas.height=Math.round(h);
    }
    const ancho=Math.max(caja.width,caja.height*3),alto=ancho/3;
    const foco=parseFloat(getComputedStyle(imagen).objectPosition)/100;
    const x=caja.left-base.left+(caja.width-ancho)*foco+ancho*.8;
    const y=caja.top-base.top+(caja.height-alto)*.5+alto*.272;
    g.clearRect(0,0,w,h);
    g.fillStyle="#ffdda3";
    for(const p of lluvia){
      const edad=dt-p.inicio;
      if(edad<0 || edad>2) continue;
      const d=(1-Math.exp(-edad*1.85))*Math.min(w*.62,ancho*.62)*p.velocidad;
      const v=y+p.altura*d + edad*edad*24/p.profundidad;
      g.globalAlpha=Math.pow(1-edad*.5,2)*p.profundidad;
      g.fillRect(x-d,v,p.radio*(1+Math.exp(-edad*6)*3),p.radio);
    }
  }
  function parar(){
    cancelAnimationFrame(raf);raf=0;
    g.clearRect(0,0,canvas.width,canvas.height);
  }
  new IntersectionObserver(([e])=>{
    if (!e.isIntersecting) return parar();
    if (!motion.matches && !raf){
      inicio=performance.now();raf=requestAnimationFrame(pintar);
    }
  },{threshold:.49}).observe(imagen);
})();
