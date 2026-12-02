import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MessageCircle, Send, X } from 'lucide-react';
import { Product } from '../../types';
import { company } from '../../data/company';
import { useAuth } from '../../contexts/AuthContext';
import { createNegotiation, NegotiationStart, pendingNegotiationStorageKey } from '../../lib/api';
import { formatPrice, openWhatsApp } from '../../utils';
import './negotiation.css';

interface NegotiationDialogProps {
  product: Product;
  onClose: () => void;
}

export function NegotiationDialog({ product, onClose }: NegotiationDialogProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [message, setMessage] = useState('');
  const [offerPrice, setOfferPrice] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const isAccessory = product.category === 'Accessoires automobiles';
  const itemLabel = isAccessory ? 'cet accessoire' : 'ce véhicule';

  const negotiationDraft = (): NegotiationStart => ({
    product_reference: product.id,
    product_name: product.name,
    product_price: product.price,
    body: message.trim(),
    ...(offerPrice ? { offer_price: Number(offerPrice) } : {}),
  });

  const sendMessage = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedMessage = message.trim();
    if (!trimmedMessage) return;
    setError('');

    const draft = negotiationDraft();
    if (!user) {
      sessionStorage.setItem(pendingNegotiationStorageKey, JSON.stringify(draft));
      onClose();
      navigate('/connexion?redirect=messagerie');
      return;
    }

    setSending(true);
    try {
      const { data } = await createNegotiation(user, draft);
      onClose();
      navigate(`/messagerie?conversation=${data.id}`);
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : 'Impossible d’envoyer votre demande.');
    } finally {
      setSending(false);
    }
  };

  const contactWhatsApp = () => {
    const text = [
      `Bonjour SAY AUTO SERVICE, je souhaite discuter du prix de ${itemLabel} :`,
      `${product.name} (Réf. ${product.id})`,
      `Prix affiché : ${formatPrice(product.price, product.currency)}.`,
      message.trim() ? `\nMon message : ${message.trim()}` : '',
      offerPrice ? `Ma proposition : ${formatPrice(Number(offerPrice), product.currency)}.` : '',
    ].filter(Boolean).join('\n');

    openWhatsApp(company.phone.whatsapp, encodeURIComponent(text));
  };

  return (
    <div
      className="negotiation-overlay"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="negotiation-dialog" role="dialog" aria-modal="true" aria-labelledby="negotiation-title">
        <div className="negotiation-pattern" />
        <header className="negotiation-header">
          <div className="negotiation-header-brand">
            <span className="negotiation-brand-icon"><MessageCircle size={18} /></span>
            <div><strong>Échange avec SAY AUTO</strong><small>Demande de négociation</small></div>
          </div>
          <button type="button" onClick={onClose} aria-label="Fermer"><X size={19} /></button>
        </header>

        <div className="negotiation-product">
          <img src={product.images[0] || '/images/logo/placeholder.svg'} alt="" />
          <div>
            <span>DISCUSSION SUR LE PRIX</span>
            <h2 id="negotiation-title">{product.name}</h2>
            <strong>{formatPrice(product.price, product.currency)}</strong>
          </div>
        </div>

        <div className="negotiation-info">
          <MessageCircle size={17} />
          <p>Envoyez votre message à l’administration. Vous pourrez suivre la réponse dans votre messagerie.</p>
        </div>

        <form className="negotiation-compose" onSubmit={sendMessage}>
          <label className="sr-only" htmlFor="negotiation-message">Votre message à l’administration</label>
          <textarea
            id="negotiation-message"
            rows={2}
            maxLength={2000}
            required
            placeholder="Présentez votre proposition ou posez votre question…"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
          <label className="negotiation-offer">
            Proposition de prix (FCFA), facultative
            <input type="number" min="1" max="1000000000" value={offerPrice} onChange={(event) => setOfferPrice(event.target.value)} />
          </label>
          {error && <p className="negotiation-error" role="alert">{error}</p>}
          {!user && (
            <p className="negotiation-login-note">
              Connectez-vous pour envoyer votre demande. Votre message sera conservé pendant la connexion.
            </p>
          )}
          <button className="negotiation-send" type="submit" disabled={!message.trim() || sending}>
            <Send size={16} />{sending ? 'Envoi…' : user ? 'Envoyer à l’administration' : 'Se connecter et envoyer'}
          </button>
        </form>

        <footer className="negotiation-footer">
          <span>Vous préférez WhatsApp ?</span>
          <button type="button" className="negotiation-whatsapp" onClick={contactWhatsApp}>
            <MessageCircle size={17} /> Continuer sur WhatsApp
          </button>
          {!user && <Link to="/inscription?redirect=messagerie" onClick={onClose}>Créer un compte</Link>}
        </footer>
      </section>
    </div>
  );
}
