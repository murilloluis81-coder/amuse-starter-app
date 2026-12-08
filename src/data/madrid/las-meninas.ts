import type { Localized, SourceDocument } from "@/domain/types";

export const LAS_MENINAS_ID = "mad-2058:las-meninas";

export const lasMeninasSource: SourceDocument = {
  id: "art-scan-las-meninas-prado",
  title: {
    en: "Las Meninas · Prado catalogue essay",
    es: "Las meninas · texto del catálogo del Prado",
  },
  institution: { en: "Museo Nacional del Prado", es: "Museo Nacional del Prado" },
  kind: "official",
  url: "https://www.indiaculture.gov.in/sites/default/files/pdf/G20_Digital_Museum_Culture_Corridor_Catalogue_16012024.pdf#page=172",
  checkedAt: "2026-12-08",
  demo: false,
};

export const valenciennesSource: SourceDocument = {
  id: "rijksmuseum-valenciennes-1656",
  title: {
    en: "Siege and relief of Valenciennes, 1656",
    es: "Asedio y socorro de Valenciennes, 1656",
  },
  institution: { en: "Rijksmuseum", es: "Rijksmuseum" },
  kind: "official",
  url: "https://www.rijksmuseum.nl/en/collection/object/Beleg-en-ontzet-van-Valenciennes-1656--ffa98125b6d24025b123f480fb146279",
  checkedAt: "2026-12-08",
  demo: false,
};

interface Detail {
  title: Localized;
  text: Localized;
  /** CSS position that centres this detail in a zoomed copy of the painting. */
  position: string;
}

export const lasMeninas = {
  period: { en: "Spanish Baroque", es: "Barroco español" },
  hook: {
    en: "What if you were part of the painting?",
    es: "¿Y si tú también formaras parte del cuadro?",
  },
  story: {
    en: "At first glance, you might see a portrait of a young princess surrounded by her attendants. But take a closer look. Velázquez is looking directly at you, and a mysterious reflection appears in the mirror behind him.",
    es: "A primera vista, parece el retrato de una joven princesa rodeada de sus damas. Pero mira con atención. Velázquez dirige su mirada hacia ti y, detrás de él, aparece un reflejo misterioso en el espejo.",
  },
  closing: {
    en: "Could you be standing where the king and queen once stood?",
    es: "¿Podrías estar en el lugar que ocupaban el rey y la reina?",
  },
  details: [
    {
      title: { en: "The mirror", es: "El espejo" },
      text: {
        en: "Find the two pale faces on the back wall. They are Philip IV and Mariana of Austria. The reflection makes you wonder where the monarchs are standing and whose place you occupy as you look.",
        es: "Busca los dos rostros pálidos en la pared del fondo. Son Felipe IV y Mariana de Austria. El reflejo hace que te preguntes dónde están los reyes y qué lugar ocupas tú al mirar.",
      },
      position: "38% 59%",
    },
    {
      title: { en: "The painter", es: "El pintor" },
      text: {
        en: "On the left, Velázquez holds a brush and palette beside a tall canvas. We only see its back. Follow his gaze and imagine what he can see from where he stands.",
        es: "A la izquierda, Velázquez sostiene un pincel y una paleta junto a un gran lienzo. Solo vemos el reverso. Sigue su mirada e imagina qué puede ver desde donde está.",
      },
      position: "12% 60%",
    },
    {
      title: { en: "The princess", es: "La infanta" },
      text: {
        en: "Infanta Margarita is the girl in the light dress. María Agustina Sarmiento offers her a small cup while Isabel de Velasco stands to her other side. Notice how the light leads you back to her.",
        es: "La infanta Margarita es la niña del vestido claro. María Agustina Sarmiento le ofrece un pequeño búcaro e Isabel de Velasco está al otro lado. Observa cómo la luz te devuelve la mirada hacia ella.",
      },
      position: "48% 80%",
    },
  ] satisfies Detail[],
  questions: [
    {
      label: { en: "Why is the mirror so important?", es: "¿Por qué es tan importante el espejo?" },
      answer: {
        en: "It brings Philip IV and Mariana of Austria into the scene as a reflection. Their faces make us consider what lies just beyond the painted room and whether we are looking from the royal couple’s position. The painting leaves room for more than one reading.",
        es: "Introduce a Felipe IV y Mariana de Austria en la escena mediante un reflejo. Sus rostros nos llevan a pensar qué queda fuera del cuadro y si miramos desde el lugar de los reyes. La pintura admite más de una lectura.",
      },
    },
    {
      label: {
        en: "Who are all the people in the painting?",
        es: "¿Quiénes son las personas del cuadro?",
      },
      answer: {
        en: "Around Infanta Margarita are her attendants, María Agustina Sarmiento and Isabel de Velasco. At right are Mari Bárbola and Nicolasito Pertusato, beside the dog. Behind them are Marcela de Ulloa and a court attendant. José Nieto stands in the doorway, Velázquez is at the canvas, and Philip IV and Mariana of Austria appear in the mirror.",
        es: "Rodean a la infanta Margarita sus meninas, María Agustina Sarmiento e Isabel de Velasco. A la derecha están Mari Bárbola y Nicolasito Pertusato junto al perro. Detrás se ven Marcela de Ulloa y un guardadamas. José Nieto está en la puerta, Velázquez junto al lienzo y Felipe IV y Mariana de Austria aparecen en el espejo.",
      },
    },
    {
      label: { en: "Why is this painting so famous?", es: "¿Por qué es tan famoso este cuadro?" },
      answer: {
        en: "Velázquez makes a court scene feel as though it is unfolding in front of you. The painter’s outward gaze, the hidden canvas and the reflected monarchs make your own viewpoint part of the subject. That play between a painted scene and the person looking at it is a major reason the painting has attracted so much attention.",
        es: "Velázquez hace que una escena de corte parezca suceder ante ti. Su mirada, el lienzo oculto y el reflejo de los reyes convierten tu punto de vista en parte del tema. Ese juego entre lo pintado y quien lo mira explica buena parte de su fama.",
      },
    },
  ],
};
