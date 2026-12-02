import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CreditCard,
  LockKeyhole,
  MapPin,
  Printer,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import { CartItem, DemoOrder, PaymentMethod } from '../../types';
import { company } from '../../data/company';
import { paymentMethods } from './paymentMethods';
import { formatPrice } from '../../utils';
import type { User } from '@firebase/auth';
import { apiRequest, ApiOrder, CustomerProfile } from '../../lib/api';
import './checkout.css';

interface CheckoutDialogProps {
  cartItems: CartItem[];
  onClose: () => void;
  onOrderCreated: (order: DemoOrder) => void;
  user: User;
}

export function CheckoutDialog({ cartItems, onClose, onOrderCreated, user }: CheckoutDialogProps) {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | ''>('');
  const [customer, setCustomer] = useState({ name: user.displayName || '', phone: '', city: '', address: '' });
  const [paymentPhone, setPaymentPhone] = useState('');
  const [cardBrand, setCardBrand] = useState('visa');
  const [error, setError] = useState('');
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState<DemoOrder | null>(null);

  const total = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [cartItems],
  );

  useEffect(() => {
    let active = true;
    apiRequest<{ data: CustomerProfile }>('/profile', user)
      .then(({ data }) => {
        if (!active) return;
        setCustomer((current) => ({
          name: user.displayName || data.name || current.name,
          phone: data.phone || current.phone,
          city: data.city || current.city,
          address: data.address || current.address,
        }));
        setPaymentPhone(data.phone || '');
      })
      .catch((profileError: unknown) => {
        if (active) setError(profileError instanceof Error ? profileError.message : 'Impossible de charger votre profil.');
      })
      .finally(() => {
        if (active) setLoadingProfile(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const submitOrder = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!paymentMethod) {
      setError('Choisissez un moyen de paiement pour continuer.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const result = await apiRequest<{ data: ApiOrder }>('/orders', user, {
        method: 'POST',
        body: JSON.stringify({
          customer,
          payment_method: paymentMethod,
          ...(paymentMethod === 'card' ? {} : { payment_phone: paymentPhone }),
          items: cartItems.map((item) => ({
            product_reference: item.product.id,
            name: item.product.name,
            quantity: item.quantity,
            unit_price: item.product.price,
          })),
        }),
      });

      const createdOrder: DemoOrder = {
        reference: result.data.reference,
        createdAt: result.data.created_at,
        customer,
        items: cartItems.map((item) => ({ ...item })),
        total: result.data.estimated_total,
        paymentMethod,
      };

      setOrder(createdOrder);
      onOrderCreated(createdOrder);
    } catch (orderError) {
      setError(orderError instanceof Error ? orderError.message : 'Impossible d’enregistrer la commande.');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedMethod = paymentMethods.find((method) => method.id === order?.paymentMethod);

  return (
    <div className="checkout-overlay" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      {!order ? (
        <section className="checkout-panel" role="dialog" aria-modal="true" aria-labelledby="checkout-title">
          <div className="checkout-pattern" />
          <header className="checkout-header">
            <div className="checkout-brand">
              <img src="/images/logo/logo.png" alt="" />
              <div><strong>SAY AUTO SERVICE</strong><span>Votre confiance, notre engagement</span></div>
            </div>
            <button type="button" className="checkout-close" onClick={onClose} aria-label="Fermer"><X size={20} /></button>
          </header>

          <div className="checkout-body">
            <div className="checkout-heading">
              <span className="checkout-eyebrow">COMMANDE ACCESSOIRES</span>
              <h2 id="checkout-title">Finaliser ma commande</h2>
              <p>Vos coordonnées de compte sont préremplies. Choisissez un moyen de paiement.</p>
            </div>

            <div className="checkout-demo-notice">
              <ShieldCheck size={19} />
              <p><strong>Demande enregistrée en attente de confirmation — aucun paiement ne sera effectué.</strong><br />Les agrégateurs ne sont pas encore connectés. N’indiquez jamais de numéro de carte, CVV, PIN ou code OTP ici.</p>
            </div>

            <form onSubmit={submitOrder}>
              <div className="checkout-section-title"><span>01</span><h3>Vos coordonnées</h3></div>
              <div className="checkout-fields">
                <label className="checkout-field checkout-field-wide">
                  Nom complet
                  <input
                    autoComplete="name"
                    required
                    maxLength={100}
                    value={customer.name}
                    onChange={(event) => setCustomer({ ...customer, name: event.target.value })}
                    placeholder="Ex. Aïcha Sawadogo"
                  />
                </label>
                <label className="checkout-field">
                  Téléphone
                  <input
                    type="tel"
                    autoComplete="tel"
                    required
                    maxLength={30}
                    value={customer.phone}
                    onChange={(event) => setCustomer({ ...customer, phone: event.target.value })}
                    placeholder="+226 70 00 00 00"
                  />
                </label>
                <label className="checkout-field">
                  Ville / commune
                  <span className="checkout-input-icon"><MapPin size={15} /></span>
                  <input
                    autoComplete="address-level2"
                    required
                    maxLength={80}
                    value={customer.city}
                    onChange={(event) => setCustomer({ ...customer, city: event.target.value })}
                    placeholder="Ouagadougou"
                  />
                </label>
                <label className="checkout-field checkout-field-wide">
                  Adresse de livraison (facultative)
                  <input
                    autoComplete="street-address"
                    maxLength={180}
                    value={customer.address}
                    onChange={(event) => setCustomer({ ...customer, address: event.target.value })}
                    placeholder="Quartier, rue ou repère"
                  />
                </label>
              </div>

              <div className="checkout-section-title checkout-payment-title"><span>02</span><h3>Moyen de paiement</h3></div>
              <div className="checkout-methods">
                {paymentMethods.map((method) => (
                  <label
                    key={method.id}
                    className={`checkout-method ${paymentMethod === method.id ? 'checkout-method-selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="payment-method"
                      value={method.id}
                      checked={paymentMethod === method.id}
                      onChange={() => {
                        setPaymentMethod(method.id);
                        setError('');
                      }}
                    />
                    <span className={`checkout-method-mark ${method.className}`}>{method.mark}</span>
                    <span className="checkout-method-copy"><strong>{method.label}</strong><small>{method.hint}</small></span>
                    <span className="checkout-radio" />
                  </label>
                ))}
              </div>

              {paymentMethod === 'card' && (
                <div className="checkout-payment-form" aria-live="polite">
                  <div className="checkout-payment-form-heading">
                    <CreditCard size={17} />
                    <div><strong>Carte bancaire</strong><span>Informations de facturation uniquement</span></div>
                  </div>
                  <div className="checkout-fields">
                    <label className="checkout-field">
                      Titulaire de la commande
                      <input value={customer.name} readOnly />
                    </label>
                    <label className="checkout-field">
                      Type de carte envisagé
                      <select value={cardBrand} onChange={(event) => setCardBrand(event.target.value)}>
                        <option value="visa">Visa</option>
                        <option value="mastercard">Mastercard</option>
                      </select>
                    </label>
                    <label className="checkout-field checkout-field-wide">
                      Adresse e-mail de reçu
                      <input type="email" value={user.email || ''} readOnly />
                    </label>
                  </div>
                  <p className="checkout-provider-hint">Le numéro, la date d’expiration et le cryptogramme seront saisis uniquement sur la page sécurisée de l’agrégateur lorsqu’il sera intégré.</p>
                </div>
              )}

              {paymentMethod && paymentMethod !== 'card' && (
                <div className="checkout-payment-form" aria-live="polite">
                  <div className="checkout-payment-form-heading">
                    <Smartphone size={17} />
                    <div>
                      <strong>{paymentMethods.find((method) => method.id === paymentMethod)?.label}</strong>
                      <span>Coordonnées du portefeuille mobile</span>
                    </div>
                  </div>
                  <label className="checkout-field">
                    Numéro du compte mobile à débiter
                    <input
                      type="tel"
                      autoComplete="tel"
                      required
                      maxLength={30}
                      value={paymentPhone}
                      onChange={(event) => setPaymentPhone(event.target.value)}
                      placeholder="+226 70 00 00 00"
                    />
                  </label>
                  <p className="checkout-provider-hint">Un futur agrégateur demandera la confirmation sur votre téléphone. Aucun PIN ni code reçu par SMS ne doit être saisi sur ce site.</p>
                </div>
              )}

              {error && <p className="checkout-error" role="alert">{error}</p>}

              <div className="checkout-summary">
                <div><span>{cartItems.reduce((sum, item) => sum + item.quantity, 0)} article(s)</span><strong>{formatPrice(total)}</strong></div>
                <div className="checkout-total"><span>Total estimatif</span><strong>{formatPrice(total)}</strong></div>
              </div>

              <button type="submit" className="checkout-submit" disabled={submitting || loadingProfile}>
                <LockKeyhole size={17} /> {submitting ? 'Enregistrement…' : 'Enregistrer la demande de commande'}
              </button>
              <p className="checkout-privacy"><ShieldCheck size={14} /> Aucune donnée bancaire, PIN ou code secret n’est demandé ou enregistré.</p>
            </form>

            <button type="button" className="checkout-back" onClick={onClose}><ArrowLeft size={15} /> Retour au panier</button>
          </div>
        </section>
      ) : (
        <section className="checkout-confirmation" role="dialog" aria-modal="true" aria-labelledby="receipt-title">
          <div className="checkout-confirmation-actions checkout-no-print">
            <span>Confirmation générée</span>
            <button type="button" className="checkout-close" onClick={onClose} aria-label="Fermer"><X size={20} /></button>
          </div>
          <article className="order-document" id="say-auto-order-document">
            <div className="checkout-pattern" />
            <header className="order-document-header">
              <div className="checkout-brand">
                <img src="/images/logo/logo.png" alt="" />
                <div><strong>SAY AUTO SERVICE</strong><span>Burkina Faso · Vente & accessoires automobiles</span></div>
              </div>
              <div className="order-document-label">
                <span>BON DE COMMANDE</span>
                <strong>PROVISOIRE</strong>
              </div>
            </header>

            <div className="order-document-body">
              <div className="order-document-title">
                <div>
                  <span className="checkout-eyebrow">MERCI POUR VOTRE CONFIANCE</span>
                  <h1 id="receipt-title">Confirmation de commande</h1>
                </div>
                <span className="order-status"><span /> En attente de confirmation</span>
              </div>

              <div className="order-reference-grid">
                <div><small>RÉFÉRENCE</small><strong>{order.reference}</strong></div>
                <div><small>DATE</small><strong>{new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeStyle: 'short' }).format(new Date(order.createdAt))}</strong></div>
              </div>

              <div className="order-customer">
                <div><small>CLIENT</small><strong>{order.customer.name}</strong></div>
                <div><small>TÉLÉPHONE</small><strong>{order.customer.phone}</strong></div>
                <div><small>VILLE / COMMUNE</small><strong>{order.customer.city}</strong></div>
              </div>

              <table className="order-items">
                <thead><tr><th>ARTICLE</th><th>QTÉ</th><th>PRIX</th><th>TOTAL</th></tr></thead>
                <tbody>
                  {order.items.map((item) => (
                    <tr key={item.product.id}>
                      <td><strong>{item.product.name}</strong><small>Réf. {item.product.id}</small></td>
                      <td>{item.quantity}</td>
                      <td>{formatPrice(item.product.price)}</td>
                      <td>{formatPrice(item.product.price * item.quantity)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="order-totals">
                <div><span>Moyen choisi</span><strong>{selectedMethod?.label}</strong></div>
                <div className="order-grand-total"><span>Total estimatif</span><strong>{formatPrice(order.total)}</strong></div>
              </div>

              <div className="order-payment-note">
                {order.paymentMethod === 'card' ? <CreditCard size={17} /> : <Smartphone size={17} />}
                <p><strong>Prochaine étape</strong><br />La demande est enregistrée dans votre espace client. Le paiement par {selectedMethod?.label} attend l’intégration de l’agrégateur ; aucun débit n’a été réalisé.</p>
              </div>

              <div className="order-document-disclaimer">
                <strong>Bon de commande provisoire — ne vaut ni facture ni preuve de paiement.</strong>
                <span>Montant estimatif à confirmer par SAY AUTO SERVICE. Aucun paiement n’a été transmis ou encaissé.</span>
              </div>

              <footer className="order-document-footer">
                <span>Une question ? Contactez-nous sur WhatsApp</span>
                <strong>{company.phone.whatsapp}</strong>
              </footer>
            </div>
          </article>
          <div className="order-actions checkout-no-print">
            <button type="button" className="checkout-print-button" onClick={() => window.print()}><Printer size={17} /> Imprimer / enregistrer en PDF</button>
            <button type="button" className="checkout-finish-button" onClick={onClose}><Check size={17} /> Terminer</button>
          </div>
        </section>
      )}
    </div>
  );
}
