import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react';
import { ImageWithFallback } from './ImageWithFallback';

interface ProductImageGalleryProps {
  images: string[];
  productName: string;
  compact?: boolean;
}

export function ProductImageGallery({ images, productName, compact = false }: ProductImageGalleryProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const safeImages = images.length > 0 ? images : ['/images/logo/placeholder.svg'];
  const totalImages = safeImages.length;

  const prev = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setCurrentIndex((i) => (i === 0 ? totalImages - 1 : i - 1));
  };

  const next = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setCurrentIndex((i) => (i === totalImages - 1 ? 0 : i + 1));
  };

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  const closeLightbox = () => setLightboxOpen(false);

  const lightboxPrev = () => {
    setLightboxIndex((i) => (i === 0 ? totalImages - 1 : i - 1));
  };

  const lightboxNext = () => {
    setLightboxIndex((i) => (i === totalImages - 1 ? 0 : i + 1));
  };

  const height = compact ? 'h-52 sm:h-60' : 'h-64 sm:h-80';

  return (
    <>
      <div className="relative group">
        <div className={`relative overflow-hidden rounded-t-xl bg-dark-100 ${height}`}>
          <ImageWithFallback
            src={safeImages[currentIndex]}
            alt={`${productName} - Photo ${currentIndex + 1}`}
            className="w-full h-full object-cover transition-opacity duration-300"
          />
          {/* Overlay zoom */}
          <button
            onClick={() => openLightbox(currentIndex)}
            className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/20 transition-colors duration-200"
            aria-label="Agrandir l'image"
          >
            <ZoomIn className="w-8 h-8 text-white opacity-0 group-hover:opacity-80 transition-opacity duration-200" />
          </button>

          {/* Flèches navigation */}
          {totalImages > 1 && (
            <>
              <button
                onClick={prev}
                className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white rounded-full p-1.5 transition-colors opacity-0 group-hover:opacity-100"
                aria-label="Image précédente"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={next}
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white rounded-full p-1.5 transition-colors opacity-0 group-hover:opacity-100"
                aria-label="Image suivante"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}

          {/* Indicateurs */}
          {totalImages > 1 && (
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
              {safeImages.map((_, i) => (
                <button
                  key={i}
                  onClick={(e) => { e.stopPropagation(); setCurrentIndex(i); }}
                  className={`rounded-full transition-all ${
                    i === currentIndex ? 'w-5 h-2 bg-white' : 'w-2 h-2 bg-white/60'
                  }`}
                  aria-label={`Image ${i + 1}`}
                />
              ))}
            </div>
          )}

          {/* Compteur */}
          {totalImages > 1 && (
            <div className="absolute top-2 right-2 bg-black/50 text-white text-xs px-2 py-0.5 rounded-full">
              {currentIndex + 1}/{totalImages}
            </div>
          )}
        </div>
      </div>

      {/* Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={closeLightbox}
        >
          <button
            className="absolute top-4 right-4 text-white hover:text-dark-300 transition-colors"
            onClick={closeLightbox}
            aria-label="Fermer"
          >
            <X className="w-8 h-8" />
          </button>

          <div
            className="relative max-w-4xl max-h-[85vh] w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <ImageWithFallback
              src={safeImages[lightboxIndex]}
              alt={`${productName} - Vue agrandie ${lightboxIndex + 1}`}
              className="max-w-full max-h-[80vh] mx-auto object-contain rounded-lg"
            />

            {totalImages > 1 && (
              <>
                <button
                  onClick={lightboxPrev}
                  className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-12 bg-white/20 hover:bg-white/40 text-white rounded-full p-2 transition-colors"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  onClick={lightboxNext}
                  className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-12 bg-white/20 hover:bg-white/40 text-white rounded-full p-2 transition-colors"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}

            <div className="text-center text-white/60 text-sm mt-3">
              {lightboxIndex + 1} / {totalImages} — {productName}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
