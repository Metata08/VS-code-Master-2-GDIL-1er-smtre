import { Composition } from "remotion";
import { LocHopsDemo } from "./LocHopsDemo";

export const RemotionVideo: React.FC = () => {
    return (
        <>
            <Composition
                id="LocHopsDemo"
                component={LocHopsDemo}
                durationInFrames={900} // 30 seconds at 30fps
                fps={30}
                width={1920}
                height={1080}
            />
        </>
    );
};
