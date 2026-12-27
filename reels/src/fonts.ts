import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

export const fontsReady = Promise.all([
  // Marca IV: Inter Tight, solo tres pesos.
  ...(["300", "400", "500"] as const).map((weight) =>
    loadFont({
      family: "Inter Tight",
      url: staticFile(`InterTight-${weight}.woff2`),
      weight,
    }),
  ),
  // Solo para los logos de ejemplo del Reel 02. No son tipografías de la marca.
  loadFont({
    family: "Great Vibes",
    url: staticFile("GreatVibes-400.woff2"),
    weight: "400",
  }),
  loadFont({
    family: "Baloo 2",
    url: staticFile("Baloo2-800.woff2"),
    weight: "800",
  }),
]);
