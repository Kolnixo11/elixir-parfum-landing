// Índice generado desde notas/notas.json. Cada fichero se solicita solo al mostrarlo.
const NotasElixir = (() => {
  const biblioteca = [
    {"id": "limon", "nombre": "Limón", "categoria": "Cítricas", "aliases": ["lemon"], "imagen": "notas/stickers/limon.webp"},
    {"id": "bergamota", "nombre": "Bergamota", "categoria": "Cítricas", "aliases": ["bergamot"], "imagen": "notas/stickers/bergamota.webp"},
    {"id": "naranja", "nombre": "Naranja", "categoria": "Cítricas", "aliases": ["orange", "naranja dulce"], "imagen": "notas/stickers/naranja.webp"},
    {"id": "mandarina", "nombre": "Mandarina", "categoria": "Cítricas", "aliases": ["mandarin", "tangerine"], "imagen": "notas/stickers/mandarina.webp"},
    {"id": "pomelo", "nombre": "Pomelo", "categoria": "Cítricas", "aliases": ["grapefruit", "toronja"], "imagen": "notas/stickers/pomelo.webp"},
    {"id": "lima", "nombre": "Lima", "categoria": "Cítricas", "aliases": ["lime", "limón verde"], "imagen": "notas/stickers/lima.webp"},
    {"id": "yuzu", "nombre": "Yuzu", "categoria": "Cítricas", "aliases": ["yuzu japonés"], "imagen": "notas/stickers/yuzu.webp"},
    {"id": "naranja-sanguina", "nombre": "Naranja sanguina", "categoria": "Cítricas", "aliases": ["blood orange", "naranja roja"], "imagen": "notas/stickers/naranja-sanguina.webp"},
    {"id": "cidra", "nombre": "Cidra", "categoria": "Cítricas", "aliases": ["citron"], "imagen": "notas/stickers/cidra.webp"},
    {"id": "kumquat", "nombre": "Kumquat", "categoria": "Cítricas", "aliases": ["quinoto"], "imagen": "notas/stickers/kumquat.webp"},
    {"id": "manzana-verde", "nombre": "Manzana verde", "categoria": "Frutales", "aliases": ["green apple"], "imagen": "notas/stickers/manzana-verde.webp"},
    {"id": "manzana-roja", "nombre": "Manzana roja", "categoria": "Frutales", "aliases": ["red apple"], "imagen": "notas/stickers/manzana-roja.webp"},
    {"id": "pera", "nombre": "Pera", "categoria": "Frutales", "aliases": ["pear"], "imagen": "notas/stickers/pera.webp"},
    {"id": "melocoton", "nombre": "Melocotón", "categoria": "Frutales", "aliases": ["peach", "durazno"], "imagen": "notas/stickers/melocoton.webp"},
    {"id": "albaricoque", "nombre": "Albaricoque", "categoria": "Frutales", "aliases": ["apricot", "damasco", "chabacano"], "imagen": "notas/stickers/albaricoque.webp"},
    {"id": "ciruela", "nombre": "Ciruela", "categoria": "Frutales", "aliases": ["plum"], "imagen": "notas/stickers/ciruela.webp"},
    {"id": "cereza", "nombre": "Cereza", "categoria": "Frutales", "aliases": ["cherry"], "imagen": "notas/stickers/cereza.webp"},
    {"id": "fresa", "nombre": "Fresa", "categoria": "Frutales", "aliases": ["strawberry", "frutilla"], "imagen": "notas/stickers/fresa.webp"},
    {"id": "frambuesa", "nombre": "Frambuesa", "categoria": "Frutales", "aliases": ["raspberry"], "imagen": "notas/stickers/frambuesa.webp"},
    {"id": "mora", "nombre": "Mora", "categoria": "Frutales", "aliases": ["blackberry", "zarzamora"], "imagen": "notas/stickers/mora.webp"},
    {"id": "grosella-negra", "nombre": "Grosella negra", "categoria": "Frutales", "aliases": ["blackcurrant", "cassis", "grosella negra"], "imagen": "notas/stickers/grosella-negra.webp"},
    {"id": "grosella-roja", "nombre": "Grosella roja", "categoria": "Frutales", "aliases": ["redcurrant"], "imagen": "notas/stickers/grosella-roja.webp"},
    {"id": "arandano", "nombre": "Arándano", "categoria": "Frutales", "aliases": ["blueberry"], "imagen": "notas/stickers/arandano.webp"},
    {"id": "uva", "nombre": "Uva", "categoria": "Frutales", "aliases": ["grape"], "imagen": "notas/stickers/uva.webp"},
    {"id": "granada", "nombre": "Granada", "categoria": "Frutales", "aliases": ["pomegranate"], "imagen": "notas/stickers/granada.webp"},
    {"id": "rosa", "nombre": "Rosa", "categoria": "Florales", "aliases": ["rose", "rosa roja"], "imagen": "notas/stickers/rosa.webp"},
    {"id": "rosa-de-damasco", "nombre": "Rosa de Damasco", "categoria": "Florales", "aliases": ["damask rose", "rosa damascena"], "imagen": "notas/stickers/rosa-de-damasco.webp"},
    {"id": "jazmin", "nombre": "Jazmín", "categoria": "Florales", "aliases": ["jasmine"], "imagen": "notas/stickers/jazmin.webp"},
    {"id": "jazmin-sambac", "nombre": "Jazmín sambac", "categoria": "Florales", "aliases": ["Arabian jasmine", "jazmín árabe"], "imagen": "notas/stickers/jazmin-sambac.webp"},
    {"id": "flor-de-azahar", "nombre": "Flor de azahar", "categoria": "Florales", "aliases": ["orange blossom", "azahar"], "imagen": "notas/stickers/flor-de-azahar.webp"},
    {"id": "neroli", "nombre": "Neroli", "categoria": "Florales", "aliases": ["nerolí", "neroli oil"], "imagen": "notas/stickers/neroli.webp"},
    {"id": "nardo", "nombre": "Nardo", "categoria": "Florales", "aliases": ["tuberose", "tuberosa"], "imagen": "notas/stickers/nardo.webp"},
    {"id": "gardenia", "nombre": "Gardenia", "categoria": "Florales", "aliases": ["gardenia blanca"], "imagen": "notas/stickers/gardenia.webp"},
    {"id": "magnolia", "nombre": "Magnolia", "categoria": "Florales", "aliases": ["magnolia rosa"], "imagen": "notas/stickers/magnolia.webp"},
    {"id": "ylang-ylang", "nombre": "Ylang-ylang", "categoria": "Florales", "aliases": ["ilang ilang", "ylang ylang"], "imagen": "notas/stickers/ylang-ylang.webp"},
    {"id": "orquidea", "nombre": "Orquídea", "categoria": "Florales", "aliases": ["orchid"], "imagen": "notas/stickers/orquidea.webp"},
    {"id": "peonia", "nombre": "Peonía", "categoria": "Florales", "aliases": ["peony"], "imagen": "notas/stickers/peonia.webp"},
    {"id": "iris", "nombre": "Iris", "categoria": "Florales", "aliases": ["orris", "lirio azul"], "imagen": "notas/stickers/iris.webp"},
    {"id": "violeta", "nombre": "Violeta", "categoria": "Florales", "aliases": ["violet"], "imagen": "notas/stickers/violeta.webp"},
    {"id": "lavanda", "nombre": "Lavanda", "categoria": "Florales", "aliases": ["lavender"], "imagen": "notas/stickers/lavanda.webp"},
    {"id": "lirio-del-valle", "nombre": "Lirio del valle", "categoria": "Florales", "aliases": ["lily of the valley", "muguete", "muguet"], "imagen": "notas/stickers/lirio-del-valle.webp"},
    {"id": "fresia", "nombre": "Fresia", "categoria": "Florales", "aliases": ["freesia"], "imagen": "notas/stickers/fresia.webp"},
    {"id": "lirio", "nombre": "Lirio", "categoria": "Florales", "aliases": ["lily", "azucena"], "imagen": "notas/stickers/lirio.webp"},
    {"id": "loto", "nombre": "Loto", "categoria": "Florales", "aliases": ["lotus"], "imagen": "notas/stickers/loto.webp"},
    {"id": "nenufar", "nombre": "Nenúfar", "categoria": "Florales", "aliases": ["water lily"], "imagen": "notas/stickers/nenufar.webp"},
    {"id": "heliotropo", "nombre": "Heliotropo", "categoria": "Florales", "aliases": ["heliotrope"], "imagen": "notas/stickers/heliotropo.webp"},
    {"id": "mimosa", "nombre": "Mimosa", "categoria": "Florales", "aliases": ["acacia"], "imagen": "notas/stickers/mimosa.webp"},
    {"id": "osmanto", "nombre": "Osmanto", "categoria": "Florales", "aliases": ["osmanthus"], "imagen": "notas/stickers/osmanto.webp"},
    {"id": "geranio", "nombre": "Geranio", "categoria": "Florales", "aliases": ["geranium"], "imagen": "notas/stickers/geranio.webp"},
    {"id": "flor-de-cerezo", "nombre": "Flor de cerezo", "categoria": "Florales", "aliases": ["cherry blossom", "sakura"], "imagen": "notas/stickers/flor-de-cerezo.webp"},
    {"id": "pina", "nombre": "Piña", "categoria": "Frutales", "aliases": ["pineapple", "ananá"], "imagen": "notas/stickers/pina.webp"},
    {"id": "mango", "nombre": "Mango", "categoria": "Frutales", "aliases": ["mango tropical"], "imagen": "notas/stickers/mango.webp"},
    {"id": "maracuya", "nombre": "Maracuyá", "categoria": "Frutales", "aliases": ["passion fruit", "parchita", "fruta de la pasión"], "imagen": "notas/stickers/maracuya.webp"},
    {"id": "lichi", "nombre": "Lichi", "categoria": "Frutales", "aliases": ["lychee", "litchi"], "imagen": "notas/stickers/lichi.webp"},
    {"id": "coco", "nombre": "Coco", "categoria": "Frutales", "aliases": ["coconut"], "imagen": "notas/stickers/coco.webp"},
    {"id": "higo", "nombre": "Higo", "categoria": "Frutales", "aliases": ["fig"], "imagen": "notas/stickers/higo.webp"},
    {"id": "melon", "nombre": "Melón", "categoria": "Frutales", "aliases": ["melon"], "imagen": "notas/stickers/melon.webp"},
    {"id": "sandia", "nombre": "Sandía", "categoria": "Frutales", "aliases": ["watermelon", "patilla"], "imagen": "notas/stickers/sandia.webp"},
    {"id": "kiwi", "nombre": "Kiwi", "categoria": "Frutales", "aliases": ["kiwi verde"], "imagen": "notas/stickers/kiwi.webp"},
    {"id": "guayaba", "nombre": "Guayaba", "categoria": "Frutales", "aliases": ["guava"], "imagen": "notas/stickers/guayaba.webp"},
    {"id": "platano", "nombre": "Plátano", "categoria": "Frutales", "aliases": ["banana", "cambur"], "imagen": "notas/stickers/platano.webp"},
    {"id": "pera-asiatica", "nombre": "Pera asiática", "categoria": "Frutales", "aliases": ["nashi", "asian pear"], "imagen": "notas/stickers/pera-asiatica.webp"},
    {"id": "datil", "nombre": "Dátil", "categoria": "Frutales", "aliases": ["date"], "imagen": "notas/stickers/datil.webp"},
    {"id": "frutas-rojas", "nombre": "Frutas rojas", "categoria": "Frutales", "aliases": ["red berries", "frutos rojos"], "imagen": "notas/stickers/frutas-rojas.webp"},
    {"id": "frutas-tropicales", "nombre": "Frutas tropicales", "categoria": "Frutales", "aliases": ["tropical fruits"], "imagen": "notas/stickers/frutas-tropicales.webp"},
    {"id": "menta", "nombre": "Menta", "categoria": "Verdes y aromáticas", "aliases": ["mint", "hierbabuena"], "imagen": "notas/stickers/menta.webp"},
    {"id": "albahaca", "nombre": "Albahaca", "categoria": "Verdes y aromáticas", "aliases": ["basil"], "imagen": "notas/stickers/albahaca.webp"},
    {"id": "romero", "nombre": "Romero", "categoria": "Verdes y aromáticas", "aliases": ["rosemary"], "imagen": "notas/stickers/romero.webp"},
    {"id": "salvia", "nombre": "Salvia", "categoria": "Verdes y aromáticas", "aliases": ["sage"], "imagen": "notas/stickers/salvia.webp"},
    {"id": "salvia-esclarea", "nombre": "Salvia esclarea", "categoria": "Verdes y aromáticas", "aliases": ["clary sage", "salvia romana"], "imagen": "notas/stickers/salvia-esclarea.webp"},
    {"id": "tomillo", "nombre": "Tomillo", "categoria": "Verdes y aromáticas", "aliases": ["thyme"], "imagen": "notas/stickers/tomillo.webp"},
    {"id": "estragon", "nombre": "Estragón", "categoria": "Verdes y aromáticas", "aliases": ["tarragon"], "imagen": "notas/stickers/estragon.webp"},
    {"id": "hierba-verde", "nombre": "Hierba verde", "categoria": "Verdes y aromáticas", "aliases": ["grass", "hierba recién cortada"], "imagen": "notas/stickers/hierba-verde.webp"},
    {"id": "hoja-de-higuera", "nombre": "Hoja de higuera", "categoria": "Verdes y aromáticas", "aliases": ["fig leaf"], "imagen": "notas/stickers/hoja-de-higuera.webp"},
    {"id": "hoja-de-violeta", "nombre": "Hoja de violeta", "categoria": "Verdes y aromáticas", "aliases": ["violet leaf"], "imagen": "notas/stickers/hoja-de-violeta.webp"},
    {"id": "canela", "nombre": "Canela", "categoria": "Especiadas", "aliases": ["cinnamon"], "imagen": "notas/stickers/canela.webp"},
    {"id": "cardamomo", "nombre": "Cardamomo", "categoria": "Especiadas", "aliases": ["cardamom"], "imagen": "notas/stickers/cardamomo.webp"},
    {"id": "pimienta-negra", "nombre": "Pimienta negra", "categoria": "Especiadas", "aliases": ["black pepper"], "imagen": "notas/stickers/pimienta-negra.webp"},
    {"id": "pimienta-rosa", "nombre": "Pimienta rosa", "categoria": "Especiadas", "aliases": ["pink pepper"], "imagen": "notas/stickers/pimienta-rosa.webp"},
    {"id": "azafran", "nombre": "Azafrán", "categoria": "Especiadas", "aliases": ["saffron"], "imagen": "notas/stickers/azafran.webp"},
    {"id": "jengibre", "nombre": "Jengibre", "categoria": "Especiadas", "aliases": ["ginger"], "imagen": "notas/stickers/jengibre.webp"},
    {"id": "nuez-moscada", "nombre": "Nuez moscada", "categoria": "Especiadas", "aliases": ["nutmeg"], "imagen": "notas/stickers/nuez-moscada.webp"},
    {"id": "clavo-de-olor", "nombre": "Clavo de olor", "categoria": "Especiadas", "aliases": ["clove"], "imagen": "notas/stickers/clavo-de-olor.webp"},
    {"id": "anis-estrellado", "nombre": "Anís estrellado", "categoria": "Especiadas", "aliases": ["star anise"], "imagen": "notas/stickers/anis-estrellado.webp"},
    {"id": "cilantro", "nombre": "Cilantro", "categoria": "Especiadas", "aliases": ["coriander", "semillas de cilantro"], "imagen": "notas/stickers/cilantro.webp"},
    {"id": "comino", "nombre": "Comino", "categoria": "Especiadas", "aliases": ["cumin"], "imagen": "notas/stickers/comino.webp"},
    {"id": "enebro", "nombre": "Enebro", "categoria": "Especiadas", "aliases": ["juniper", "enebro en bayas"], "imagen": "notas/stickers/enebro.webp"},
    {"id": "chile", "nombre": "Chile", "categoria": "Especiadas", "aliases": ["chili", "ají picante"], "imagen": "notas/stickers/chile.webp"},
    {"id": "regaliz", "nombre": "Regaliz", "categoria": "Especiadas", "aliases": ["licorice"], "imagen": "notas/stickers/regaliz.webp"},
    {"id": "curcuma", "nombre": "Cúrcuma", "categoria": "Especiadas", "aliases": ["turmeric"], "imagen": "notas/stickers/curcuma.webp"},
    {"id": "vainilla", "nombre": "Vainilla", "categoria": "Dulces y gourmand", "aliases": ["vanilla"], "imagen": "notas/stickers/vainilla.webp"},
    {"id": "haba-tonka", "nombre": "Haba tonka", "categoria": "Dulces y gourmand", "aliases": ["tonka bean", "cumaru"], "imagen": "notas/stickers/haba-tonka.webp"},
    {"id": "cafe", "nombre": "Café", "categoria": "Dulces y gourmand", "aliases": ["coffee"], "imagen": "notas/stickers/cafe.webp"},
    {"id": "cacao", "nombre": "Cacao", "categoria": "Dulces y gourmand", "aliases": ["cocoa"], "imagen": "notas/stickers/cacao.webp"},
    {"id": "chocolate", "nombre": "Chocolate", "categoria": "Dulces y gourmand", "aliases": ["dark chocolate", "chocolate negro"], "imagen": "notas/stickers/chocolate.webp"},
    {"id": "caramelo", "nombre": "Caramelo", "categoria": "Dulces y gourmand", "aliases": ["caramel"], "imagen": "notas/stickers/caramelo.webp"},
    {"id": "miel", "nombre": "Miel", "categoria": "Dulces y gourmand", "aliases": ["honey"], "imagen": "notas/stickers/miel.webp"},
    {"id": "praline", "nombre": "Praliné", "categoria": "Dulces y gourmand", "aliases": ["praline"], "imagen": "notas/stickers/praline.webp"},
    {"id": "almendra", "nombre": "Almendra", "categoria": "Dulces y gourmand", "aliases": ["almond"], "imagen": "notas/stickers/almendra.webp"},
    {"id": "pistacho", "nombre": "Pistacho", "categoria": "Dulces y gourmand", "aliases": ["pistachio"], "imagen": "notas/stickers/pistacho.webp"},
    {"id": "oud", "nombre": "Oud", "categoria": "Maderas y musgos", "aliases": ["agarwood", "oudh", "aoud", "madera de agar"], "imagen": "notas/stickers/oud.webp"},
    {"id": "sandalo", "nombre": "Sándalo", "categoria": "Maderas y musgos", "aliases": ["sandalwood"], "imagen": "notas/stickers/sandalo.webp"},
    {"id": "cedro", "nombre": "Cedro", "categoria": "Maderas y musgos", "aliases": ["cedar", "cedarwood"], "imagen": "notas/stickers/cedro.webp"},
    {"id": "vetiver", "nombre": "Vetiver", "categoria": "Maderas y musgos", "aliases": ["vetiver grass"], "imagen": "notas/stickers/vetiver.webp"},
    {"id": "pachuli", "nombre": "Pachulí", "categoria": "Maderas y musgos", "aliases": ["patchouli", "pachuli"], "imagen": "notas/stickers/pachuli.webp"},
    {"id": "guayaco", "nombre": "Guayaco", "categoria": "Maderas y musgos", "aliases": ["guaiac wood", "gayaco"], "imagen": "notas/stickers/guayaco.webp"},
    {"id": "abedul", "nombre": "Abedul", "categoria": "Maderas y musgos", "aliases": ["birch"], "imagen": "notas/stickers/abedul.webp"},
    {"id": "cipres", "nombre": "Ciprés", "categoria": "Maderas y musgos", "aliases": ["cypress"], "imagen": "notas/stickers/cipres.webp"},
    {"id": "pino", "nombre": "Pino", "categoria": "Maderas y musgos", "aliases": ["pine"], "imagen": "notas/stickers/pino.webp"},
    {"id": "roble", "nombre": "Roble", "categoria": "Maderas y musgos", "aliases": ["oak"], "imagen": "notas/stickers/roble.webp"},
    {"id": "bambu", "nombre": "Bambú", "categoria": "Maderas y musgos", "aliases": ["bamboo"], "imagen": "notas/stickers/bambu.webp"},
    {"id": "musgo-de-roble", "nombre": "Musgo de roble", "categoria": "Maderas y musgos", "aliases": ["oakmoss"], "imagen": "notas/stickers/musgo-de-roble.webp"},
    {"id": "musgo", "nombre": "Musgo", "categoria": "Maderas y musgos", "aliases": ["moss"], "imagen": "notas/stickers/musgo.webp"},
    {"id": "madera-de-cachemira", "nombre": "Madera de cachemira", "categoria": "Maderas y musgos", "aliases": ["cashmere wood", "cachemira"], "imagen": "notas/stickers/madera-de-cachemira.webp"},
    {"id": "madera-a-la-deriva", "nombre": "Madera a la deriva", "categoria": "Maderas y musgos", "aliases": ["driftwood"], "imagen": "notas/stickers/madera-a-la-deriva.webp"},
    {"id": "ambar", "nombre": "Ámbar", "categoria": "Ámbar y resinas", "aliases": ["amber"], "imagen": "notas/stickers/ambar.webp"},
    {"id": "incienso", "nombre": "Incienso", "categoria": "Ámbar y resinas", "aliases": ["incense", "olíbano"], "imagen": "notas/stickers/incienso.webp"},
    {"id": "mirra", "nombre": "Mirra", "categoria": "Ámbar y resinas", "aliases": ["myrrh"], "imagen": "notas/stickers/mirra.webp"},
    {"id": "benjui", "nombre": "Benjuí", "categoria": "Ámbar y resinas", "aliases": ["benzoin"], "imagen": "notas/stickers/benjui.webp"},
    {"id": "ladano", "nombre": "Ládano", "categoria": "Ámbar y resinas", "aliases": ["labdanum", "jara"], "imagen": "notas/stickers/ladano.webp"},
    {"id": "elemi", "nombre": "Elemi", "categoria": "Ámbar y resinas", "aliases": ["elemí"], "imagen": "notas/stickers/elemi.webp"},
    {"id": "balsamo-del-peru", "nombre": "Bálsamo del Perú", "categoria": "Ámbar y resinas", "aliases": ["peru balsam"], "imagen": "notas/stickers/balsamo-del-peru.webp"},
    {"id": "abeto", "nombre": "Abeto", "categoria": "Ámbar y resinas", "aliases": ["fir", "bálsamo de abeto"], "imagen": "notas/stickers/abeto.webp"},
    {"id": "resina-de-pino", "nombre": "Resina de pino", "categoria": "Ámbar y resinas", "aliases": ["pine resin"], "imagen": "notas/stickers/resina-de-pino.webp"},
    {"id": "palo-santo", "nombre": "Palo santo", "categoria": "Ámbar y resinas", "aliases": ["holy wood"], "imagen": "notas/stickers/palo-santo.webp"},
    {"id": "almizcle", "nombre": "Almizcle", "categoria": "Almizcles y texturas", "aliases": ["musk"], "imagen": "notas/stickers/almizcle.webp"},
    {"id": "almizcle-blanco", "nombre": "Almizcle blanco", "categoria": "Almizcles y texturas", "aliases": ["white musk"], "imagen": "notas/stickers/almizcle-blanco.webp"},
    {"id": "ambar-gris", "nombre": "Ámbar gris", "categoria": "Almizcles y texturas", "aliases": ["ambergris"], "imagen": "notas/stickers/ambar-gris.webp"},
    {"id": "ambroxan", "nombre": "Ambroxan", "categoria": "Almizcles y texturas", "aliases": ["ambrox", "ambroxán"], "imagen": "notas/stickers/ambroxan.webp"},
    {"id": "cuero", "nombre": "Cuero", "categoria": "Almizcles y texturas", "aliases": ["leather"], "imagen": "notas/stickers/cuero.webp"},
    {"id": "ante", "nombre": "Ante", "categoria": "Almizcles y texturas", "aliases": ["suede", "gamuza"], "imagen": "notas/stickers/ante.webp"},
    {"id": "tabaco", "nombre": "Tabaco", "categoria": "Almizcles y texturas", "aliases": ["tobacco"], "imagen": "notas/stickers/tabaco.webp"},
    {"id": "algodon", "nombre": "Algodón", "categoria": "Almizcles y texturas", "aliases": ["cotton"], "imagen": "notas/stickers/algodon.webp"},
    {"id": "notas-de-talco", "nombre": "Notas de talco", "categoria": "Almizcles y texturas", "aliases": ["powdery", "talco", "empolvado"], "imagen": "notas/stickers/notas-de-talco.webp"},
    {"id": "notas-limpias", "nombre": "Notas limpias", "categoria": "Almizcles y texturas", "aliases": ["clean", "acorde jabonoso"], "imagen": "notas/stickers/notas-limpias.webp"},
    {"id": "notas-marinas", "nombre": "Notas marinas", "categoria": "Acuáticas y frescas", "aliases": ["marine notes", "acorde marino", "mar", "océano"], "imagen": "notas/stickers/notas-marinas.webp"},
    {"id": "sal-marina", "nombre": "Sal marina", "categoria": "Acuáticas y frescas", "aliases": ["sea salt"], "imagen": "notas/stickers/sal-marina.webp"},
    {"id": "notas-acuaticas", "nombre": "Notas acuáticas", "categoria": "Acuáticas y frescas", "aliases": ["water", "agua"], "imagen": "notas/stickers/notas-acuaticas.webp"},
    {"id": "notas-ozonicas", "nombre": "Notas ozónicas", "categoria": "Acuáticas y frescas", "aliases": ["ozone", "ozono"], "imagen": "notas/stickers/notas-ozonicas.webp"},
    {"id": "pepino", "nombre": "Pepino", "categoria": "Acuáticas y frescas", "aliases": ["cucumber"], "imagen": "notas/stickers/pepino.webp"},
    {"id": "te-verde", "nombre": "Té verde", "categoria": "Tés y bebidas", "aliases": ["green tea"], "imagen": "notas/stickers/te-verde.webp"},
    {"id": "te-negro", "nombre": "Té negro", "categoria": "Tés y bebidas", "aliases": ["black tea"], "imagen": "notas/stickers/te-negro.webp"},
    {"id": "manzanilla", "nombre": "Manzanilla", "categoria": "Verdes y aromáticas", "aliases": ["chamomile"], "imagen": "notas/stickers/manzanilla.webp"},
    {"id": "eucalipto", "nombre": "Eucalipto", "categoria": "Verdes y aromáticas", "aliases": ["eucalyptus"], "imagen": "notas/stickers/eucalipto.webp"},
    {"id": "petitgrain", "nombre": "Petitgrain", "categoria": "Cítricas", "aliases": ["petit grain"], "imagen": "notas/stickers/petitgrain.webp"},
    {"id": "ron", "nombre": "Ron", "categoria": "Tés y bebidas", "aliases": ["rum"], "imagen": "notas/stickers/ron.webp"},
    {"id": "conac", "nombre": "Coñac", "categoria": "Tés y bebidas", "aliases": ["cognac", "brandy"], "imagen": "notas/stickers/conac.webp"},
    {"id": "leche", "nombre": "Leche", "categoria": "Dulces y gourmand", "aliases": ["milk"], "imagen": "notas/stickers/leche.webp"},
    {"id": "crema-batida", "nombre": "Crema batida", "categoria": "Dulces y gourmand", "aliases": ["whipped cream", "nata"], "imagen": "notas/stickers/crema-batida.webp"},
    {"id": "avellana", "nombre": "Avellana", "categoria": "Dulces y gourmand", "aliases": ["hazelnut"], "imagen": "notas/stickers/avellana.webp"}
  ];
  const clave = v => String(v ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g,"")
    .toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
  const indice = new Map();
  for (const n of biblioteca) for (const a of n.aliases) indice.set(clave(a),n);
  for (const n of biblioteca) for (const a of [n.id,n.nombre]) indice.set(clave(a),n);
  for (const [a,id] of Object.entries({"madera de oud":"oud","madera de sandalo":"sandalo","acorde marino":"notas-marinas"}))
    indice.set(a,indice.get(clave(id)));

  // Una lista vacía explícita borra esa etapa. Si falta, se respeta el texto anterior.
  function preparar(p) {
    const grupos = ["salida","corazon","fondo"].map((k,i) => {
      const ids = p.notas?.[k];
      const anterior = Array.isArray(p.notas) ? p.notas[i] : p["notas_"+k];
      const valores = Array.isArray(ids) ? ids : Array.isArray(anterior) ? anterior :
        String(anterior ?? "").split(/\s*(?:[,;\/\n]|\by\b)\s*/i);
      const unicas = new Map();
      for (const v of valores) {
        const texto = typeof v === "string" ? v.trim() : "";
        if (!texto || clave(texto)==="por definir") continue;
        const nota = indice.get(clave(texto));
        const id = nota?.id || texto;
        if (!unicas.has(id)) unicas.set(id, {id, nombre:Array.isArray(ids) && nota ? nota.nombre : texto,
          imagen:nota?.imagen || "", aliases:nota?.aliases || []});
      }
      return [...unicas.values()];
    });
    const principales = grupos.map((lista,i) => {
      const preferida = Array.isArray(p.notas) && indice.get(clave(p.destacadas?.[i]));
      const nota = lista.find(n=>n.id===preferida?.id);
      return nota ? {...nota,nombre:p.destacadas[i]} : lista[0];
    });
    return {grupos,principales,notas:grupos.map(g=>g.map(n=>n.nombre).join(", ")),
      destacadas:principales.map(n=>n?.nombre || ""),
      sinonimos:grupos.flat().flatMap(n=>[n.id,...n.aliases]).join(" ")};
  }
  return { biblioteca, preparar };
})();
