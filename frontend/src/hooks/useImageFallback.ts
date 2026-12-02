// ============================================================
// HOOK FALLBACK IMAGE — SAY AUTO SERVICE
// Gère les images manquantes sans erreur d'affichage
// ============================================================

import { useState } from 'react';

export function useImageFallback(fallbackSrc: string = '/images/logo/placeholder.svg') {
  const [imgSrc, setImgSrc] = useState<string | null>(null);
  const [hasError, setHasError] = useState(false);

  const handleError = () => {
    if (!hasError) {
      setHasError(true);
      setImgSrc(fallbackSrc);
    }
  };

  return { imgSrc, hasError, handleError, setImgSrc };
}
