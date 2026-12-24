export type Flour = {
  /** Also the colour class (`k-…`) and the end of each picture's file name. */
  id: "jowar" | "bajri" | "nachni";
  name: string;
  marathi: string;
  grain: string;
  text: string;
};

export const flours: Flour[] = [
  {
    id: "jowar",
    name: "Jowar",
    marathi: "ज्वारीची भाकरी",
    grain: "Sorghum",
    text: "The everyday bhakri. Pale, mild and freckled from the tawa.",
  },
  {
    id: "bajri",
    name: "Bajri",
    marathi: "बाजरीची भाकरी",
    grain: "Pearl millet",
    text: "The winter one, coarse and nutty, made most of all around Sankranti.",
  },
  {
    id: "nachni",
    name: "Nachni",
    marathi: "नाचणीची भाकरी",
    grain: "Finger millet",
    text: "The dark one. A tiny red grain that bakes to a deep brown.",
  },
];

export const steps = [
  ["Knead", "Pour hot water into the flour and knead while it is still warm."],
  ["Pat", "Press a ball flat with your palm, turning it a little each time."],
  ["Wet", "Lay it on a hot tawa and wipe water across the top with your fingers."],
  ["Burn", "Flip it, then hold it over the open flame until it puffs and chars."],
];
