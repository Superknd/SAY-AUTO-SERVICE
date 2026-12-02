// ============================================================
// UTILITAIRES — SAY AUTO SERVICE
// ============================================================

/**
 * Formate un prix en FCFA avec séparateurs de milliers
 */
export function formatPrice(amount: number, currency: string = 'FCFA'): string {
  return `${new Intl.NumberFormat('fr-FR').format(amount)} ${currency}`;
}

/**
 * Génère un message WhatsApp prérempli pour un produit
 */
export function generateWhatsAppMessage(
  productName: string,
  productId: string,
  price: number,
  currency: string = 'FCFA'
): string {
  const formattedPrice = formatPrice(price, currency);
  return encodeURIComponent(
    `Bonjour SAY AUTO SERVICE, je souhaite obtenir des informations et commander le véhicule ` +
    `${productName} affiché à ${formattedPrice} (Réf: ${productId}). ` +
    `Merci de me renseigner sur sa disponibilité.`
  );
}

/**
 * Génère un message WhatsApp pour le panier complet
 */
export function generateCartWhatsAppMessage(
  items: Array<{ name: string; id: string; price: number; currency: string; quantity: number }>
): string {
  const lines = items.map(
    (item) =>
      `• ${item.name} (Réf: ${item.id}) × ${item.quantity} = ${formatPrice(item.price * item.quantity, item.currency)}`
  );
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const message =
    `Bonjour SAY AUTO SERVICE, je souhaite passer la commande suivante :\n\n` +
    lines.join('\n') +
    `\n\nTotal : ${formatPrice(total, 'FCFA')}\n\n` +
    `Merci de confirmer la disponibilité et les modalités de livraison.`;
  return encodeURIComponent(message);
}

/**
 * Ouvre WhatsApp avec un message prérempli
 */
export function openWhatsApp(phoneNumber: string, message: string): void {
  const url = `https://wa.me/${phoneNumber}?text=${message}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

/**
 * Formate une date en français
 */
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Tronque un texte à un nombre de mots donné
 */
export function truncateText(text: string, maxWords: number): string {
  const words = text.split(' ');
  if (words.length <= maxWords) return text;
  return words.slice(0, maxWords).join(' ') + '…';
}

/**
 * Vérifie si une URL d'image est valide (non vide)
 */
export function isValidImageUrl(url: string): boolean {
  return url.trim() !== '';
}

/**
 * Génère l'URL embed YouTube depuis une URL normale
 */
export function getYouTubeEmbedUrl(url: string): string {
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/);
  if (match) return `https://www.youtube.com/embed/${match[1]}`;
  return url;
}
