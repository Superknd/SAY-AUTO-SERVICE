import React, { useState, useMemo } from 'react';
import { Search, SlidersHorizontal, X, ChevronDown } from 'lucide-react';
import { Product, ProductCategory } from '../types';
import { getProducts } from '../data/products';
import { ProductCard } from '../components/catalog/ProductCard';
import { EmptyState } from '../components/ui/EmptyState';

interface CatalogPageProps {
  categoryFilter?: 'vehicles' | 'accessories' | 'all';
  pageTitle: string;
  pageDescription: string;
  onAddToCart: (product: Product) => void;
  onViewDetail: (product: Product) => void;
  isInCart: (id: string) => boolean;
}

type SortOption = 'newest' | 'price_asc' | 'price_desc';

export function CatalogPage({
  categoryFilter = 'all',
  pageTitle,
  pageDescription,
  onAddToCart,
  onViewDetail,
  isInCart,
}: CatalogPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedBrand, setSelectedBrand] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const baseProducts = useMemo(() => {
    const products = getProducts();
    if (categoryFilter === 'accessories') {
      return products.filter((p) => p.category === 'Accessoires automobiles');
    }
    if (categoryFilter === 'vehicles') {
      return products.filter((p) => p.category !== 'Accessoires automobiles');
    }
    return products;
  }, [categoryFilter]);

  const availableCategories = useMemo(
    () => [...new Set(baseProducts.map((p) => p.category))],
    [baseProducts]
  );

  const availableBrands = useMemo(
    () => [...new Set(baseProducts.map((p) => p.brand))].sort(),
    [baseProducts]
  );

  const filteredProducts = useMemo(() => {
    let result = [...baseProducts];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          (p.model || '').toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }
    if (selectedCategory) {
      result = result.filter((p) => p.category === selectedCategory);
    }
    if (selectedBrand) {
      result = result.filter((p) => p.brand === selectedBrand);
    }
    if (maxPrice) {
      const max = parseInt(maxPrice);
      if (!isNaN(max)) result = result.filter((p) => p.price <= max);
    }

    switch (sortBy) {
      case 'newest':
        result.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
        break;
      case 'price_asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price_desc':
        result.sort((a, b) => b.price - a.price);
        break;
    }

    return result;
  }, [baseProducts, searchQuery, selectedCategory, selectedBrand, maxPrice, sortBy]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('');
    setSelectedBrand('');
    setMaxPrice('');
    setSortBy('newest');
  };

  const hasActiveFilters = searchQuery || selectedCategory || selectedBrand || maxPrice;

  return (
    <div className="min-h-screen bg-dark-50">
      <div className="bg-dark-950 text-white py-12">
        <div className="container-custom">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">{pageTitle}</h1>
          <p className="text-dark-300 text-lg">{pageDescription}</p>
        </div>
      </div>

      <div className="container-custom py-8">
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />
            <input
              type="text"
              placeholder="Rechercher un véhicule, une marque..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white border border-dark-200 rounded-xl text-dark-900 placeholder-dark-400 focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-dark-400 hover:text-dark-700"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="appearance-none bg-white border border-dark-200 rounded-xl px-4 py-3 pr-10 text-dark-700 focus:outline-none focus:border-primary-500 cursor-pointer"
            >
              <option value="newest">Les plus récents</option>
              <option value="price_asc">Prix croissant</option>
              <option value="price_desc">Prix décroissant</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400 pointer-events-none" />
          </div>

          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl border font-medium transition-colors ${
              hasActiveFilters
                ? 'bg-primary-600 text-white border-primary-600'
                : 'bg-white border-dark-200 text-dark-700 hover:border-dark-400'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filtres
            {hasActiveFilters && (
              <span className="bg-white/20 text-xs px-1.5 py-0.5 rounded-full">actifs</span>
            )}
          </button>
        </div>

        {filtersOpen && (
          <div className="bg-white border border-dark-200 rounded-xl p-6 mb-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-dark-700 mb-2">Catégorie</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full border border-dark-200 rounded-lg px-3 py-2.5 text-dark-700 focus:outline-none focus:border-primary-500"
              >
                <option value="">Toutes les catégories</option>
                {availableCategories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-dark-700 mb-2">Marque</label>
              <select
                value={selectedBrand}
                onChange={(e) => setSelectedBrand(e.target.value)}
                className="w-full border border-dark-200 rounded-lg px-3 py-2.5 text-dark-700 focus:outline-none focus:border-primary-500"
              >
                <option value="">Toutes les marques</option>
                {availableBrands.map((brand) => (
                  <option key={brand} value={brand}>{brand}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-dark-700 mb-2">Prix maximum (FCFA)</label>
              <input
                type="number"
                placeholder="Ex: 15000000"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full border border-dark-200 rounded-lg px-3 py-2.5 text-dark-700 focus:outline-none focus:border-primary-500"
              />
            </div>

            {hasActiveFilters && (
              <div className="sm:col-span-3 flex justify-end">
                <button
                  onClick={resetFilters}
                  className="flex items-center gap-2 text-sm text-dark-500 hover:text-red-500 transition-colors"
                >
                  <X className="w-4 h-4" />
                  Réinitialiser les filtres
                </button>
              </div>
            )}
          </div>
        )}

        <div className="flex items-center justify-between mb-4">
          <span className="text-dark-600 text-sm">
            {filteredProducts.length} produit{filteredProducts.length > 1 ? 's' : ''} trouvé{filteredProducts.length > 1 ? 's' : ''}
          </span>
        </div>

        {filteredProducts.length === 0 ? (
          <EmptyState
            title="Aucun produit trouvé"
            description="Essayez de modifier vos filtres ou contactez-nous directement pour votre recherche spécifique."
            action={
              <a
                href="https://wa.me/22676939496"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp"
              >
                Nous contacter sur WhatsApp
              </a>
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={onAddToCart}
                isInCart={isInCart(product.id)}
                onViewDetail={onViewDetail}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
