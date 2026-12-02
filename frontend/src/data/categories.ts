// ============================================================
// CATÉGORIES — SAY AUTO SERVICE
// ============================================================

import { ProductCategory } from '../types';

export interface CategoryInfo {
  name: ProductCategory;
  icon: string;
  description: string;
  slug: string;
}

export const categories: CategoryInfo[] = [
  {
    name: 'Berlines',
    icon: 'Car',
    description: 'Voitures de tourisme confort et prestige',
    slug: 'berlines',
  },
  {
    name: 'SUV et 4x4',
    icon: 'Truck',
    description: 'Tout-terrain et SUV robustes',
    slug: 'suv-4x4',
  },
  {
    name: 'Pick-up',
    icon: 'Truck',
    description: 'Utilitaires polyvalents et robustes',
    slug: 'pick-up',
  },
  {
    name: 'Véhicules utilitaires',
    icon: 'Package',
    description: 'Vans, fourgons et véhicules professionnels',
    slug: 'utilitaires',
  },
  {
    name: 'Camions et poids lourds',
    icon: 'Truck',
    description: 'Transport de marchandises et logistique',
    slug: 'camions',
  },
  {
    name: 'Motos',
    icon: 'Bike',
    description: 'Deux-roues et motos',
    slug: 'motos',
  },
  {
    name: 'Accessoires automobiles',
    icon: 'Settings',
    description: 'Équipements et accessoires pour votre véhicule',
    slug: 'accessoires',
  },
  {
    name: 'Autres véhicules',
    icon: 'MoreHorizontal',
    description: 'Autres types de véhicules',
    slug: 'autres',
  },
];
