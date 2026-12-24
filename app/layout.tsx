import type { Metadata, Viewport } from "next";
import "@fontsource-variable/anek-devanagari/wdth.css";
import "@fontsource/belleza/latin-400.css";
import "@fontsource/mukta/400.css";
import "@fontsource/mukta/600.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Gharchi Bhakar | Handmade kadak bhakri from Solapur",
  description:
    "Shop Bajrichi Kadak Bhakri, Shengdana Chutney, Jawas Chutney, Karol Chutney and handmade faral from Gharchi Bhakar, made by Shri Sadguru Gruh Udyog Samuh in Solapur.",
  openGraph: {
    type: "website",
    title: "Gharchi Bhakar | Solapur",
    description:
      "Shop handmade Solapur bhakri, dry chutneys and faral. Retail, wholesale and private label enquiries welcome.",
  },
};
export const viewport: Viewport = { themeColor: "#fdf3eb" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>{children}</body>
    </html>
  );
}
