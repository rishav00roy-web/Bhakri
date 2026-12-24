export type Category = "bhakri" | "chutney" | "snack";

export type Product = {
  id: string;
  name: string;
  category: Category;
  /** File name in public/images. `cut-` in front gives the cut-out without a background. */
  image: string;
  type: string;
  description: string;
  serving: string;
};

export const phone = { href: "tel:+918999326151", label: "+91 89993 26151" };

export const whatsapp = (text?: string) =>
  `https://wa.me/918999326151${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export const messages = {
  wholesale: "Hello Prasad, I'd like to enquire about wholesale or private label orders.",
  feedback: "Hello Prasad, I'd like to share feedback on my order.",
};

export const categories: { id: Category; name: string; short: string }[] = [
  { id: "bhakri", name: "Kadak bhakri", short: "Kadak bhakri" },
  { id: "chutney", name: "Dry chutneys", short: "Chutneys" },
  { id: "snack", name: "Faral and ladoo", short: "Faral and ladoo" },
];

export const products: Product[] = [
  {
    id: "bajri",
    name: "Bajrichi Kadak Bhakri",
    category: "bhakri",
    image: "bajri-bhakri",
    type: "Pearl millet",
    description:
      "A Solapur staple with a toasted finish, made for pairing with a meal or dry chutney.",
    serving: "Serve with a dry chutney, dal or your favourite vegetable curry.",
  },
  {
    id: "jowar",
    name: "Jwarichi Kadak Bhakri",
    category: "bhakri",
    image: "jowar-bhakri",
    type: "Sorghum",
    description: "A familiar jowar bhakri, prepared in a crisp, traditional style.",
    serving: "Pair with Shengdana Chutney or serve as part of an everyday meal.",
  },
  {
    id: "shengdana",
    name: "Shengdana Chutney",
    category: "chutney",
    image: "shengdana-chutney",
    type: "Dry chutney",
    description:
      "A bold, savoury dry chutney that brings a familiar Solapur touch to the table.",
    serving: "Enjoy alongside kadak bhakri, roti or a home-style meal.",
  },
  {
    id: "jawas",
    name: "Jawas Chutney",
    category: "chutney",
    image: "jawas-chutney",
    type: "Dry chutney",
    description: "A toasted, deeply savoury chutney for everyday meals and traditional pairings.",
    serving: "Serve in a small portion with bhakri or dal and rice.",
  },
  {
    id: "karol",
    name: "Karol Chutney",
    category: "chutney",
    image: "karol-chutney",
    type: "Dry chutney",
    description: "A traditional seed chutney with a rich, roasted character.",
    serving: "Pair with kadak bhakri or add to a meal as a dry condiment.",
  },
  {
    id: "ladoo",
    name: "Shengdana Ladoo",
    category: "snack",
    image: "shengdana-ladoo",
    type: "Traditional sweet",
    description: "A handmade peanut ladoo for a small sweet moment or festive sharing.",
    serving: "Enjoy with tea or serve after a meal.",
  },
  {
    id: "chakli",
    name: "Chakli",
    category: "snack",
    image: "chakli",
    type: "Savoury faral",
    description: "A crisp, ridged spiral that belongs on a faral plate and a tea-time table.",
    serving: "Serve on its own or add to a festive faral platter.",
  },
  {
    id: "khakhra",
    name: "Khakhra",
    category: "snack",
    image: "khakhra",
    type: "Crisp snack",
    description: "A thin, crisp round for a light snack or an easy accompaniment.",
    serving: "Enjoy on its own or alongside a dry chutney.",
  },
  {
    id: "bhakarwadi",
    name: "Bhakarwadi",
    category: "snack",
    image: "bhakarwadi",
    type: "Savoury faral",
    description: "A crisp, rolled savoury bite with its distinctive layered centre.",
    serving: "Serve with tea or as part of a sharing platter.",
  },
];

/** Delivery towns with their real coordinates; `side` is where the map label sits. */
export const towns: { name: string; lat: number; lon: number; side: "l" | "r" | "t" | "b" }[] = [
  { name: "Tembhurni", lat: 18.02, lon: 75.19, side: "b" },
  { name: "Indapur", lat: 18.11, lon: 75.03, side: "l" },
  { name: "Pune", lat: 18.52, lon: 73.86, side: "b" },
  { name: "Lonavala", lat: 18.75, lon: 73.41, side: "l" },
  { name: "Mumbai", lat: 19.08, lon: 72.88, side: "t" },
  { name: "Tuljapur", lat: 18.01, lon: 76.07, side: "r" },
  { name: "Dharashiv", lat: 18.19, lon: 76.04, side: "r" },
  { name: "Barshi", lat: 18.23, lon: 75.69, side: "t" },
  { name: "Omerga", lat: 17.84, lon: 76.62, side: "b" },
];
export const solapur = { lat: 17.66, lon: 75.91 };
