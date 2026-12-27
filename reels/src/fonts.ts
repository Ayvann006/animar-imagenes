import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Marca IV: Inter Tight, solo tres pesos.
export const fontsReady = Promise.all(
  (["300", "400", "500"] as const).map((weight) =>
    loadFont({
      family: "Inter Tight",
      url: staticFile(`InterTight-${weight}.woff2`),
      weight,
    }),
  ),
);
