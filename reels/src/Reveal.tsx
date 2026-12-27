import { Easing, interpolate, useCurrentFrame } from "remotion";

/** Línea de texto que sube desde detrás de una máscara. */
export const Reveal: React.FC<{
  readonly from?: number;
  /** Cuadro en el que la línea empieza a salir. */
  readonly out?: number;
  readonly children: React.ReactNode;
}> = ({ from = 0, out, children }) => {
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [from, from + 14], [112, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const leave =
    out === undefined
      ? 0
      : interpolate(frame, [out, out + 7], [0, -112], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.6, 0, 0.9, 0.4),
        });
  return (
    <div
      style={{
        overflow: "hidden",
        paddingTop: "0.12em",
        marginTop: "-0.12em",
        paddingBottom: "0.22em",
        marginBottom: "-0.22em",
      }}
    >
      <div style={{ translate: `0 ${enter + leave}%` }}>{children}</div>
    </div>
  );
};
