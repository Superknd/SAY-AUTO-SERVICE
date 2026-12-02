import React, { useState } from 'react';
import { ShoppingCart, MessageCircle, Eye, Check } from 'lucide-react';
import { Product } from '../../types';
import { ProductTag } from '../ui/ProductTag';
import { ProductImageGallery } from '../ui/ProductImageGallery';
import { formatPrice, generateWhatsAppMessage, openWhatsApp } from '../../utils';
import { company } from '../../data/company';
import { NegotiationDialog } from '../negotiation/NegotiationDialog';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  isInCart: boolean;
  onViewDetail: (product: Product) => void;
}

export function ProductCard({ product, onAddToCart, isInCart, onViewDetail }: ProductCardProps) {
  const [justAdded, setJustAdded] = useState(false);
  const [negotiationOpen, setNegotiationOpen] = useState(false);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart(product);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2000);
  };

  const handleWhatsApp = (e: React.MouseEvent) => {
    e.stopPropagation();
    const msg = product.priceNegotiable
      ? encodeURIComponent(
          `Bonjour SAY AUTO SERVICE, je souhaite discuter du prix de ${product.name} ` +
          `(Réf: ${product.id}), affiché à ${formatPrice(product.price, product.currency)}.`
        )
      : generateWhatsAppMessage(product.name, product.id, product.price, product.currency);
    openWhatsApp(company.phone.whatsapp, msg);
  };

  const isSold = product.availability === 'sold';
  const isAccessory = product.category === 'Accessoires automobiles';
  const isNegotiable = isAccessory || product.priceNegotiable === true;

  return (
    <>
    <div className="card flex flex-col overflow-hidden group bg-white">
      {/* Galerie d'images */}
      <div className="relative">
        <ProductImageGallery images={product.images} productName={product.name} compact />
        {/* Tags */}
        <div className="absolute top-2 left-2 flex flex-wrap gap-1 z-10">
          {product.tags.slice(0, 2).map((tag) => (
            <ProductTag key={tag} name={tag} size="sm" />
          ))}
        </div>
        {isSold && (
          <div className="absolute inset-0 bg-dark-950/60 flex items-center justify-center rounded-t-xl">
            <span className="text-white font-bold text-xl tracking-widest">VENDU</span>
          </div>
        )}
      </div>

      {/* Contenu */}
      <div className="p-4 flex flex-col flex-1">
        <div className="mb-1">
          <span className="text-xs text-dark-400 font-medium uppercase tracking-wide">
            {product.brand} {product.year ? `· ${product.year}` : ''}
          </span>
        </div>
        <h3 className="font-bold text-dark-900 text-lg leading-tight mb-1 line-clamp-2">
          {product.name}
        </h3>
        <p className="text-dark-500 text-sm mb-3 line-clamp-2 flex-1">
          {product.description}
        </p>

        {/* Prix */}
        <div className="mb-4">
          <span className="text-2xl font-bold text-primary-600">
            {formatPrice(product.price, product.currency)}
          </span>
        </div>

        {/* Boutons */}
        <div className="flex flex-col gap-2 mt-auto">
          <button
            onClick={() => onViewDetail(product)}
            className="w-full flex items-center justify-center gap-2 border border-dark-200 hover:border-dark-400 text-dark-700 hover:text-dark-900 font-medium py-2 px-4 rounded-lg transition-colors text-sm"
          >
            <Eye className="w-4 h-4" />
            Voir les détails
          </button>

          {!isSold && (
            <>
              {!isAccessory && (
                <>
                  {isNegotiable && (
                    <button
                      onClick={(event) => {
                        event.stopPropagation();
                        setNegotiationOpen(true);
                      }}
                      className="w-full flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors text-sm"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Discuter avec l’administration
                    </button>
                  )}
                  <button
                    onClick={handleWhatsApp}
                    className="w-full flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors text-sm"
                  >
                    <MessageCircle className="w-4 h-4" />
                    {isNegotiable ? 'Négocier sur WhatsApp' : 'Commander sur WhatsApp'}
                  </button>
                </>
              )}

              {isAccessory && (
                <>
                  <button
                    onClick={handleAddToCart}
                    className={`w-full flex items-center justify-center gap-2 font-semibold py-2 px-4 rounded-lg transition-colors text-sm ${
                      justAdded || isInCart
                        ? 'bg-green-100 text-green-700 border border-green-300'
                        : 'bg-primary-600 hover:bg-primary-700 text-white'
                    }`}
                  >
                    {justAdded || isInCart ? (
                      <>
                        <Check className="w-4 h-4" />
                        {justAdded ? 'Ajouté au panier !' : 'Dans le panier'}
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="w-4 h-4" />
                        Acheter
                      </>
                    )}
                  </button>
                  <button
                    onClick={(event) => {
                      event.stopPropagation();
                      setNegotiationOpen(true);
                    }}
                    className="w-full flex items-center justify-center gap-2 border border-green-200 bg-green-50 hover:bg-green-100 text-green-800 font-semibold py-2 px-4 rounded-lg transition-colors text-sm"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Négocier le prix
                  </button>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
    {negotiationOpen && (
      <NegotiationDialog product={product} onClose={() => setNegotiationOpen(false)} />
    )}
    </>
  );
}
