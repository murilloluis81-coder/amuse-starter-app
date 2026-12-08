/**
 * Phase 0 fixtures (docs/DEMO_CONTENT.md).
 * Every record here is FICTIONAL layout content. None of it belongs to Thyssen, Prado,
 * Reina Sofía or any real institution, and no record carries a real source URL.
 */
import type {
  Artwork,
  Collection,
  Museum,
  Room,
  RoomEdge,
  SourceDocument,
  TimingRules,
} from "@/domain/types";
import type { SamplePlans } from "@/domain/route";

export const DEMO_COLLECTION_ID = "demo-madrid-01";
export const DEMO_START_ROOM = "E";

export const museums: Museum[] = [
  {
    id: "demo-museum-01",
    name: { en: "amuse Demo Collection", es: "Colección demo de amuse" },
    city: "Madrid",
    coverageLevel: "route-ready",
    officialUrl: null,
    defaultStartRoomId: DEMO_START_ROOM,
    demo: true,
  },
  {
    id: "demo-gallery-02",
    name: { en: "Sample Gallery", es: "Galería de muestra" },
    city: "Madrid",
    coverageLevel: "discovery",
    officialUrl: null,
    defaultStartRoomId: null,
    demo: true,
  },
];

export const collections: Collection[] = [
  {
    id: DEMO_COLLECTION_ID,
    museumId: "demo-museum-01",
    title: { en: "amuse Demo Collection", es: "Colección demo de amuse" },
    subtitle: { en: "Madrid-inspired preview", es: "Vista previa inspirada en Madrid" },
    description: {
      en: "Twelve fictional works across four connected rooms, made to show how a personal route feels. Real museum content will replace them after a source audit.",
      es: "Doce obras ficticias en cuatro salas conectadas, creadas para mostrar cómo se siente una ruta personal. El contenido real de un museo las sustituirá tras revisar las fuentes.",
    },
    type: "demo",
    coverageLevel: "route-ready",
    themes: [
      "light",
      "colour",
      "architecture",
      "people",
      "landscape",
      "abstraction",
      "geometry",
      "everyday-life",
      "interiors",
      "composition",
    ],
    sourceIds: ["demo-collection-note"],
    demo: true,
    dataStatus: "demo",
  },
  {
    id: "demo-discovery-02",
    museumId: "demo-gallery-02",
    title: { en: "Sample Gallery", es: "Galería de muestra" },
    subtitle: { en: "Discovery only", es: "Solo descubrimiento" },
    description: {
      en: "An example of a venue we can describe but cannot route yet: no checked rooms or artwork locations.",
      es: "Ejemplo de un espacio que podemos describir pero aún no recorrer: sin salas ni ubicaciones comprobadas.",
    },
    type: "demo",
    coverageLevel: "discovery",
    themes: ["colour", "abstraction"],
    sourceIds: [],
    demo: true,
    dataStatus: "demo",
  },
];

export const rooms: Room[] = [
  {
    id: "E",
    label: { en: "Entrance", es: "Entrada" },
    floorLabel: "0",
    position: { x: 8, y: 50 },
    demo: true,
  },
  {
    id: "A",
    label: { en: "Room A", es: "Sala A" },
    floorLabel: "0",
    position: { x: 30, y: 50 },
    demo: true,
  },
  {
    id: "B",
    label: { en: "Room B", es: "Sala B" },
    floorLabel: "0",
    position: { x: 52, y: 50 },
    demo: true,
  },
  {
    id: "C",
    label: { en: "Room C", es: "Sala C" },
    floorLabel: "0",
    position: { x: 74, y: 50 },
    demo: true,
  },
  {
    id: "D",
    label: { en: "Room D", es: "Sala D" },
    floorLabel: "0",
    position: { x: 94, y: 50 },
    demo: true,
  },
];

export const edges: RoomEdge[] = [
  { from: "E", to: "A", minutes: 1, bidirectional: true, provenance: "synthetic" },
  { from: "A", to: "B", minutes: 1, bidirectional: true, provenance: "synthetic" },
  { from: "B", to: "C", minutes: 1, bidirectional: true, provenance: "synthetic" },
  { from: "C", to: "D", minutes: 1, bidirectional: true, provenance: "synthetic" },
];

/** Sample assumptions, not measured visitor averages. */
export const timingRules: TimingRules = {
  // Balanced estimates are scaled per pace: 7 min → quick 4, contemplative 10 for the fixtures.
  paceFactor: { quick: 4 / 7, balanced: 1, contemplative: 10 / 7 },
  bufferMinutes: 6,
  maxStopsByPace: { quick: 8, balanced: 6, contemplative: 4 },
  provenance: "synthetic",
};

export const samplePlans: SamplePlans = {
  "balanced-60": ["d01", "d02", "d04", "d06", "d08", "d10"],
  "quick-30": ["d02", "d05", "d07", "d10"],
  "contemplative-60": ["d01", "d04", "d08", "d10"],
};

type ArtworkSeed = Pick<Artwork, "id" | "roomId" | "themes" | "aspect"> & {
  title: Artwork["title"];
  creator: string;
  summary: Artwork["summary"];
  notice: Artwork["notice"];
  deeper: Artwork["deeper"];
};

const seeds: ArtworkSeed[] = [
  {
    id: "d01",
    title: { en: "Light at the Window", es: "Luz en la ventana" },
    creator: "Demo Artist A",
    roomId: "A",
    themes: ["light", "interiors"],
    aspect: 0.8,
    summary: {
      en: "Warm ochre blocks stack towards a pale opening near the top of the panel. The lighter shapes seem to press forward while the darker ones settle back, so the picture reads like a room filling with late light. Nothing here is literal: the window is suggested only by a brighter rectangle and the soft edges around it.",
      es: "Bloques ocres y cálidos se apilan hacia una abertura pálida cerca de la parte superior. Las formas claras parecen avanzar y las oscuras retroceden, de modo que la imagen se lee como una habitación que se llena de luz de tarde. Nada es literal: la ventana solo se sugiere con un rectángulo más claro y sus bordes suaves.",
    },
    notice: {
      en: "Find the brightest rectangle first, then follow how the colour cools as it moves down.",
      es: "Busca primero el rectángulo más luminoso y sigue cómo el color se enfría al bajar.",
    },
    deeper: {
      en: "Try covering the pale opening with your hand. The other blocks lose their direction, which shows how one small light area can organise a whole composition.",
      es: "Prueba a tapar la abertura pálida con la mano. Los demás bloques pierden dirección, lo que muestra cómo una pequeña zona de luz puede organizar toda la composición.",
    },
  },
  {
    id: "d02",
    title: { en: "Blue Courtyard", es: "Patio azul" },
    creator: "Demo Artist B",
    roomId: "A",
    themes: ["architecture", "colour"],
    aspect: 1.25,
    summary: {
      en: "A row of cobalt arches frames a lighter central space. The repeated curves set a slow rhythm across the width, and the narrow gaps between them act like pauses. Because the arches are almost identical, small changes in tone become the main event: one arch is slightly deeper blue, pulling the eye off-centre.",
      es: "Una fila de arcos cobalto enmarca un espacio central más claro. Las curvas repetidas marcan un ritmo lento a lo ancho y los huecos estrechos funcionan como pausas. Como los arcos son casi idénticos, los pequeños cambios de tono se vuelven protagonistas: un arco es algo más oscuro y desplaza la mirada.",
    },
    notice: {
      en: "Count the arches, then look for the one whose blue is slightly different.",
      es: "Cuenta los arcos y busca el que tiene un azul ligeramente distinto.",
    },
    deeper: {
      en: "Repetition invites comparison. Step back two paces and notice whether the arches start to feel like a wall or like an open passage.",
      es: "La repetición invita a comparar. Da dos pasos atrás y observa si los arcos empiezan a parecer un muro o un pasaje abierto.",
    },
  },
  {
    id: "d03",
    title: { en: "A Quiet Conversation", es: "Una conversación tranquila" },
    creator: "Demo Artist C",
    roomId: "A",
    themes: ["people", "everyday-life"],
    aspect: 0.8,
    summary: {
      en: "Two muted, rounded shapes lean towards each other across a narrow gap. They read as figures without any faces or detail, which leaves space for you to imagine the exchange. The background stays flat and calm, so the small distance between the shapes carries most of the feeling.",
      es: "Dos formas redondeadas y apagadas se inclinan una hacia la otra sobre un hueco estrecho. Se leen como figuras sin rostro ni detalle, lo que deja espacio para imaginar la conversación. El fondo es plano y sereno, así que la pequeña distancia entre las formas transmite casi toda la emoción.",
    },
    notice: {
      en: "Look at the gap between the two shapes. Does it feel friendly or tense?",
      es: "Mira el hueco entre las dos formas. ¿Te parece cercano o tenso?",
    },
    deeper: {
      en: "Simplified figures let a viewer project their own story. Compare how you read this pair with the group in Three Figures later on the route.",
      es: "Las figuras simplificadas permiten proyectar una historia propia. Compara cómo lees esta pareja con el grupo de Tres figuras más adelante.",
    },
  },
  {
    id: "d04",
    title: { en: "Lines of the City", es: "Líneas de la ciudad" },
    creator: "Demo Artist D",
    roomId: "B",
    themes: ["architecture", "geometry"],
    aspect: 1,
    summary: {
      en: "A charcoal grid fills the square, but the lines are not evenly spaced. Some cells are tight and busy, others open and pale, like dense and quiet streets on a map. A single thicker line crosses from corner to corner and breaks the order, giving the grid a direction to travel.",
      es: "Una retícula de carbón llena el cuadrado, pero las líneas no están espaciadas por igual. Algunas celdas son estrechas y densas; otras, abiertas y pálidas, como calles concurridas y tranquilas en un plano. Una línea más gruesa cruza de esquina a esquina y rompe el orden, dando a la retícula una dirección.",
    },
    notice: {
      en: "Trace the thick diagonal with your eyes and see which cells it cuts through.",
      es: "Sigue con la mirada la diagonal gruesa y fíjate en qué celdas atraviesa.",
    },
    deeper: {
      en: "Grids suggest order; the interruption is what makes them feel lived in. Notice where your eye rests when it leaves the diagonal.",
      es: "La retícula sugiere orden; la interrupción hace que parezca habitada. Observa dónde descansa la mirada al dejar la diagonal.",
    },
  },
  {
    id: "d05",
    title: { en: "Study in Red", es: "Estudio en rojo" },
    creator: "Demo Artist E",
    roomId: "B",
    themes: ["colour", "abstraction"],
    aspect: 0.75,
    summary: {
      en: "Coral rectangles of slightly different sizes overlap on a pale ground. Where they meet, the colour deepens, so the overlaps look like a third shade rather than a layer. With no subject to identify, the work asks you to compare warmth, size and edge, and to notice how quickly the reds start to vibrate against each other.",
      es: "Rectángulos coral de tamaños algo distintos se superponen sobre un fondo pálido. Donde se tocan, el color se intensifica, y los solapes parecen un tercer tono más que una capa. Sin un tema que identificar, la obra te invita a comparar calidez, tamaño y borde, y a notar cómo los rojos empiezan a vibrar entre sí.",
    },
    notice: {
      en: "Stare at the centre for ten seconds, then look at the pale border.",
      es: "Mira el centro durante diez segundos y después observa el borde pálido.",
    },
    deeper: {
      en: "Abstraction shifts attention from what is shown to how it feels to look. Notice whether the edges stay still or seem to move.",
      es: "La abstracción desplaza la atención de lo representado a la experiencia de mirar. Observa si los bordes se quedan quietos o parecen moverse.",
    },
  },
  {
    id: "d06",
    title: { en: "After the Rain", es: "Después de la lluvia" },
    creator: "Demo Artist F",
    roomId: "B",
    themes: ["landscape", "light"],
    aspect: 1.5,
    summary: {
      en: "Horizontal teal bands run across a wide panel, lightening towards the top. The thin bright strip near the middle reads as a horizon catching light, and the softer bands below feel damp and reflective. It is a landscape built only from stripes, so mood comes from spacing and tone rather than detail.",
      es: "Bandas horizontales de verde azulado recorren un panel ancho y se aclaran hacia arriba. La franja fina y luminosa del centro se lee como un horizonte que recibe luz, y las bandas suaves de abajo parecen húmedas y reflectantes. Es un paisaje hecho solo de franjas: el ambiente nace del espaciado y el tono.",
    },
    notice: {
      en: "Find the brightest band. Is it exactly in the middle?",
      es: "Busca la banda más luminosa. ¿Está exactamente en el centro?",
    },
    deeper: {
      en: "Placing a horizon slightly off-centre changes how much 'sky' or 'ground' we feel. Compare this with Distant Horizon in Room C.",
      es: "Situar el horizonte algo descentrado cambia cuánto 'cielo' o 'suelo' sentimos. Compáralo con Horizonte lejano en la Sala C.",
    },
  },
  {
    id: "d07",
    title: { en: "Three Figures", es: "Tres figuras" },
    creator: "Demo Artist G",
    roomId: "C",
    themes: ["people", "composition"],
    aspect: 1.25,
    summary: {
      en: "Three neutral silhouettes stand at different heights across the panel. The tallest is not in the centre, which makes the group feel unbalanced in an interesting way. Their spacing creates a loose triangle, and the empty area on the right gives the group somewhere to look towards.",
      es: "Tres siluetas neutras aparecen a distintas alturas en el panel. La más alta no está en el centro, lo que desequilibra el grupo de forma interesante. Su disposición forma un triángulo suelto, y el espacio vacío de la derecha da al grupo un lugar hacia el que mirar.",
    },
    notice: {
      en: "Connect the three heads with an imaginary line. What shape do you get?",
      es: "Une las tres cabezas con una línea imaginaria. ¿Qué forma obtienes?",
    },
    deeper: {
      en: "Empty space is part of a composition. Cover the right side and notice how the group suddenly feels crowded.",
      es: "El espacio vacío forma parte de la composición. Tapa el lado derecho y verás cómo el grupo parece de pronto apretado.",
    },
  },
  {
    id: "d08",
    title: { en: "Distant Horizon", es: "Horizonte lejano" },
    creator: "Demo Artist H",
    roomId: "C",
    themes: ["landscape", "abstraction"],
    aspect: 1.6,
    summary: {
      en: "A low gold line divides a very wide panel into a large pale field and a narrow darker base. Most of the surface is almost empty, so the thin horizon carries the whole image. Standing close, the gold looks uneven and hand-made; from further away it settles into a calm, distant line.",
      es: "Una línea dorada y baja divide un panel muy ancho en un gran campo pálido y una base estrecha más oscura. Casi toda la superficie está vacía, de modo que el fino horizonte sostiene la imagen. De cerca, el dorado parece irregular y hecho a mano; de lejos, se asienta en una línea serena y distante.",
    },
    notice: {
      en: "View it from close up, then from a few steps back. How does the gold line change?",
      es: "Mírala de cerca y luego a unos pasos. ¿Cómo cambia la línea dorada?",
    },
    deeper: {
      en: "Viewing distance is a choice. Large empty fields often reward slowing down: give it a full minute before moving on.",
      es: "La distancia de observación es una elección. Los grandes campos vacíos suelen premiar la calma: dale un minuto entero antes de seguir.",
    },
  },
  {
    id: "d09",
    title: { en: "Objects on a Table", es: "Objetos sobre una mesa" },
    creator: "Demo Artist I",
    roomId: "C",
    themes: ["everyday-life", "geometry"],
    aspect: 1,
    summary: {
      en: "Warm circles, squares and a single triangle sit on a flat horizontal band that reads as a tabletop. The shapes are simple, but their arrangement suggests familiar things: a cup, a book, a folded cloth. The work plays with how little information we need to recognise an everyday scene.",
      es: "Círculos, cuadrados y un único triángulo de tonos cálidos descansan sobre una banda horizontal que se lee como una mesa. Las formas son simples, pero su disposición sugiere objetos conocidos: una taza, un libro, un paño doblado. La obra juega con lo poco que necesitamos para reconocer una escena cotidiana.",
    },
    notice: {
      en: "Name each shape as an object. Would someone next to you choose the same names?",
      es: "Ponle nombre de objeto a cada forma. ¿Elegiría la misma persona a tu lado?",
    },
    deeper: {
      en: "Recognition is partly memory. Notice which shape you were most certain about, and why.",
      es: "Reconocer es en parte recordar. Fíjate en qué forma te pareció más clara y por qué.",
    },
  },
  {
    id: "d10",
    title: { en: "Night Rhythm", es: "Ritmo nocturno" },
    creator: "Demo Artist J",
    roomId: "D",
    themes: ["abstraction", "colour"],
    aspect: 0.8,
    summary: {
      en: "Short magenta marks repeat across a dark ground at uneven intervals, like a beat that speeds up and slows down. Some marks are thick and bright, others thin and faint, which creates a sense of near and far. The surface feels animated even though nothing moves.",
      es: "Trazos cortos de magenta se repiten sobre un fondo oscuro a intervalos irregulares, como un ritmo que acelera y se frena. Algunos trazos son gruesos y brillantes; otros, finos y tenues, y eso crea sensación de cerca y lejos. La superficie parece animada aunque nada se mueva.",
    },
    notice: {
      en: "Follow the marks from top to bottom as if reading music. Where does the rhythm change?",
      es: "Recorre los trazos de arriba abajo como si leyeras música. ¿Dónde cambia el ritmo?",
    },
    deeper: {
      en: "Rhythm in a still image comes from repetition and variation. Notice the longest gap: it works like a rest in music.",
      es: "El ritmo en una imagen fija nace de la repetición y la variación. Fíjate en el hueco más largo: funciona como un silencio musical.",
    },
  },
  {
    id: "d11",
    title: { en: "An Open Door", es: "Una puerta abierta" },
    creator: "Demo Artist K",
    roomId: "D",
    themes: ["interiors", "architecture"],
    aspect: 0.7,
    summary: {
      en: "A near-black frame surrounds a tall pale opening, with a sliver of warm colour visible beyond it. The heavy frame makes the opening feel brighter, and the strip of colour hints at another room without showing it. It is an image about thresholds: being inside while looking towards somewhere else.",
      es: "Un marco casi negro rodea una abertura alta y pálida, con una franja de color cálido al fondo. El marco pesado hace que la abertura parezca más luminosa, y la franja sugiere otra habitación sin mostrarla. Es una imagen sobre los umbrales: estar dentro mientras se mira hacia otro lugar.",
    },
    notice: {
      en: "Look at the thin warm strip beyond the door. What do you imagine is there?",
      es: "Mira la franja cálida tras la puerta. ¿Qué imaginas que hay allí?",
    },
    deeper: {
      en: "Frames within frames guide attention inward. Compare the light here with Light at the Window at the start of the route.",
      es: "Los marcos dentro de marcos dirigen la atención hacia dentro. Compara esta luz con Luz en la ventana, al inicio de la ruta.",
    },
  },
  {
    id: "d12",
    title: { en: "Small Garden", es: "Pequeño jardín" },
    creator: "Demo Artist L",
    roomId: "D",
    themes: ["landscape", "everyday-life"],
    aspect: 1.25,
    summary: {
      en: "Green and coral planes overlap like beds of plants seen from above. The shapes are irregular and slightly crowded, giving a sense of growth and care rather than formal design. A single pale path runs between them, inviting the eye to walk through the garden slowly.",
      es: "Planos verdes y coral se superponen como parterres vistos desde arriba. Las formas son irregulares y algo apretadas, y transmiten crecimiento y cuidado más que diseño formal. Un único camino pálido pasa entre ellas e invita a recorrer el jardín despacio con la mirada.",
    },
    notice: {
      en: "Follow the pale path from one edge to the other. Where would you stop?",
      es: "Sigue el camino pálido de un borde al otro. ¿Dónde te detendrías?",
    },
    deeper: {
      en: "A view from above flattens space into pattern. Notice whether you read it as a map, a painting or a real place.",
      es: "La vista desde arriba aplana el espacio en un patrón. Observa si lo lees como un mapa, una pintura o un lugar real.",
    },
  },
];

/** Plain-language versions (demo content; observation only, no factual claims). */
const simple: Record<string, Artwork["simple"]> = {
  d01: {
    en: "Warm blocks of colour with one bright patch at the top, like light coming through a window.",
    es: "Bloques de color cálido con una zona clara arriba, como luz que entra por una ventana.",
  },
  d02: {
    en: "Four blue arches in a row. One is a little darker: see if you can spot it.",
    es: "Cuatro arcos azules en fila. Uno es algo más oscuro: intenta encontrarlo.",
  },
  d03: {
    en: "Two simple shapes lean towards each other, like two people talking.",
    es: "Dos formas sencillas se inclinan una hacia otra, como dos personas hablando.",
  },
  d04: {
    en: "A grid of lines, like a city map, with one thick line cutting across it.",
    es: "Una cuadrícula de líneas, como un plano de ciudad, con una línea gruesa que la cruza.",
  },
  d05: {
    en: "Red rectangles overlap. Where they meet, the colour gets stronger.",
    es: "Rectángulos rojos superpuestos. Donde se cruzan, el color se intensifica.",
  },
  d06: {
    en: "Stripes of blue-green with one bright line, like a horizon after rain.",
    es: "Franjas verde azulado con una línea luminosa, como un horizonte tras la lluvia.",
  },
  d07: {
    en: "Three simple figures of different heights standing together.",
    es: "Tres figuras sencillas de distintas alturas, juntas.",
  },
  d08: {
    en: "A wide, quiet picture with one thin gold line near the bottom.",
    es: "Una imagen amplia y tranquila con una fina línea dorada abajo.",
  },
  d09: {
    en: "Simple shapes on a table: they start to look like everyday objects.",
    es: "Formas simples sobre una mesa que empiezan a parecer objetos cotidianos.",
  },
  d10: {
    en: "Pink marks on a dark background, repeating like a rhythm.",
    es: "Trazos rosas sobre fondo oscuro que se repiten como un ritmo.",
  },
  d11: {
    en: "A dark doorway with light inside and a hint of another room.",
    es: "Una puerta oscura con luz dentro y la sugerencia de otra habitación.",
  },
  d12: {
    en: "Green and coral shapes like a garden seen from above, with a path through it.",
    es: "Formas verdes y coral como un jardín visto desde arriba, con un camino.",
  },
};

export const artworks: Artwork[] = seeds.map((s) => ({
  ...s,
  simple: simple[s.id] ?? s.notice,
  roomLabel: s.roomId,
  baseMinutes: 7,
  dataStatus: "demo",
  translated: true,
  collectionId: DEMO_COLLECTION_ID,
  dateLabel: null,
  medium: null,
  displayStatus: "simulated",
  sourceIds: [`demo-note-${s.id}`],
  imageKey: s.id,
  demo: true,
}));

export const sources: SourceDocument[] = [
  {
    id: "demo-collection-note",
    institution: { en: "amuse demo content", es: "Contenido demo de amuse" },
    title: { en: "Demo collection overview", es: "Resumen de la colección demo" },
    kind: "synthetic",
    url: null,
    checkedAt: null,
    demo: true,
  },
  ...seeds.map<SourceDocument>((s) => ({
    id: `demo-note-${s.id}`,
    institution: { en: "amuse demo content", es: "Contenido demo de amuse" },
    title: {
      en: `Demo curatorial note ${s.id}`,
      es: `Nota curatorial demo ${s.id}`,
    },
    kind: "synthetic",
    url: null,
    checkedAt: null,
    demo: true,
  })),
];
