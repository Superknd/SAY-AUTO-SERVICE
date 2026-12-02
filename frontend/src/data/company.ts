// ============================================================
// INFORMATIONS DE L'ENTREPRISE — SAY AUTO SERVICE
// Modifier uniquement avec instruction explicite du propriétaire
// ============================================================

import { CompanyInfo } from '../types';

export const company: CompanyInfo = {
  name: 'SAY AUTO SERVICE',
  tagline: 'Votre partenaire automobile de confiance au Burkina Faso',
  description:
    "SAY AUTO SERVICE est votre spécialiste automobile de référence au Burkina Faso. " +
    "Nous proposons la vente de véhicules neufs et d'occasion, l'importation sur commande " +
    "depuis la Chine, le Togo, l'Allemagne, Dubaï, le Canada et le Bénin, ainsi que " +
    "la vente d'accessoires automobiles. Notre équipe vous accompagne dans chaque étape " +
    "de l'acquisition de votre véhicule selon vos besoins et votre budget.",
  phone: {
    primary: '+226 76 93 94 96',
    secondary: '+226 70 34 69 45',
    tertiary: '+226 78 05 44 41',
    whatsapp: '22676939496',
  },
  country: 'Burkina Faso',
};

export const importDestinations = [
  {
    country: 'Chine',
    flag: '/images/logo/flags/flag_of_china.png',
    description: 'Véhicules neufs et équipements directs fabricants',
  },
  {
    country: 'Togo',
    flag: '/images/logo/flags/flag_of_togo.png',
    description: 'Importation depuis le port de Lomé',
  },
  {
    country: 'Allemagne',
    flag: '/images/logo/flags/flag_of_deutschland.png',
    description: 'Véhicules européens de qualité premium',
  },
  {
    country: 'Dubaï',
    flag: '/images/logo/flags/flag_of_dubai.png',
    description: 'Importation depuis les Émirats Arabes Unis',
  },
  {
    country: 'Canada',
    flag: '/images/logo/flags/flag_of_canada.png',
    description: 'Véhicules nord-américains robustes',
  },
  {
    country: 'Bénin',
    flag: '/images/logo/flags/flag_of_benin.png',
    description: 'Importation depuis le port de Cotonou',
  },
];
