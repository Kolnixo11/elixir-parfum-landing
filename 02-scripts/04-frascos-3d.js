/* Visor 3D de Elixir. Mallas de sección variable en WebGL. Sin librerías ni CDN.
   Cada modelo se compone de vidrio, cuello y tapón. Los perfiles están medidos
   sobre las fotos del catálogo. Se parametrizan en unidades del alto de la foto. */
const FrascosElixir = (() => {
  "use strict";
  const TAU = Math.PI * 2;
  const perfiles = {
    // [ancho de la textura, alto, centro horizontal, color, grupos de anillos]
    // grupo = [exponente del contorno, material, [altura desde arriba, radio x, radio z]...]
    oud: [2172,724,315,[.61,.045,.012],[
      [.22,0,[[197,119,68],[201,146,80],[213,168,88],[228,181,95],[248,186,97],
        [664,186,97],[690,185,96],[699,178,91],[704,161,87],[706,144,80]]],
      [1,1,[[137,76],[148,79],[182,80],[186,82],[197,82],[202,77]]],
      [1,2,[[18,52],[22,82],[31,96],[41,103],[125,103],[143,101],[151,95],[156,85]]]
    ]],
    fleur: [2172,724,823,[.99,.43,.46],[
      [.89,0,[[236,63,49],[241,89,58],[258,126,69],[281,157,80],[321,193,91],
        [365,216,101],[422,228,108],[471,231,110],[514,226,109],[558,210,103],
        [597,192,96],[646,163,86],[679,152,82],[698,145,80],[705,131,78]]],
      [1,1,[[183,70],[189,74],[199,74],[210,69],[230,68],[238,69],[247,69]]],
      [1,3,Array.from({length:31},(_,i)=>[119-105*Math.cos(i*Math.PI/32),102*Math.sin(i*Math.PI/32)+1])]
    ]],
    azur: [2172,724,1328,[.015,.52,.65],[
      [.97,0,[[196,84],[204,107],[217,128],[237,145],[264,156],[293,161],
        [333,163],[666,163],[685,158],[699,143],[705,119]]],
      [1,1,[[143,82],[153,90],[184,91],[186,100],[195,100],[208,89]]],
      [1,4,[[20,68],[25,103],[32,111],[42,113],[140,113],[150,110],[157,93]]]
    ]],
    ambre: [2172,724,1834,[.86,.35,.047],[
      [.29,0,[[228,88,57],[235,113,65],[245,148,85],[258,177,103],[275,194,112],
        [297,200,114],[324,200,115],[664,200,115],[686,193,112],[698,182,102],[703,144,96]]],
      [1,1,[[140,65],[156,75],[167,77],[177,87],[189,87],[211,87],[220,79],[237,77]]],
      [.41,5,[[19,73,60],[33,93,74],[55,107,83],[76,110,85],[123,110,85],[147,103,77],[162,82,67]]]
    ]]
  };
  const vertex = `
    attribute vec3 pos, sur;
    attribute vec4 param;
    uniform mat3 spin;
    uniform vec4 cam;
    varying vec3 nrm, orb, point;
    varying vec4 uv;
    void main(){
      vec3 q = spin * pos;
      point = q;
      nrm = spin * sur;
      orb = sur; uv = param;
      float w = 1.0-q.z*.23;
      gl_Position = vec4(q.xy*cam.xy + cam.zw*w,-q.z,w);
    }`;
  const fragment = `
    precision highp float;
    varying vec3 nrm, orb, point;
    varying vec4 uv;
    uniform vec3 glass;
    uniform sampler2D foto;
    uniform float clock;
    uniform vec2 sheet;
    float lamp(float f,float b,float w) {
      float a = (f-b) / w; return 1.0/(1.0+a*a);
    }
    void main() {
      vec3 N=normalize(nrm);
      vec3 V=normalize(vec3(0.,0.,4.35)-point);
      vec3 R=reflect(-V,N);
      float face = max(0.0,dot(N,V));
      float rim = pow(1.0-face,3.0);
      float metal = step(.5,uv.w)*(1.-step(2.5,uv.w));
      float cap = step(.5,uv.w);
      float oro = step(.5,uv.w)*(1.-step(2.5,uv.w))*step(glass.b,.59);
      vec3 light=mix(vec3(.94,.975,1.),vec3(1.,.79,.46),oro);
      // Proyección de la fotografía en la cara anterior. Laterales tallados y dorso sin etiqueta.
      float back = 1.-smoothstep(-.15,.21,uv.z);
      vec2 tc=uv.xy;
      float cil = uv.z;
      float flank = 1.0-smoothstep(.12,.52,cil);
      float rib = sin(atan(orb.x,orb.z)*39.+point.y*.19);
      float source = abs(tc.x-sheet.x)/sheet.y;
      if(cap<.5 && flank>.001){
        float l = (.853+.054*sin(uv.z*8.+source*11.))*sheet.y;
        float side = sheet.x+mix(-1.,1.,step(sheet.x,tc.x))*l;
        tc.x = mix(tc.x,side,flank*smoothstep(.355,.41,tc.y)*(1.-smoothstep(.87,.94,tc.y)));
      }
      vec4 tex = texture2D(foto, tc);
      vec3 base = mix(glass,tex.rgb,smoothstep(.02,.8,tex.a));
      float bands=sin(190.*atan(orb.x,orb.z));
      if (cap<.5){
        vec3 tint=glass*(.69+.10*rib+.13*cos(point.y*9.));
        float backPanel = back * smoothstep(.35,.419,tc.y)*(1.-smoothstep(.816,.92,tc.y));
        vec3 plate = texture2D(foto,vec2(sheet.x+sheet.y*.86*orb.x,.825+.018*sin(orb.x*5.))).rgb;
        base=mix(base,.43*tint+.57*plate,backPanel);
        base=mix(base,base*.88+tint*.12,back);
      }
      float sweep = .13*sin(clock*.83+point.y*3.);
      float soft = lamp(R.x,-.63+sweep,.23)*.19 + lamp(R.x,.76,.18)*.12;
      float spec = lamp(R.x,-.74+sweep,.045)*.62 + lamp(R.x,.86,.023)*.80;
      spec *= smoothstep(-.36,.36,R.z+0.24);
      spec += lamp(R.y,.77,.055)*.51+lamp(R.y,-.77,.026)*.34;
      spec += pow(max(0.,dot(R,normalize(vec3(.35,.61,.64)))),42.)*.47;
      float edge=pow(abs(R.x),3.);
      float surf = (1.-smoothstep(.27,.96,face))*.58+.42;
      float label = (1.-cap)*(1.-flank)*smoothstep(.415,.45,uv.y)*(1.-smoothstep(.66,.74,uv.y));
      float grain = step(1.5,uv.w)*(1.-step(2.5,uv.w))*bands;
      vec3 color = base * (.92+.08*face+grain*.085 + .06*max(N.y,0.));
      color *= 1.-.23*flank*(1.-metal);
      color += (spec+soft)*light*surf*(1.-.65*label);
      color += (.10+.5*edge)*rim*mix(vec3(.97,.80,.66),light,.65);
      color += .09*glass*(1.-face)*(1.-metal);
      gl_FragColor = vec4(clamp(color,0.,1.),1.);
    }`;

  function programa(g) {
    const p = g.createProgram();
    for(const [tipo,codigo] of [[g.VERTEX_SHADER,vertex],[g.FRAGMENT_SHADER,fragment]]){
      const shader = g.createShader(tipo);
      g.shaderSource(shader,codigo);g.compileShader(shader);
      if (!g.getShaderParameter(shader,g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(shader));
      g.attachShader(p,shader);g.deleteShader(shader);
    }
    g.linkProgram(p);
    if(!g.getProgramParameter(p,g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p));
    return p;
  }
  function geometria(id) {
    const [ancho,alto,centro,color,grupos] = perfiles[id];
    const data=[],indices=[];
    const potencia=(x,e)=>Math.sign(x)*Math.pow(Math.abs(x)<1e-8 ? 0 : Math.abs(x),e);
    const normalizar=(x,y,z)=>{ const d=Math.hypot(x,y,z)||1;return [x/d,y/d,z/d]; };
    for (const [forma,material,perfil] of grupos) {
      const lados = material === 5 ? 20 : 112;
      const primero=perfil[0],ultimo=perfil[perfil.length-1];
      const anillos=[[primero[0]-.1,.0001,.0001],...perfil,[ultimo[0]+.1,.0001,.0001]];
      const inicio=data.length/10;
      for(let j=0;j<anillos.length;j++){
        const [y,r,d=r] = anillos[j];
        const prev=anillos[Math.max(0,j-1)],next=anillos[Math.min(j+1,anillos.length-1)];
        const dy=next[0]-prev[0];
        for(let i=0;i<=lados;i++){
          const t=i*TAU/lados;
          const a=potencia(Math.sin(t),forma), b=potencia(Math.cos(t),forma);
          const x=r*a,z=d*b;
          let nx=potencia(a,2/forma-1)/r, nz=potencia(b,2/forma-1)/d;
          let ny=(nx*a*(next[1]-prev[1])+nz*b*((next[2]??next[1])-(prev[2]??prev[1])))/Math.max(.01,dy);
          if(j===0||j===anillos.length-1){nx=nz=0;ny=j===0?1:-1;}
          const u = centro + x*.982;
          data.push(x/alto,.5-y/alto,z/alto,...normalizar(nx,ny,nz),u/ancho,y/alto,b,material);
          if (j>0 && i<lados) {
            const k=inicio+j*(lados+1)+i;
            indices.push(k-lados-1,k,k+1,k+1,k-lados,k-lados-1);
          }
        }
      }
    }
    return {vertices:new Float32Array(data), caras:new Uint16Array(indices), color,
      mapa:[centro/ancho,Math.max(...grupos[0][2].map(f=>f[1]))/ancho]};
  }
  function rotacion(y,p,r) {
    const cy=Math.cos(y),sy=Math.sin(y),cp=Math.cos(p),sp=Math.sin(p),cr=Math.cos(r),sr=Math.sin(r);
    return [
      cr*cy-sr*sp*sy,sr*cy+cr*sp*sy,-cp*sy,
      -sr*cp,cr*cp,sp,
      cr*sy+sr*sp*cy,sr*sy-cr*sp*cy,cp*cy
    ];
  }
  function obtenerTexturas() {
    if (location.protocol!=="file:" || (typeof ELIXIR_ESTILOS!=="undefined" && ELIXIR_ESTILOS.oud?.frasco?.startsWith("data:"))) return Promise.resolve();
    // La carpeta descomprimida puede abrirse con doble clic sin servidor HTTP.
    return new Promise((ok,fallo)=>{
      const src=document.createElement("script");src.src="02-scripts/06-texturas-locales.js";
      src.onload=ok;src.onerror=fallo;document.head.append(src);
    });
  }
  function iniciar(canvas) {
    const opciones={alpha:true,premultipliedAlpha:true,antialias:true,depth:true,preserveDrawingBuffer:false};
    const g=canvas.getContext("webgl2",opciones) || canvas.getContext("webgl",opciones);
    if(!g) return null;
    const shader=programa(g);
    const atributos=["pos","sur","param"].map(a=>g.getAttribLocation(shader,a));
    const U={};
    for(const k of ["spin","cam","glass","clock","sheet","foto"]) U[k]=g.getUniformLocation(shader,k);
    const modelos=new Map(),texturas=new Map();
    g.useProgram(shader);g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);
    g.clearColor(0,0,0,0);g.uniform1i(U.foto,0);
    const locales=obtenerTexturas();
    async function preparar(p){
      const clave = p.visual3d || p.id;
      if (!perfiles[clave]) return;
      await locales;
      const ruta=window.ELIXIR_LOCAL?.[p.frasco] || p.frasco;
      if(!texturas.has(ruta)){
        const imagen=new Image();imagen.src=ruta;
        texturas.set(ruta,imagen.decode().then(()=>{
          const tex=g.createTexture();
          g.bindTexture(g.TEXTURE_2D,tex);
          g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);
          g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
          g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);
          g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);
          g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,imagen);
          if (typeof WebGL2RenderingContext!=="undefined" && g instanceof WebGL2RenderingContext) {
            g.generateMipmap(g.TEXTURE_2D);
            g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);
          }
          if(g.getError()!==g.NO_ERROR) throw Error("No se pudo cargar la textura del frasco");
          return tex;
        }));
      }
      const tex=await texturas.get(ruta);
      const {vertices,caras,color,mapa}=geometria(clave);
      const v=g.createBuffer(),f=g.createBuffer();
      g.bindBuffer(g.ARRAY_BUFFER,v);g.bufferData(g.ARRAY_BUFFER,vertices,g.STATIC_DRAW);
      g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,f);g.bufferData(g.ELEMENT_ARRAY_BUFFER,caras,g.STATIC_DRAW);
      modelos.set(clave,{v,f,color,mapa,tex,n:caras.length});
    }
    function dibujar(id,angulo,inclina,cabeceo,sube,zoom,tiempo) {
      const m=modelos.get(id);
      if(!m || g.isContextLost()) return false;
      const px=Math.min(1.6, Math.max(1,devicePixelRatio||1),1000/Math.max(canvas.clientHeight,1));
      const w=Math.max(2,Math.round(canvas.clientWidth*px)),h=Math.max(2, Math.round(canvas.clientHeight*px));
      if(canvas.width!==w || canvas.height!==h){canvas.width=w;canvas.height=h;}
      g.viewport(0,0,w,h);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
      g.bindBuffer(g.ARRAY_BUFFER,m.v);
      g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,m.f);
      atributos.forEach((a,i)=>{
        g.enableVertexAttribArray(a);
        g.vertexAttribPointer(a,i===2?4:3,g.FLOAT,false,40,i*12);
      });
      g.bindTexture(g.TEXTURE_2D,m.tex);
      g.uniformMatrix3fv(U.spin,false,rotacion(angulo,cabeceo,inclina));
      g.uniform4f(U.cam,1.62*h*zoom/w,1.62*zoom,0,sube);
      g.uniform3fv(U.glass,m.color);g.uniform2fv(U.sheet,m.mapa);g.uniform1f(U.clock,tiempo);
      g.drawElements(g.TRIANGLES,m.n,g.UNSIGNED_SHORT,0);
      return true;
    }
    return {preparar,dibujar,disponible:id=>modelos.has(id) && !g.isContextLost()};
  }
  return {iniciar};
})();
