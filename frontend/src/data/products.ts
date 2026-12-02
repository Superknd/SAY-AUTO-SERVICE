// ============================================================
// CATALOGUE PRODUITS — SAY AUTO SERVICE
// ============================================================
// GUIDE RAPIDE :
//   AJOUTER un produit    → Copier un objet existant, modifier les champs, changer l'id
//   SUPPRIMER un produit  → Supprimer l'objet complet + ses images dans public/images/
//   METTRE À JOUR         → Modifier les champs concernés directement
//
// IMPORTANT : Ne jamais présenter ces données comme des offres réelles sans vérification
// Les exemples ci-dessous sont des données de DÉMONSTRATION à remplacer
// ============================================================

import { Product } from '../types';

export const products: Product[] = [
  {
    id: 'vehicle-001',
    name: 'Toyota Land Cruiser',
    category: 'SUV et 4x4',
    brand: 'Toyota',
    model: 'Land Cruiser 200',
    year: 2020,
    price: 28000000,
    currency: 'FCFA',
    description:
      "Toyota Land Cruiser 2020 déjà importé au Burkina Faso. Ce SUV 4x4 réputé offre un excellent " +
      "niveau de confort, une forte capacité de franchissement et une grande fiabilité pour les routes urbaines et rurales.",
    images: [
      '/images/vehicles/toyota_land_cruiser_2020.webp',
    ],
    tags: ['DISPONIBLE', 'NOUVEAUTÉ'],
    availability: 'available',
    featured: true,
    specifications: [
      { label: 'Motorisation', value: '4.5L V8 Diesel' },
      { label: 'Transmission', value: 'Automatique 6 rapports' },
      { label: 'Traction', value: '4WD permanent' },
      { label: 'Kilométrage', value: '45 000 km' },
      { label: 'Couleur', value: 'Blanc perle' },
      { label: 'Nombre de places', value: '7' },
    ],
    publishedAt: '2024-01-15T00:00:00Z',
  },
  {
    id: 'vehicle-002',
    name: 'Toyota Hilux',
    category: 'Pick-up',
    brand: 'Toyota',
    model: 'Hilux Double Cab',
    year: 2021,
    price: 18500000,
    currency: 'FCFA',
    description:
      "Toyota Hilux Double Cab 2021 disponible au Burkina Faso. Son moteur Diesel, sa transmission " +
      "manuelle et sa traction 4WD en font un pick-up robuste pour le travail comme pour les trajets quotidiens.",
    images: [
      '/images/vehicles/toyota_hilux_2021.webp',
    ],
    tags: ['DISPONIBLE'],
    availability: 'available',
    featured: true,
    specifications: [
      { label: 'Motorisation', value: '2.8L Diesel' },
      { label: 'Transmission', value: 'Manuelle 6 rapports' },
      { label: 'Traction', value: '4WD' },
      { label: 'Kilométrage', value: '32 000 km' },
      { label: 'Couleur', value: 'Gris métallisé' },
    ],
    publishedAt: '2024-01-20T00:00:00Z',
  },
  {
    id: 'vehicle-003',
    name: 'Mercedes-Benz C-Class',
    category: 'Berlines',
    brand: 'Mercedes-Benz',
    model: 'C200',
    year: 2019,
    price: 16000000,
    currency: 'FCFA',
    description:
      "Mercedes-Benz C200 2019 déjà importée au Burkina Faso. Berline premium équipée d'un moteur essence " +
      "Turbo et d'une boîte automatique, elle associe confort, élégance et technologies de conduite modernes.",
    images: [
      '/images/vehicles/mercedes_benz_class_c_2019.jpg',
    ],
    tags: ['DISPONIBLE'],
    availability: 'available',
    featured: true,
    specifications: [
      { label: 'Motorisation', value: '2.0L Essence Turbo' },
      { label: 'Transmission', value: 'Automatique 9 rapports' },
      { label: 'Kilométrage', value: '28 000 km' },
      { label: 'Couleur', value: 'Noir Obsidienne' },
    ],
    publishedAt: '2024-02-01T00:00:00Z',
  },
  {
    id: 'vehicle-004',
    name: 'Toyota RAV4',
    category: 'SUV et 4x4',
    brand: 'Toyota',
    model: 'RAV4',
    year: 2022,
    price: 15500000,
    currency: 'FCFA',
    description:
      "Toyota RAV4 Hybride 2022 disponible au Burkina Faso. Ce SUV compact offre une consommation maîtrisée, " +
      "une conduite agréable en ville et un excellent volume utile pour les familles.",
    images: [
      '/images/vehicles/toyota_rav4_2022.png',
    ],
    tags: ['NOUVEAUTÉ', 'ARRIVAGE'],
    availability: 'available',
    featured: true,
    specifications: [
      { label: 'Motorisation', value: '2.5L Hybride' },
      { label: 'Transmission', value: 'CVT' },
      { label: 'Kilométrage', value: '15 000 km' },
    ],
    publishedAt: '2024-02-10T00:00:00Z',
  },
  {
    id: 'vehicle-005',
    name: 'Mitsubishi Pajero',
    category: 'SUV et 4x4',
    brand: 'Mitsubishi',
    model: 'Pajero Sport',
    year: 2020,
    price: 20000000,
    currency: 'FCFA',
    description:
      "Mitsubishi Pajero Sport 2020 déjà importé au Burkina Faso. Ce SUV 4x4 polyvalent dispose d'un intérieur " +
      "spacieux et de capacités tout-terrain adaptées aux différents parcours du pays.",
    images: [
      '/images/vehicles/mitsubishi_pajero_2020.jpg',
    ],
    tags: ['DISPONIBLE'],
    availability: 'available',
    featured: false,
    specifications: [
      { label: 'Motorisation', value: '2.4L Diesel' },
      { label: 'Transmission', value: 'Automatique' },
      { label: 'Traction', value: '4WD' },
      { label: 'Kilométrage', value: '38 000 km' },
      { label: 'Nombre de places', value: '7' },
    ],
    publishedAt: '2024-02-15T00:00:00Z',
  },
  {
    id: 'vehicle-006',
    name: 'BMW X5',
    category: 'SUV et 4x4',
    brand: 'BMW',
    model: 'X5 xDrive40i',
    year: 2021,
    price: 35000000,
    currency: 'FCFA',
    description:
      "BMW X5 xDrive40i 2021 déjà importé au Burkina Faso. SUV premium combinant motorisation essence " +
      "puissante, transmission intégrale, technologie embarquée et confort haut de gamme.",
    images: [
      '/images/vehicles/bmw_x5_2021.png',
    ],
    tags: ['DISPONIBLE', 'EXCLUSIVITÉ'],
    availability: 'available',
    featured: true,
    specifications: [
      { label: 'Motorisation', value: '3.0L Essence xDrive' },
      { label: 'Transmission', value: 'Automatique 8 rapports' },
      { label: 'Traction', value: 'Intégrale xDrive' },
      { label: 'Kilométrage', value: '22 000 km' },
      { label: 'Couleur', value: 'Noir métallisé' },
      { label: 'Nombre de places', value: '5' },
    ],
    publishedAt: '2024-02-20T00:00:00Z',
  },
  {
    id: 'accessory-001',
    name: 'Kit de protection carrosserie',
    category: 'Accessoires automobiles',
    brand: 'SAY AUTO SERVICE',
    price: 150000,
    currency: 'FCFA',
    description:
      "Kit de protection pour carrosserie conçu pour préserver la peinture et les éléments extérieurs " +
      "du véhicule contre les rayures, les projections et l'usure au quotidien.",
    images: [
      '/images/accessories/kit_de_protection_carosserie.jpg',
    ],
    tags: ['DISPONIBLE'],
    availability: 'available',
    featured: true,
    specifications: [
      { label: 'Usage', value: 'Protection extérieure du véhicule' },
      { label: 'Compatibilité', value: 'Berlines, SUV et 4x4' },
      { label: 'Installation', value: 'Pose professionnelle disponible' },
    ],
    publishedAt: '2024-02-25T00:00:00Z',
  },
  {
    id: 'accessory-002',
    name: 'Caméra de recul universelle',
    category: 'Accessoires automobiles',
    brand: 'SAY AUTO SERVICE',
    price: 85000,
    currency: 'FCFA',
    description:
      "Caméra de recul universelle pour faciliter les manœuvres et améliorer la sécurité lors des " +
      "créneaux ou du stationnement. Adaptée à la plupart des véhicules particuliers.",
    images: [
      '/images/accessories/camera_de_recul.jpg',
    ],
    tags: ['DISPONIBLE'],
    availability: 'available',
    featured: true,
    specifications: [
      { label: 'Usage', value: 'Aide au stationnement' },
      { label: 'Compatibilité', value: 'Installation universelle' },
      { label: 'Installation', value: 'Pose professionnelle disponible' },
    ],
    publishedAt: '2024-03-01T00:00:00Z',
  },
];

const productStorageKey = 'say-auto-products';

function isProduct(value: unknown): value is Product {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === 'string'
    && typeof item.name === 'string'
    && typeof item.brand === 'string'
    && typeof item.category === 'string'
    && typeof item.price === 'number'
    && Array.isArray(item.images)
    && Array.isArray(item.tags);
}

export function getProducts(): Product[] {
  const stored = localStorage.getItem(productStorageKey);
  if (!stored) return products;

  try {
    const parsed: unknown = JSON.parse(stored);
    if (Array.isArray(parsed) && parsed.every(isProduct)) return parsed;
    throw new Error('Le catalogue enregistré n’a pas le format attendu.');
  } catch (error) {
    console.error('Impossible de charger le catalogue enregistré.', error);
    return products;
  }
}

export function saveProducts(items: Product[]): void {
  localStorage.setItem(productStorageKey, JSON.stringify(items));
}

// Utilitaires
export function getProductById(id: string): Product | undefined {
  return getProducts().find((p) => p.id === id);
}

export function getFeaturedProducts(): Product[] {
  return getProducts().filter((p) => p.featured && p.availability !== 'sold');
}

export function getProductsByCategory(category: string): Product[] {
  return getProducts().filter((p) => p.category === category && p.availability !== 'sold');
}

export function getAvailableProducts(): Product[] {
  return getProducts().filter((p) => p.availability !== 'sold');
}
