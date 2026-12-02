import React from 'react';
import { X, Trash2, Plus, Minus, ShoppingBag, MessageCircle, CreditCard } from 'lucide-react';
import { CartItem } from '../../types';
import { ImageWithFallback } from '../ui/ImageWithFallback';
import { formatPrice, generateCartWhatsAppMessage, openWhatsApp } from '../../utils';
import { company } from '../../data/company';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  totalPrice: number;
  onRemove: (productId: string) => void;
  onUpdateQuantity: (productId: string, qty: number) => void;
  onClear: () => void;
  onCheckout: () => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  totalPrice,
  onRemove,
  onUpdateQuantity,
  onClear,
  onCheckout,
}: CartDrawerProps) {
  const handleWhatsAppOrder = () => {
    if (cartItems.length === 0) return;
    const items = cartItems.map((item) => ({
      name: item.product.name,
      id: item.product.id,
      price: item.product.price,
      currency: item.product.currency,
      quantity: item.quantity,
    }));
    const msg = generateCartWhatsAppMessage(items);
    openWhatsApp(company.phone.whatsapp, msg);
  };

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-white z-50 shadow-2xl flex flex-col transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-dark-200">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-primary-600" />
            <h2 className="font-bold text-dark-900 text-lg">Mon panier</h2>
            {cartItems.length > 0 && (
              <span className="bg-primary-100 text-primary-700 text-xs font-bold px-2 py-0.5 rounded-full">
                {cartItems.reduce((s, i) => s + i.quantity, 0)}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-dark-100 rounded-lg transition-colors"
            aria-label="Fermer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contenu */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {cartItems.length === 0 ? (
            <div className="text-center py-16">
              <ShoppingBag className="w-16 h-16 text-dark-200 mx-auto mb-4" />
              <p className="text-dark-500 font-medium">Votre panier est vide</p>
              <p className="text-dark-400 text-sm mt-1">Parcourez notre catalogue pour ajouter des produits</p>
            </div>
          ) : (
            <div className="space-y-4">
              {cartItems.map((item) => (
                <div key={item.product.id} className="flex gap-3 p-3 border border-dark-200 rounded-xl">
                  <ImageWithFallback
                    src={item.product.images[0] || ''}
                    alt={item.product.name}
                    className="w-20 h-20 object-cover rounded-lg flex-shrink-0"
                    fallbackClassName="w-20 h-20 rounded-lg flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-dark-900 text-sm truncate">
                      {item.product.name}
                    </h3>
                    <p className="text-xs text-dark-500 mb-2">Réf: {item.product.id}</p>
                    <p className="text-primary-600 font-bold text-sm">
                      {formatPrice(item.product.price * item.quantity, item.product.currency)}
                    </p>

                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-1 border border-dark-200 rounded-lg overflow-hidden">
                        <button
                          onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                          className="p-1.5 hover:bg-dark-100 transition-colors"
                          aria-label="Diminuer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-3 text-sm font-medium min-w-[32px] text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                          className="p-1.5 hover:bg-dark-100 transition-colors"
                          aria-label="Augmenter"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button
                        onClick={() => onRemove(item.product.id)}
                        className="text-dark-400 hover:text-red-500 transition-colors p-1.5"
                        aria-label="Supprimer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {cartItems.length > 0 && (
          <div className="border-t border-dark-200 px-6 py-4 space-y-3">
            <div className="flex justify-between items-center">
              <span className="font-semibold text-dark-700">Total estimé</span>
              <span className="font-bold text-xl text-primary-600">
                {formatPrice(totalPrice, 'FCFA')}
              </span>
            </div>
            <p className="text-xs text-dark-400">
              * Connexion requise. La demande sera enregistrée dans votre compte ; aucun paiement ne sera débité.
            </p>
            <button
              onClick={onCheckout}
              className="w-full btn-primary justify-center"
            >
              <CreditCard className="w-5 h-5" />
              Choisir mon moyen de paiement
            </button>
            <p className="text-[11px] text-center text-dark-400">
              Carte bancaire, Moov Money, Orange Money ou Telecel Money
            </p>
            <button
              onClick={handleWhatsAppOrder}
              className="w-full btn-whatsapp justify-center text-sm py-3"
            >
              <MessageCircle className="w-5 h-5" />
              Demander confirmation sur WhatsApp
            </button>
            <button
              onClick={onClear}
              className="w-full text-sm text-dark-500 hover:text-red-500 transition-colors py-2 text-center"
            >
              Vider le panier
            </button>
          </div>
        )}
      </div>
    </>
  );
}
