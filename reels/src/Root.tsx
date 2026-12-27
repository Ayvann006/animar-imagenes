import { useEffect, useState } from "react";
import { Composition, Folder, useDelayRender } from "remotion";
import { fontsReady } from "./fonts";
import { Cierre } from "./construccion/Cierre";
import { Construccion } from "./construccion/Construccion";
import { Formatos } from "./construccion/Formatos";
import { Gancho } from "./construccion/Gancho";
import { Trazos } from "./construccion/Trazos";
import { Pruebas } from "./pruebas/Pruebas";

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
