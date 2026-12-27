import { AbsoluteFill } from "remotion";
import { LogoClaro } from "../pruebas/LogoClaro";
import { LogoRecargado } from "../pruebas/LogoRecargado";

/** Láminas que se exportan a public/3d y se usan como texturas. */
export const Lamina: React.FC<{
  readonly tipo: "recargado" | "gris" | "claro" | "claro-negro";
}> = ({ tipo }) => {
  if (tipo === "recargado" || tipo === "gris") {
    return (
      <AbsoluteFill
        style={{ filter: tipo === "gris" ? "grayscale(1)" : undefined }}
      >
        <LogoRecargado />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: tipo === "claro" ? "#B3261E" : "#FFFCF5",
      }}
    >
      <LogoClaro
        tinta={tipo === "claro" ? "#FFF6DC" : "#0B0B0B"}
        fondo={tipo === "claro" ? "#B3261E" : "#FFFCF5"}
        ancho={860}
      />
    </AbsoluteFill>
  );
};
