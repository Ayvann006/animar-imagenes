import { useEffect, useState } from "react";
import { Composition, Folder, Still, useDelayRender } from "remotion";
import { fontsReady } from "./fonts";
import { Cierre } from "./construccion/Cierre";
import { Construccion } from "./construccion/Construccion";
import { Formatos } from "./construccion/Formatos";
import { Gancho } from "./construccion/Gancho";
import { Trazos } from "./construccion/Trazos";
import { Espacio } from "./espacio/Espacio";
import { FIN as FIN_ESPACIO } from "./espacio/tiempos";
import { Identidad } from "./identidad/Identidad";
import { FIN } from "./identidad/tiempos";
import { Pruebas } from "./pruebas/Pruebas";
import { DURACION, Pruebas3D } from "./pruebas3d/Pruebas3D";
import { Lamina } from "./pruebas3d/Texturas";

export const RemotionRoot: React.FC = () => {
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender("Cargando Inter Tight"));
  useEffect(() => {
    fontsReady.then(() => continueRender(handle)).catch(cancelRender);
  }, [cancelRender, continueRender, handle]);

  return (
    <>
      <Composition
        id="Construccion"
        component={Construccion}
        durationInFrames={600}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Pruebas"
        component={Pruebas}
        durationInFrames={900}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Pruebas3D"
        component={Pruebas3D}
        durationInFrames={DURACION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Identidad"
        component={Identidad}
        durationInFrames={FIN}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ voz: true }}
      />
      <Composition
        id="Espacio"
        component={Espacio}
        durationInFrames={FIN_ESPACIO}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ voz: true }}
      />
      <Still
        id="Lamina"
        component={Lamina}
        width={1024}
        height={1024}
        defaultProps={{ tipo: "recargado" as const }}
      />
      <Folder name="Construccion-Escenas">
        <Composition
          id="Gancho"
          component={Gancho}
          durationInFrames={88}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Trazos"
          component={Trazos}
          durationInFrames={288}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Formatos"
          component={Formatos}
          durationInFrames={160}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Cierre"
          component={Cierre}
          durationInFrames={96}
          fps={30}
          width={1080}
          height={1920}
        />
      </Folder>
    </>
  );
};
