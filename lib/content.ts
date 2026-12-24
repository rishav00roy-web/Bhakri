export type Grain = {
  /** Also the picture's file name in public/images. */
  id: string;
  /** Short name on the picker. */
  short: string;
  name: string;
  marathi: string;
  flour: string;
  text: string;
};

export const grains: Grain[] = [
  {
    id: "jowar",
    short: "Jowar",
    name: "Jwarichi bhakri",
    marathi: "ज्वारीची भाकरी",
    flour: "Sorghum",
    text: "The everyday bhakri, and the most common one. Mild, pale and freckled from the tawa.",
  },
  {
    id: "bajri",
    short: "Bajri",
    name: "Bajrichi bhakri",
    marathi: "बाजरीची भाकरी",
    flour: "Pearl millet",
    text: "Grey-green and coarse. Mostly a winter bread, made most of all around Sankranti.",
  },
  {
    id: "nachni",
    short: "Nachni",
    name: "Nachnichi bhakri",
    marathi: "नाचणीची भाकरी",
    flour: "Finger millet",
    text: "The dark one. The grain is red, and the bread comes off the fire a deep brown.",
  },
  {
    id: "tandul",
    short: "Rice",
    name: "Tandlachi bhakri",
    marathi: "तांदळाची भाकरी",
    flour: "Rice",
    text: "The white bhakri of the coast, common through the Konkan and down into Goa.",
  },
  {
    id: "maka",
    short: "Maize",
    name: "Makyachi bhakri",
    marathi: "मक्याची भाकरी",
    flour: "Maize",
    text: "Yellow all the way through, and another bread that belongs to the cold months.",
  },
];

export const steps = [
  ["Scald", "Pour hot water into the flour and knead while it is still warm."],
  ["Pat", "Press a ball flat with your palm, turning it a little each time."],
  ["Wet", "Lay it on a hot tawa and wipe water across the top with your fingers."],
  ["Burn", "Flip it, then hold it over the open flame until it puffs and chars."],
];
