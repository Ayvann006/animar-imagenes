import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";

// Entrada de escena con la misma inclinación que la diagonal de la V
// (448 de ancho cada 1300 de alto).
const SLANT = (1920 * 448) / 1300;

export const DiagonalWipe: React.FC<{
  readonly children: React.ReactNode;
}> = ({ children }) => {
  const frame = useCurrentFrame();
  const x = interpolate(frame, [0, 16], [-SLANT, 1080], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.7, 0, 0.2, 1),
  });
  return (
    <AbsoluteFill
      style={{
        clipPath:
          frame >= 16
            ? undefined
            : `polygon(0px 0px, ${x + SLANT}px 0px, ${x}px 1920px, 0px 1920px)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
