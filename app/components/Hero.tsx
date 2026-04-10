import BackgroundSlideshow, { type BackgroundSlide } from "./BackgroundSlideshow";
import HeroText from "./HeroText";

interface HeroProps {
  slides: BackgroundSlide[];
}

export default function Hero({ slides }: HeroProps) {
  return (
    <section className="relative h-screen w-full overflow-hidden bg-black">
      {/* Background slideshow */}
      <BackgroundSlideshow slides={slides} />

      {/* Cinematic vignette overlay */}
      <div className="absolute inset-0 z-10 cinematic-overlay" />

      {/* Centered text */}
      <div className="absolute inset-0 z-20 flex items-center justify-center">
        <HeroText />
      </div>
    </section>
  );
}
