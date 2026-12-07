import React from "react";
import { Composition, Still } from "remotion";
import { FPS, TrobatVideo, explainerSegs, layout } from "./Video";
import { SocialVideo, socialLayout, type VideoId } from "./social/Social";
import { CarouselSlide, SLIDES, type CarouselId } from "./social/Carousel";
import { LANGS } from "./texts";

const VIDEOS: VideoId[] = ["perdut", "trobat", "proves"];
const CAROUSELS: CarouselId[] = ["perdut", "trobat"];

export function Root() {
  return (
    <>
      {LANGS.map((lang) => (
        <Composition
          key={`explainer-${lang}`}
          id={`explainer-${lang}`}
          component={TrobatVideo}
          defaultProps={{ lang }}
          width={1920}
          height={1080}
          fps={FPS}
          durationInFrames={layout(explainerSegs(lang)).total}
        />
      ))}
      {VIDEOS.flatMap((video) =>
        LANGS.map((lang) => (
          <Composition
            key={`social-${video}-${lang}`}
            id={`social-${video}-${lang}`}
            component={SocialVideo}
            defaultProps={{ video, lang }}
            width={1080}
            height={1920}
            fps={FPS}
            durationInFrames={socialLayout(video, lang).total}
          />
        )),
      )}
      {CAROUSELS.flatMap((id) =>
        LANGS.flatMap((lang) =>
          Array.from({ length: SLIDES }, (_, i) => (
            <Still key={`carousel-${id}-${lang}-${i + 1}`} id={`carousel-${id}-${lang}-${i + 1}`} component={CarouselSlide} defaultProps={{ id, lang, n: i + 1 }} width={1080} height={1350} />
          )),
        ),
      )}
    </>
  );
}
