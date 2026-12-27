import { useId } from "react";

type Props = {
  readonly ink: "#0B0B0B" | "#FFFCF5";
  /** Avance de cada trazo, de 0 a 1. Sin valores se dibuja completo. */
  readonly pilar?: number;
  readonly asta?: number;
  readonly diagonal?: number;
  readonly acento?: number;
};

// Trazados oficiales del manual de marca. No modificar.
const H = 1858;

export const Isotipo: React.FC<Props> = ({
  ink,
  pilar = 1,
  asta = 1,
  diagonal = 1,
  acento = 1,
}) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg
      viewBox="0 0 1770 1858"
      width="100%"
      height="100%"
      style={{ display: "block" }}
    >
      <defs>
        <clipPath id={`${id}i`}>
          <rect x={0} y={H * (1 - pilar)} width={372} height={H * pilar} />
        </clipPath>
        <clipPath id={`${id}v`}>
          <rect x={558} y={H * (1 - asta)} width={372} height={H * asta} />
          {diagonal > 0 ? (
            <rect
              x={928}
              y={H * (1 - diagonal)}
              width={842}
              height={H * diagonal}
            />
          ) : null}
        </clipPath>
        <clipPath id={`${id}a`}>
          <rect
            x={1301}
            y={H - 372 * acento}
            width={408}
            height={372 * acento}
          />
        </clipPath>
      </defs>
      <path clipPath={`url(#${id}i)`} fill={ink} d="M0 0H372V1858H0Z" />
      <path
        clipPath={`url(#${id}v)`}
        fill={ink}
        d="M558 0H930V1300H948L1396 0H1770L1130 1858H558Z"
      />
      <path
        clipPath={`url(#${id}a)`}
        fill="#E8AD0F"
        d="M1430 1486H1709L1584 1858H1301Z"
      />
    </svg>
  );
};
