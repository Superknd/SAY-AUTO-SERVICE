import type { User } from '@firebase/auth';
import type { PaymentMethod } from '../types';

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1').replace(/\/+$/, '');

export interface CustomerProfile {
  id: number;
  name: string;
  email: string;
  phone: string;
  city: string;
  address: string;
}

export interface CustomerOrder {
  reference: string;
  created_at: string;
  status: string;
  payment_method: string;
  estimated_total: number;
  items: Array<{
    product_reference: string;
    name: string;
    quantity: number;
    unit_price: number;
  }>;
}

export interface NewOrder {
  customer: {
    name: string;
    phone: string;
    city: string;
    address: string;
  };
  payment_method: string;
  payment_phone?: string;
  items: Array<{
    product_reference: string;
    name: string;
    quantity: number;
    unit_price: number;
  }>;
}

export interface NegotiatedPaymentOrder {
  customer: NewOrder['customer'];
  payment_method: PaymentMethod;
  payment_phone?: string;
}

export interface ApiOrder {
  reference: string;
  created_at: string;
  status: string;
  payment_method: string;
  estimated_total: number;
  items: NewOrder['items'];
}

export interface NegotiationStart {
  product_reference: string;
  product_name: string;
  product_price: number;
  body: string;
  offer_price?: number;
}

export interface NegotiationMessage {
  id: number;
  sender_is_admin: boolean;
  sender_name: string;
  body: string;
  offer_price: number | null;
  payment_request: NegotiationPaymentRequest | null;
  payment_receipt: NegotiationPaymentReceipt | null;
  created_at: string;
}

export interface NegotiationPaymentRequest {
  id: number;
  amount: number;
  status: 'pending' | 'order_created' | 'cancelled' | 'paid';
  order_reference: string | null;
}

export interface NegotiationPaymentReceipt {
  receipt_reference: string;
  paid_at: string;
  amount: number;
  payment_method: string;
  order_reference: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  customer_city: string;
  items: Array<{
    name: string;
    quantity: number;
    unit_price: number;
  }>;
}

export interface NegotiationSummary {
  id: number;
  product_reference: string;
  product_name: string;
  product_price: number;
  last_message_at: string;
  created_at: string;
  last_message: NegotiationMessage | null;
}

export interface NegotiationThread extends NegotiationSummary {
  messages: NegotiationMessage[];
}

export const pendingNegotiationStorageKey = 'say-auto-pending-negotiation';

export function getNegotiations(user: User): Promise<{ data: NegotiationSummary[] }> {
  return apiRequest('/negotiations', user);
}

export function createNegotiation(
  user: User,
  negotiation: NegotiationStart,
): Promise<{ data: NegotiationThread }> {
  return apiRequest('/negotiations', user, {
    method: 'POST',
    body: JSON.stringify(negotiation),
  });
}

export function getNegotiation(user: User, id: number): Promise<{ data: NegotiationThread }> {
  return apiRequest(`/negotiations/${id}`, user);
}

export function sendNegotiationMessage(
  user: User,
  id: number,
  message: Pick<NegotiationStart, 'body' | 'offer_price'>,
): Promise<{ data: NegotiationMessage }> {
  return apiRequest(`/negotiations/${id}/messages`, user, {
    method: 'POST',
    body: JSON.stringify(message),
  });
}

export function createNegotiationPaymentOrder(
  user: User,
  negotiationId: number,
  paymentRequestId: number,
  order: NegotiatedPaymentOrder,
): Promise<{ data: ApiOrder }> {
  return apiRequest(
    `/negotiations/${negotiationId}/payment-requests/${paymentRequestId}/order`,
    user,
    {
      method: 'POST',
      body: JSON.stringify(order),
    },
  );
}

export async function apiRequest<T>(
  path: string,
  user: User,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${await user.getIdToken()}`);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${apiBaseUrl}${path}`, { ...init, headers });
  const responseText = await response.text();
  let payload: unknown = null;

  if (responseText) {
    try {
      payload = JSON.parse(responseText);
    } catch {
      throw new Error('Le serveur a renvoyé une réponse illisible.');
    }
  }

  if (!response.ok) {
    const message = typeof payload === 'object' && payload !== null && 'message' in payload
      ? String(payload.message)
      : `La requête a échoué (${response.status}).`;
    throw new Error(message);
  }

  return payload as T;
}
