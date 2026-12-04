import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface Props {
  images: string[];
  serviceTitle: string;
  lang?: "es" | "en";
}

export default function ServiceSlider({ images, serviceTitle, lang = "es" }: Props) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const isEn = lang === "en";
  const imageAlt = isEn
    ? `Grupo Asiaven ${serviceTitle} — View ${currentIndex + 1}`
    : `${serviceTitle} Grupo Asiaven — Vista ${currentIndex + 1}`;
  const prevLabel = isEn ? "Previous image" : "Imagen anterior";
  const nextLabel = isEn ? "Next image" : "Siguiente imagen";
  const goToLabel = (index: number) => (isEn ? `Go to image ${index + 1}` : `Ir a la imagen ${index + 1}`);

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="relative aspect-square w-full overflow-hidden rounded-xl shadow-lg group">
      <img
        key={images[currentIndex]}
        src={images[currentIndex]}
        alt={imageAlt}
        className="absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ease-in-out"
      />

      {images.length > 1 && (
        <>
          <button
            onClick={prevSlide}
            className="absolute left-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-sm transition-colors hover:bg-corporativo-blue"
            aria-label={prevLabel}
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          <button
            onClick={nextSlide}
            className="absolute right-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-sm transition-colors hover:bg-corporativo-blue"
            aria-label={nextLabel}
          >
            <ChevronRight className="h-6 w-6" />
          </button>

          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
            {images.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  index === currentIndex ? "w-8 bg-corporativo-blue" : "w-2 bg-white/60 hover:bg-white"
                }`}
                aria-label={goToLabel(index)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
