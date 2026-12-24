import type { Metadata, Viewport } from "next";
import "@fontsource-variable/anek-devanagari/wdth.css";
import "@fontsource/belleza/latin-400.css";
import "@fontsource/mukta/400.css";
import "@fontsource/mukta/600.css";
import "@astryxdesign/core/astryx.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Gharchi Bhakar | Bhakri from home",
  description: "Jowar, bajri and nachni bhakri, the flatbread of the Deccan. Three grains, four steps, and one you can pat out yourself.",
};
export const viewport: Viewport = { themeColor: "#f7edf2" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>{children}</body>
    </html>
  );
}
