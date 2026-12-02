// ============================================================
// ÉTIQUETTES COMMERCIALES — SAY AUTO SERVICE
// Palette alignée sur l'identité visuelle officielle
// Ajouter de nouvelles étiquettes à la fin de ce tableau
// ============================================================

import { Tag, TagName } from '../types';

export const tags: Record<TagName, Tag> = {
  'NOUVEAUTÉ': {
    name: 'NOUVEAUTÉ',
    bgColor: '#0756A5',  // Bleu principal SAY AUTO
    textColor: '#FFFFFF',
  },
  'OFFRE EXPRESS': {
    name: 'OFFRE EXPRESS',
    bgColor: '#092D52',  // Bleu nuit SAY AUTO
    textColor: '#FFFFFF',
  },
  'PROMOTION': {
    name: 'PROMOTION',
    bgColor: '#dc2626',  // Rouge vif (action commerciale)
    textColor: '#FFFFFF',
  },
  'DISPONIBLE': {
    name: 'DISPONIBLE',
    bgColor: '#16a34a',  // Vert (disponibilité confirmée)
    textColor: '#FFFFFF',
  },
  'SUR COMMANDE': {
    name: 'SUR COMMANDE',
    bgColor: '#7c3aed',  // Violet (commande spéciale)
    textColor: '#FFFFFF',
  },
  'VENDU': {
    name: 'VENDU',
    bgColor: '#68788A',  // Argent / texte secondaire SAY AUTO
    textColor: '#FFFFFF',
  },
  'EXCLUSIVITÉ': {
    name: 'EXCLUSIVITÉ',
    bgColor: '#14263A',  // Texte foncé SAY AUTO
    textColor: '#C0C7D0', // Argent métallisé
  },
  'ARRIVAGE': {
    name: 'ARRIVAGE',
    bgColor: '#0891b2',  // Cyan (fraîcheur, nouveauté)
    textColor: '#FFFFFF',
  },
};

export function getTag(name: TagName): Tag {
  return tags[name];
}
