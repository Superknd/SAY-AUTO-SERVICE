// ============================================================
// ACTUALITÉS — SAY AUTO SERVICE
// ============================================================
// AJOUTER un article : Copier un objet, modifier les champs, changer l'id
// VIDÉO YOUTUBE : videoType: 'youtube', videoUrl: 'https://www.youtube.com/embed/VIDEO_ID'
// VIDÉO TIKTOK : videoType: 'tiktok', externalLink: 'URL de la publication TikTok'
// FACEBOOK : videoType: 'facebook', externalLink: 'URL de la publication Facebook'
// ============================================================

import { NewsItem } from '../types';

export const newsItems: NewsItem[] = [
  {
    id: 'news-001',
    title: 'Rencontre avec notre partenaire au Bénin',
    coverImage: '/images/news/say_auto_ceo_with_benin_partner.jpeg',
    description:
      "Retour en images sur la rencontre de SAY AUTO SERVICE avec son partenaire au Bénin. " +
      "Ces échanges contribuent au développement de notre réseau et de nos solutions d'importation " +
      "automobile. Contactez-nous pour discuter de votre projet.",
    category: 'Entreprise',
    publishedAt: '2026-11-20T00:00:00Z',
  },
  {
    id: 'news-002',
    title: 'Un convoi de véhicules en provenance du Togo',
    coverImage: '/images/news/convoi_say_auto_venant_de_togo.jpeg',
    description:
      "Retour sur la route d'un convoi de véhicules venant du Togo. SAY AUTO SERVICE accompagne " +
      "ses clients dans leurs projets d'achat et d'importation automobile. Contactez-nous pour " +
      "connaître les véhicules disponibles ou demander un modèle sur commande.",
    category: 'Arrivage',
    publishedAt: '2026-11-20T00:00:00Z',
  },
];

const newsStorageKey = 'say-auto-news';

function isNewsItem(value: unknown): value is NewsItem {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === 'string'
    && typeof item.title === 'string'
    && typeof item.description === 'string'
    && typeof item.category === 'string'
    && typeof item.publishedAt === 'string';
}

export function getNewsItems(): NewsItem[] {
  const stored = localStorage.getItem(newsStorageKey);
  if (!stored) return newsItems;

  try {
    const parsed: unknown = JSON.parse(stored);
    if (Array.isArray(parsed) && parsed.every(isNewsItem)) return parsed;
    throw new Error('Les actualités enregistrées n’ont pas le format attendu.');
  } catch (error) {
    console.error('Impossible de charger les actualités enregistrées.', error);
    return newsItems;
  }
}

export function saveNewsItems(items: NewsItem[]): void {
  localStorage.setItem(newsStorageKey, JSON.stringify(items));
}

export function getNewsByCategory(category: string): NewsItem[] {
  return getNewsItems().filter((n) => n.category === category);
}

export function getLatestNews(count: number = 6): NewsItem[] {
  return [...getNewsItems()]
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .slice(0, count);
}
