import type { PaymentMethod } from '../../types';

export const paymentMethods: {
  id: PaymentMethod;
  label: string;
  hint: string;
  mark: string;
  className: string;
}[] = [
  { id: 'card', label: 'Carte bancaire', hint: 'Visa · Mastercard', mark: 'CB', className: 'checkout-method-card' },
  { id: 'moov_money', label: 'Moov Money', hint: 'Paiement mobile', mark: 'M', className: 'checkout-method-moov' },
  { id: 'orange_money', label: 'Orange Money', hint: 'Paiement mobile', mark: 'O', className: 'checkout-method-orange' },
  { id: 'telecel_money', label: 'Telecel Money', hint: 'Paiement mobile', mark: 'T', className: 'checkout-method-telecel' },
];
