export type FlavorId = "classic" | "pistachio" | "chocolate";

export type Flavor = {
  id: FlavorId;
  name: string;
  shortName: string;
  description: string;
  detail: string;
  image: string;
  accent: string;
  glow: string;
};

export const flavors: Flavor[] = [
  {
    id: "classic",
    name: "الحلاوة السادة",
    shortName: "سادة",
    description: "طعم السمسم على أصوله.",
    detail: "حلاوة طحينية بنكهة السمسم الصافية وقوام ناعم يتفتّت مع كل قطعة.",
    image: "/images/flavor-classic.webp",
    accent: "#edbf77",
    glow: "#583317",
  },
  {
    id: "pistachio",
    name: "حلاوة بالفستق",
    shortName: "فستق",
    description: "حلاوة غنية بقرمشة الفستق.",
    detail: "طعم الهاشمية الأصيل مع قطع الفستق اللي تضيف قرمشة لكل لقمة.",
    image: "/images/flavor-pistachio.webp",
    accent: "#ccc480",
    glow: "#414020",
  },
  {
    id: "chocolate",
    name: "حلاوة بالشوكولاتة",
    shortName: "شوكولاتة",
    description: "السمسم يتلاقى مع الكاكاو.",
    detail: "حلاوة السمسم مع تموّجات من الشوكولاتة، لمحبي نكهة الكاكاو الغنية.",
    image: "/images/flavor-chocolate.webp",
    accent: "#e3a87f",
    glow: "#552b22",
  },
];

export function getFlavor(id: FlavorId) {
  return flavors.find((flavor) => flavor.id === id) ?? flavors[0];
}

export function texturePath(id: FlavorId, face: "top" | "side") {
  return `/images/textures/${id}-${face}.webp`;
}
