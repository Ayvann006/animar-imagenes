type Props = {
  readonly tinta: string;
  readonly fondo: string;
};

/** Hogaza con tres cortes, sola. Lado: 200 × 110. */
export const Hogaza: React.FC<Props> = ({ tinta, fondo }) => (
  <svg
    viewBox="0 0 200 110"
    width="100%"
    height="100%"
    style={{ display: "block" }}
  >
    <path
      fill={tinta}
      d="M22 110C8 110 0 100 0 84 0 34 40 0 100 0S200 34 200 84C200 100 192 110 178 110Z"
    />
    <path
      d="M46 72 68 28M89 72 111 28M132 72 154 28"
      stroke={fondo}
      strokeWidth={13}
      strokeLinecap="round"
    />
  </svg>
);

/** Rediseño del mismo negocio: una forma, dos palabras, un color. */
export const LogoClaro: React.FC<Props & { readonly ancho: number }> = ({
  tinta,
  fondo,
  ancho,
}) => (
  <div
    style={{
      width: ancho,
      display: "flex",
      alignItems: "center",
      gap: ancho * 0.05,
    }}
  >
    <div style={{ width: ancho * 0.3, height: ancho * 0.165, flex: "none" }}>
      <Hogaza tinta={tinta} fondo={fondo} />
    </div>
    <div
      style={{
        // Un nombre con número va entre comillas: si no, CSS lo descarta.
        fontFamily: "'Baloo 2'",
        fontWeight: 800,
        fontSize: ancho * 0.142,
        lineHeight: 0.82,
        letterSpacing: "-0.02em",
        color: tinta,
        whiteSpace: "nowrap",
      }}
    >
      tu
      <br />
      panadería
    </div>
  </div>
);
