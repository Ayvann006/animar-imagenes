import { Reveal } from "../Reveal";

/** Bloque de texto de cada prueba: consigna y, después, la pregunta. */
export const Consigna: React.FC<{
  readonly numero: string;
  readonly titulo: string;
  readonly consigna: React.ReactNode;
  readonly pregunta: React.ReactNode;
  /** Cuadro en el que la consigna deja lugar a la pregunta. */
  readonly cambio: number;
  readonly fondo: "claro" | "oscuro";
}> = ({ numero, titulo, consigna, pregunta, cambio, fondo }) => {
  const claro = fondo === "claro";
  return (
    <div
      style={{
        position: "absolute",
        left: 96,
        top: 1126,
        width: 888,
        color: claro ? "#0B0B0B" : "#FFFCF5",
      }}
    >
      <div
        style={{
          fontSize: 48,
          fontWeight: 500,
          lineHeight: 1.1,
          color: claro ? "#B5860A" : "#E8AD0F",
        }}
      >
        <Reveal from={4}>{numero}</Reveal>
      </div>
      <div
        style={{
          marginTop: 8,
          fontSize: 120,
          fontWeight: 500,
          lineHeight: 1.04,
          letterSpacing: "-0.03em",
        }}
      >
        <Reveal from={6}>{titulo}</Reveal>
      </div>
      <div style={{ position: "relative", marginTop: 20, fontSize: 56 }}>
        <div
          style={{
            position: "absolute",
            fontWeight: 300,
            lineHeight: 1.25,
            color: claro ? "#3A3D40" : "#C9D1D5",
          }}
        >
          <Reveal from={10} out={cambio - 7}>
            {consigna}
          </Reveal>
        </div>
        <div
          style={{ position: "absolute", fontWeight: 500, lineHeight: 1.25 }}
        >
          <Reveal from={cambio}>{pregunta}</Reveal>
        </div>
      </div>
    </div>
  );
};
