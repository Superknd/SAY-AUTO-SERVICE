import React, { useState } from 'react';
import { Newspaper, Calendar, ExternalLink, Play } from 'lucide-react';
import { getNewsItems } from '../data/news';
import { formatDate } from '../utils';
import { NewsItem } from '../types';
import { ImageWithFallback } from '../components/ui/ImageWithFallback';
import { Badge } from '../components/ui/Badge';

export function NewsPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const newsItems = getNewsItems();
  const categories = [
    '',
    'Arrivage',
    'Promotion',
    'Véhicule',
    'Entreprise',
    'Importation',
    'Annonce',
  ];

  const filtered = selectedCategory
    ? newsItems.filter((n) => n.category === selectedCategory)
    : newsItems;

  const sorted = [...filtered].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  return (
    <div className="min-h-screen bg-dark-50">
      <div className="bg-dark-950 text-white py-12">
        <div className="container-custom">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-primary-600 p-2 rounded-lg">
              <Newspaper className="w-6 h-6" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold">Actualités</h1>
          </div>
          <p className="text-dark-300 text-lg">
            Arrivages, promotions et actualités de SAY AUTO SERVICE
          </p>
        </div>
      </div>

      <div className="container-custom py-8">
        <div className="flex flex-wrap gap-2 mb-8">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                selectedCategory === cat
                  ? 'bg-primary-600 text-white'
                  : 'bg-white border border-dark-200 text-dark-700 hover:border-primary-400'
              }`}
            >
              {cat || 'Toutes'}
            </button>
          ))}
        </div>

        {sorted.length === 0 ? (
          <div className="text-center py-16 text-dark-400">
            <Newspaper className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>Aucune actualité dans cette catégorie</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sorted.map((item) => (
              <NewsCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function NewsCard({ item }: { item: NewsItem }) {
  const [videoOpen, setVideoOpen] = useState(false);

  return (
    <div className="card overflow-hidden flex flex-col">
      <div className="relative">
        <ImageWithFallback
          src={item.coverImage}
          alt={item.title}
          className="w-full h-48 object-cover"
          fallbackClassName="w-full h-48"
        />
        {item.videoUrl && !videoOpen && (
          <button
            onClick={() => setVideoOpen(true)}
            className="absolute inset-0 flex items-center justify-center bg-black/40 hover:bg-black/50 transition-colors"
          >
            <div className="bg-white/90 rounded-full p-3">
              <Play className="w-6 h-6 text-primary-600 fill-primary-600" />
            </div>
          </button>
        )}
        <div className="absolute top-2 left-2">
          <Badge variant="primary">{item.category}</Badge>
        </div>
      </div>

      {videoOpen && item.videoUrl && item.videoType === 'youtube' && (
        <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
          <iframe
            className="absolute inset-0 w-full h-full"
            src={item.videoUrl}
            title={item.title}
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center gap-1 text-xs text-dark-400 mb-2">
          <Calendar className="w-3.5 h-3.5" />
          {formatDate(item.publishedAt)}
        </div>
        <h2 className="font-bold text-dark-900 text-base mb-2 line-clamp-2 leading-snug">
          {item.title}
        </h2>
        <p className="text-dark-500 text-sm line-clamp-3 flex-1 leading-relaxed">
          {item.description}
        </p>

        {item.externalLink && (
          <a
            href={item.externalLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-primary-600 hover:text-primary-700 text-sm font-medium mt-3 transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            Voir la publication originale
          </a>
        )}
      </div>
    </div>
  );
}
