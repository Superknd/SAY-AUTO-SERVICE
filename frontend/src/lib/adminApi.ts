import type { NegotiationMessage, NegotiationSummary, NegotiationThread } from './api';

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1').replace(/\/+$/, '');

export interface AdminOrder {
  id: number;
  reference: string;
  created_at: string;
  status: 'pending_review' | 'confirmed' | 'in_progress' | 'delivered' | 'cancelled';
  payment_method: string;
  estimated_total: number;
  customer: {
    name: string;
    email: string;
    phone: string;
    city: string;
    address: string;
  };
  items: Array<{
    product_reference: string;
    name: string;
    quantity: number;
    unit_price: number;
  }>;
}

export interface InvoiceTax {
  label: string;
  rate: number;
}

export interface AdminInvoiceSettings {
  conditions: string;
  taxes: InvoiceTax[];
  stamp_data_url: string | null;
}

export interface AdminNegotiationSummary extends NegotiationSummary {
  customer: {
    name: string;
    email: string;
    phone: string | null;
    city: string | null;
  };
}

export interface AdminNegotiationThread extends NegotiationThread {
  customer: AdminNegotiationSummary['customer'];
}

export class AdminApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = 'AdminApiError';
  }
}

async function request<T>(path: string, token?: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('Accept', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (init.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${apiBaseUrl}${path}`, { ...init, headers });
  const body = await response.text();
  let payload: unknown;

  try {
    payload = body ? JSON.parse(body) : null;
  } catch {
    const message = response.ok
      ? 'Le serveur a renvoyé une réponse illisible.'
      : `Le serveur a renvoyé une réponse non JSON (${response.status}). Consultez les journaux Laravel.`;
    throw new AdminApiError(message, response.status);
  }

  if (!response.ok) {
    if (response.status >= 500) {
      throw new AdminApiError(`Erreur du serveur (${response.status}). Vérifiez MySQL et les journaux Laravel.`, response.status);
    }
    const message = typeof payload === 'object' && payload !== null && 'message' in payload
      ? String(payload.message)
      : `La requête a échoué (${response.status}).`;
    throw new AdminApiError(message, response.status);
  }

  return payload as T;
}

export async function loginAdmin(email: string, password: string): Promise<string> {
  const result = await request<{ token: string }>('/auth/login', undefined, {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  return result.token;
}

export function getAdminOrders(token: string): Promise<{ data: AdminOrder[] }> {
  return request('/admin/orders', token);
}

export function getAdminNegotiations(token: string): Promise<{ data: AdminNegotiationSummary[] }> {
  return request('/admin/negotiations', token);
}

export function getAdminNegotiation(
  token: string,
  id: number,
): Promise<{ data: AdminNegotiationThread }> {
  return request(`/admin/negotiations/${id}`, token);
}

export function sendAdminNegotiationMessage(
  token: string,
  id: number,
  message: { body: string; offer_price?: number },
): Promise<{ data: NegotiationMessage }> {
  return request(`/admin/negotiations/${id}/messages`, token, {
    method: 'POST',
    body: JSON.stringify(message),
  });
}

export function createAdminNegotiationPaymentRequest(
  token: string,
  negotiationId: number,
  amount: number,
): Promise<{ data: NegotiationMessage }> {
  return request(`/admin/negotiations/${negotiationId}/payment-requests`, token, {
    method: 'POST',
    body: JSON.stringify({ amount }),
  });
}

export function confirmAdminNegotiationPayment(
  token: string,
  negotiationId: number,
  paymentRequestId: number,
): Promise<{ data: NegotiationMessage }> {
  return request(`/admin/negotiations/${negotiationId}/payment-requests/${paymentRequestId}/confirm`, token, {
    method: 'POST',
    body: JSON.stringify({ confirmed: true }),
  });
}

export function updateAdminOrderStatus(
  token: string,
  orderId: number,
  status: AdminOrder['status'],
): Promise<{ data: AdminOrder }> {
  return request(`/admin/orders/${orderId}`, token, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export function getAdminInvoiceSettings(token: string): Promise<{ data: AdminInvoiceSettings }> {
  return request('/admin/invoice-settings', token);
}

export function updateAdminInvoiceSettings(
  token: string,
  settings: Pick<AdminInvoiceSettings, 'conditions' | 'taxes'>,
): Promise<{ data: AdminInvoiceSettings }> {
  return request('/admin/invoice-settings', token, {
    method: 'PUT',
    body: JSON.stringify(settings),
  });
}

export function uploadAdminInvoiceStamp(token: string, file: File): Promise<{ data: AdminInvoiceSettings }> {
  const formData = new FormData();
  formData.append('stamp', file);

  return request('/admin/invoice-settings/stamp', token, {
    method: 'POST',
    body: formData,
  });
}

export function deleteAdminInvoiceStamp(token: string): Promise<{ data: AdminInvoiceSettings }> {
  return request('/admin/invoice-settings/stamp', token, { method: 'DELETE' });
}

export function logoutAdmin(token: string): Promise<void> {
  return request('/admin/auth/logout', token, { method: 'POST' });
}
