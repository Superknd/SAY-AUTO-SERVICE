// ============================================================
// OFFRES EXPRESS — SAY AUTO SERVICE
// ============================================================
// Associer une offre à un produit existant dans products.ts
// Pour désactiver une offre sans la supprimer : isActive: false
// ============================================================

import { ExpressOffer } from '../types';

export const expressOffers: ExpressOffer[] = [
  // ── DÉMONSTRATION ── Remplacer par les vraies offres ───────────────────────
  {
    id: 'offer-001',
    productId: 'vehicle-001',
    offerDescription:
      "Exemple d'offre express à remplacer. Données de démonstration uniquement. " +
      "Contactez-nous pour connaître nos offres réelles.",
    isActive: true,
  },
  {
    id: 'offer-002',
    productId: 'vehicle-002',
    offerDescription:
      "Exemple d'offre express à remplacer. Données de démonstration uniquement.",
    isActive: true,
  },
];

export function getActiveOffers(): ExpressOffer[] {
  return expressOffers.filter((o) => o.isActive);
}
