import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, MessageCircle, ShoppingCart, Check, Phone } from 'lucide-react';
import { getProductById } from '../data/products';
import { ProductImageGallery } from '../components/ui/ProductImageGallery';
import { ProductTag } from '../components/ui/ProductTag';
import { formatPrice, generateWhatsAppMessage, openWhatsApp } from '../utils';
import { company } from '../data/company';
import { Product } from '../types';
import { NegotiationDialog } from '../components/negotiation/NegotiationDialog';

interface ProductDetailPageProps {
  onAddToCart: (product: Product) => void;
  isInCart: (id: string) => boolean;
}

export function ProductDetailPage({ onAddToCart, isInCart }: ProductDetailPageProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [justAdded, setJustAdded] = useState(false);
  const [negotiationOpen, setNegotiationOpen] = useState(false);

  const product = id ? getProductById(id) : undefined;

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-dark-900 mb-4">Produit introuvable</h1>
          <p className="text-dark-500 mb-6">Ce produit n'existe pas ou a été supprimé.</p>
          <Link to="/vehicules" className="btn-primary">
            Retour au catalogue
          </Link>
        </div>
      </div>
    );
  }

  const handleAddToCart = () => {
    onAddToCart(product);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2000);
  };

  const handleWhatsApp = () => {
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
  const catalogPath = isAccessory ? '/accessoires' : '/vehicules';

  return (
    <div className="min-h-screen bg-dark-50">
      <div className="container-custom py-8">
        <div className="flex items-center gap-2 text-sm text-dark-500 mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1 hover:text-primary-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour
          </button>
          <span>/</span>
          <Link to={catalogPath} className="hover:text-primary-600 transition-colors">
            Catalogue
          </Link>
          <span>/</span>
          <span className="text-dark-800 font-medium truncate">{product.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <ProductImageGallery images={product.images} productName={product.name} />
            {product.images.length > 1 && (
              <div className="flex gap-2 mt-3 overflow-x-auto pb-2">
                {product.images.map((img, i) => (
                  <img
                    key={i}
                    src={img}
                    alt={`${product.name} vue ${i + 1}`}
                    className="w-16 h-16 object-cover rounded-lg flex-shrink-0 border-2 border-transparent hover:border-primary-500 cursor-pointer transition-colors"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ))}
              </div>
            )}
          </div>

          <div>
            <div className="flex flex-wrap gap-2 mb-3">
              {product.tags.map((tag) => (
                <ProductTag key={tag} name={tag} size="md" />
              ))}
            </div>

            <h1 className="text-3xl font-bold text-dark-900 mb-1">{product.name}</h1>
            {(product.brand || product.year) && (
              <p className="text-dark-500 font-medium mb-4">
                {product.brand}
                {product.model && ` ${product.model}`}
                {product.year && ` · ${product.year}`}
                {' · '}
                {product.category}
              </p>
            )}

            <div className="bg-primary-50 border border-primary-200 rounded-xl p-4 mb-6">
              <div className="text-3xl font-bold text-primary-600">
                {formatPrice(product.price, product.currency)}
              </div>
              <p className="text-xs text-primary-700 mt-1">
                {isNegotiable
                  ? '* Prix indicatif : vous pouvez acheter ou négocier avec notre équipe.'
                  : '* Prix indicatif. Contactez-nous pour confirmation.'}
              </p>
            </div>

            <div className="mb-6">
              <h2 className="font-semibold text-dark-800 mb-2">Description</h2>
              <p className="text-dark-600 leading-relaxed">{product.description}</p>
            </div>

            {product.specifications && product.specifications.length > 0 && (
              <div className="mb-6">
                <h2 className="font-semibold text-dark-800 mb-3">Caractéristiques</h2>
                <div className="bg-white rounded-xl border border-dark-200 overflow-hidden">
                  {product.specifications.map((spec, i) => (
                    <div
                      key={i}
                      className={`flex justify-between items-center px-4 py-3 ${
                        i < (product.specifications?.length ?? 0) - 1
                          ? 'border-b border-dark-100'
                          : ''
                      }`}
                    >
                      <span className="text-dark-500 text-sm">{spec.label}</span>
                      <span className="font-medium text-dark-900 text-sm text-right">
                        {spec.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!isSold ? (
              <div className="flex flex-col gap-3">
                {isAccessory ? (
                  <>
                    <button
                      onClick={handleAddToCart}
                      className={`w-full flex items-center justify-center gap-2 font-semibold py-4 px-6 rounded-xl transition-colors text-base ${
                        justAdded || isInCart(product.id)
                          ? 'bg-green-100 text-green-700 border-2 border-green-300'
                          : 'bg-primary-600 hover:bg-primary-700 text-white'
                      }`}
                    >
                      {justAdded || isInCart(product.id) ? (
                        <>
                          <Check className="w-5 h-5" />
                          {justAdded ? 'Ajouté au panier !' : 'Dans le panier'}
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="w-5 h-5" />
                          Acheter
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => setNegotiationOpen(true)}
                      className="w-full flex items-center justify-center gap-2 border border-green-200 bg-green-50 hover:bg-green-100 text-green-800 font-semibold py-4 px-6 rounded-xl transition-colors text-base"
                    >
                      <MessageCircle className="w-5 h-5" />
                      Négocier le prix
                    </button>
                  </>
                ) : isNegotiable ? (
                  <>
                    <button
                      onClick={() => setNegotiationOpen(true)}
                      className="w-full btn-primary justify-center text-base py-4"
                    >
                      <MessageCircle className="w-5 h-5" />
                      Discuter avec l’administration
                    </button>
                    <button
                      onClick={handleWhatsApp}
                      className="w-full btn-whatsapp justify-center text-base py-4"
                    >
                      <MessageCircle className="w-5 h-5" />
                      Négocier sur WhatsApp
                    </button>
                  </>
                ) : (
                  <button
                    onClick={handleWhatsApp}
                    className="w-full btn-whatsapp justify-center text-base py-4"
                  >
                    <MessageCircle className="w-5 h-5" />
                    Commander sur WhatsApp
                  </button>
                )}
                <div className="flex gap-3">
                  <a
                    href={`tel:${company.phone.primary.replace(/\s/g, '')}`}
                    className="flex-1 flex items-center justify-center gap-2 border border-dark-200 hover:border-dark-400 text-dark-700 py-3 px-4 rounded-xl transition-colors text-sm font-medium"
                  >
                    <Phone className="w-4 h-4" /> {company.phone.primary}
                  </a>
                </div>
              </div>
            ) : (
              <div className="bg-dark-100 rounded-xl p-4 text-center">
                <span className="font-bold text-dark-500 text-lg">
                  {isAccessory ? 'Cet accessoire n’est plus disponible' : 'Ce véhicule a été vendu'}
                </span>
                <p className="text-dark-400 text-sm mt-1">
                  Contactez-nous pour trouver un article similaire
                </p>
                <a
                  href={`https://wa.me/${company.phone.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-whatsapp mt-3 w-full justify-center"
                >
                  <MessageCircle className="w-4 h-4" /> Contacter SAY AUTO SERVICE
                </a>
              </div>
            )}

            <p className="text-xs text-dark-400 mt-4 text-center">
              Référence produit : {product.id}
            </p>
          </div>
        </div>
      </div>
      {negotiationOpen && (
        <NegotiationDialog product={product} onClose={() => setNegotiationOpen(false)} />
      )}
    </div>
  );
}
