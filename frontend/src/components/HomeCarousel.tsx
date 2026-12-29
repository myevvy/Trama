import { useEffect, useState } from "react";
import craftPhoto from "../assets/hero-craft-photo.webp";
import ceramicPhoto from "../assets/courtney-cook-jZLozXwxgbo-unsplash.webp";
import potteryPhoto from "../assets/courtney-cook-nXYmYO_-JUk-unsplash.webp";
import knittingPhoto from "../assets/la-crafter-FQi7FgB6GRo-unsplash.webp";
import yarnPhoto from "../assets/joy-ru-P72cSc3M0cM-unsplash.webp";
import woodworkingPhoto from "../assets/austin-ramsey-rbi4q0-b-8g-unsplash.webp";
import needleworkPhoto from "../assets/astrid-schaffner--0ZFHyoBSF8-unsplash.webp";

const photos = [
  { src: craftPhoto, alt: "Trabalho de crochê com agulha e fio de lã" },
  { src: ceramicPhoto, alt: "Artesã trabalhando em uma peça de cerâmica" },
  { src: potteryPhoto, alt: "Mãos moldando uma peça de cerâmica" },
  { src: knittingPhoto, alt: "Peça de tricô sendo feita com agulhas" },
  { src: yarnPhoto, alt: "Fios e tecido de crochê em tons claros" },
  { src: woodworkingPhoto, alt: "Pessoa trabalhando madeira em uma bancada de marcenaria" },
  { src: needleworkPhoto, alt: "Mãos criando uma peça artesanal com agulhas" },
];

interface HomeCarouselProps {
  reducedMotion: boolean;
  readingMode: boolean;
}

export default function HomeCarousel({ reducedMotion, readingMode }: HomeCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (reducedMotion || readingMode || paused) return;

    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % photos.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [paused, readingMode, reducedMotion]);

  return (
    <div
      className="home-carousel"
      role="region"
      aria-label="Fotos de artesanato"
      aria-live="off"
    >
      <div className="home-carousel-frame">
        <img
          key={photos[activeIndex].src}
          className="hero-craft-photo"
          src={photos[activeIndex].src}
          alt={photos[activeIndex].alt}
        />
      </div>
      {!reducedMotion && (
        <button
          className="button button-text carousel-toggle"
          type="button"
          aria-pressed={paused}
          onClick={() => setPaused((current) => !current)}
        >
          {paused ? "Retomar troca automática das fotos" : "Pausar troca automática das fotos"}
        </button>
      )}
    </div>
  );
}
