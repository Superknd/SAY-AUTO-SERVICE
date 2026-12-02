import React from 'react';
import { Zap, MessageCircle, Eye } from 'lucide-react';
import { getActiveOffers } from '../data/expressOffers';
import { getProductById } from '../data/products';
import { ProductTag } from '../components/ui/ProductTag';
import { ProductImageGallery } from '../components/ui/ProductImageGallery';
import { formatPrice, generateWhatsAppMessage, openWhatsApp } from '../utils';
import { company } from '../data/company';
import { EmptyState } from '../components/ui/EmptyState';
import { Product } from '../types';

interface ExpressOffersPageProps {
  onAddToCart: (product: Product) => void;
  onViewDetail: (product: Product) => void;
  isInCart: (id: string) => boolean;
}

export function ExpressOffersPage({ onAddToCart, onViewDetail, isInCart }: ExpressOffersPageProps) {
  const activeOffers = getActiveOffers();
  const offersWithProducts = activeOffers
    .map((offer) => ({ offer, product: getProductById(offer.productId) }))
    .filter(
      (item): item is { offer: (typeof activeOffers)[0]; product: Product } =>
        item.product !== undefined && item.product.availability !== 'sold'
    );

  return (
    <div className="min-h-screen bg-dark-50">
      <div className="bg-dark-950 text-white py-12">
        <div className="container-custom">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-primary-600 p-2 rounded-lg">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold">Offres Express</h1>
          </div>
          <p className="text-dark-300 text-lg">
            Opportunités à saisir · Contactez-nous rapidement pour plus d'informations
          </p>
          <div className="mt-4 inline-flex items-center gap-2 bg-primary-600/20 border border-primary-600/40 text-primary-400 px-4 py-2 rounded-full text-sm">
            <Zap className="w-4 h-4" />
            {offersWithProducts.length} offre{offersWithProducts.length !== 1 ? 's' : ''}{' '}
            disponible{offersWithProducts.length !== 1 ? 's' : ''}
          </div>
        </div>
      </div>

      <div className="container-custom py-10">
        {offersWithProducts.length === 0 ? (
          <EmptyState
            title="Aucune offre express disponible"
            description="Revenez bientôt pour découvrir nos prochaines offres. Contactez-nous pour être informé en avant-première."
            icon={<Zap className="w-16 h-16 mx-auto opacity-30" />}
            action={
              <a
                href={`https://wa.me/${company.phone.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp"
              >
                <MessageCircle className="w-5 h-5" /> Être alerté sur WhatsApp
              </a>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {offersWithProducts.map(({ offer, product }) => (
              <div
                key={offer.id}
                className="bg-white rounded-2xl border-2 border-primary-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="bg-primary-600 text-white text-center py-2 font-bold text-sm tracking-wider flex items-center justify-center gap-2">
                  <Zap className="w-4 h-4" /> OFFRE EXPRESS
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2">
                  <div className="relative">
                    <ProductImageGallery
                      images={product.images}
                      productName={product.name}
                      compact
                    />
                  </div>

                  <div className="p-5 flex flex-col">
                    <div className="flex flex-wrap gap-1 mb-2">
                      {product.tags
                        .filter((t) => t !== 'OFFRE EXPRESS')
                        .slice(0, 2)
                        .map((tag) => (
                          <ProductTag key={tag} name={tag} size="sm" />
                        ))}
                    </div>

                    <h2 className="font-bold text-dark-900 text-xl mb-1 leading-tight">
                      {product.name}
                    </h2>
                    {product.year && (
                      <p className="text-dark-500 text-sm mb-2">
                        {product.brand} · {product.year}
                      </p>
                    )}

                    {offer.originalPrice && (
                      <p className="text-dark-400 text-sm line-through mb-1">
                        {formatPrice(offer.originalPrice, product.currency)}
                      </p>
                    )}
                    <div className="text-2xl font-bold text-primary-600 mb-3">
                      {formatPrice(product.price, product.currency)}
                    </div>

                    <p className="text-dark-600 text-sm mb-4 flex-1 leading-relaxed">
                      {offer.offerDescription}
                    </p>

                    <div className="flex flex-col gap-2 mt-auto">
                      <button
                        onClick={() =>
                          openWhatsApp(
                            company.phone.whatsapp,
                            generateWhatsAppMessage(
                              product.name,
                              product.id,
                              product.price,
                              product.currency
                            )
                          )
                        }
                        className="w-full flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-semibold py-2.5 px-4 rounded-lg transition-colors text-sm"
                      >
                        <MessageCircle className="w-4 h-4" /> Commander sur WhatsApp
                      </button>
                      <button
                        onClick={() => onViewDetail(product)}
                        className="w-full flex items-center justify-center gap-2 border border-dark-200 hover:border-dark-400 text-dark-700 py-2.5 px-4 rounded-lg transition-colors text-sm"
                      >
                        <Eye className="w-4 h-4" /> Voir les détails
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-12 bg-dark-950 text-white rounded-2xl p-8 text-center">
          <h2 className="text-xl font-bold mb-2">Vous cherchez quelque chose de spécifique ?</h2>
          <p className="text-dark-300 mb-6">
            Dites-nous ce dont vous avez besoin. Nous trouvons le véhicule parfait selon votre
            budget.
          </p>
          <a
            href={`https://wa.me/${company.phone.whatsapp}?text=${encodeURIComponent(
              "Bonjour SAY AUTO SERVICE, je recherche un v\u00e9hicule sp\u00e9cifique. Pouvez-vous m'aider ?"
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white font-bold px-8 py-4 rounded-xl transition-colors"
          >
            <MessageCircle className="w-5 h-5" /> Nous décrire votre besoin
          </a>
        </div>
      </div>
    </div>
  );
}
