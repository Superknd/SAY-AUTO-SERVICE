import type { jsPDF } from 'jspdf';
import type { AdminInvoiceSettings, AdminOrder } from './adminApi';

const money = (amount: number) => new Intl.NumberFormat('fr-FR').format(amount);

const paymentLabels: Record<string, string> = {
  card: 'Carte bancaire',
  moov_money: 'Moov Money',
  orange_money: 'Orange Money',
  telecel_money: 'Telecel Money',
};

export async function optimizeDocumentImageData(url: string, maxDimension: number, background?: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Impossible de charger une image pour le document.');
  const image = await createImageBitmap(await response.blob());
  const scale = Math.min(1, maxDimension / image.width, maxDimension / image.height);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext('2d');

  if (!context) {
    image.close();
    throw new Error('Impossible de préparer une image pour le document.');
  }
  if (background) {
    context.fillStyle = background;
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();

  return background ? canvas.toDataURL('image/jpeg', 0.88) : canvas.toDataURL('image/png');
}

export async function buildInvoicePdf(order: AdminOrder, settings: AdminInvoiceSettings): Promise<jsPDF> {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
  ]);
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = 210;
  const margin = 14;
  const totalBeforeTax = order.items.reduce((total, item) => total + item.quantity * item.unit_price, 0);
  const taxRows = settings.taxes.map((tax) => ({
    label: tax.label,
    amount: Math.round(totalBeforeTax * tax.rate / 100),
  }));
  const totalWithTax = totalBeforeTax + taxRows.reduce((total, tax) => total + tax.amount, 0);
  const invoiceReference = `SAS-${new Date(order.created_at).getFullYear()}-${String(order.id).padStart(4, '0')}`;
  const isPending = order.status === 'pending_review';
  const invoiceDate = new Date().toLocaleDateString('fr-FR');
  const dueDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('fr-FR');
  const logo = await optimizeDocumentImageData('/images/logo/logo.png', 720, '#07376e');

  pdf.setFillColor(7, 55, 110);
  pdf.rect(0, 0, pageWidth, 43, 'F');
  pdf.addImage(logo, 'JPEG', margin, 7, 32, 27);
  pdf.setTextColor(255, 255, 255);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(19);
  pdf.text('SAY AUTO SERVICE', 54, 15);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(9);
  pdf.text('Vente · Importation · Exportation automobile', 54, 22);
  pdf.text('Ouagadougou, Burkina Faso · +226 76 93 94 96', 54, 29);
  pdf.text('WhatsApp : +226 76 93 94 96', 54, 35);

  pdf.setFillColor(231, 242, 255);
  pdf.roundedRect(margin, 51, pageWidth - margin * 2, 34, 3, 3, 'F');
  pdf.setTextColor(7, 55, 110);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(14);
  pdf.text(isPending ? 'FACTURE PRO FORMA' : 'FACTURE', margin + 5, 60);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);
  pdf.text('Véhicules & accessoires automobiles', margin + 5, 66);
  pdf.setFont('helvetica', 'bold');
  pdf.text(`N° Facture : ${invoiceReference}`, 112, 59);
  pdf.setFont('helvetica', 'normal');
  pdf.text(`N° Commande : ${order.reference}`, 112, 66);
  pdf.text(`Émise le : ${invoiceDate}    Échéance : ${dueDate}`, 112, 73);

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(10);
  pdf.text('CLIENT', margin, 97);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(9);
  const location = [order.customer.city, order.customer.address].filter(Boolean).join(', ') || 'Ouagadougou, Burkina Faso';
  pdf.text(`Nom : ${order.customer.name}`, margin, 104);
  pdf.text(`Téléphone : ${order.customer.phone || '—'}`, margin, 110);
  pdf.text(`E-mail : ${order.customer.email}`, margin, 116);
  pdf.text(`Localité : ${location}`, margin, 122, { maxWidth: pageWidth - margin * 2 });

  autoTable(pdf, {
    startY: 130,
    margin: { left: margin, right: margin, bottom: 18 },
    head: [['#', 'Désignation', 'Quantité', 'Prix unitaire (FCFA)', 'Montant (FCFA)']],
    body: order.items.map((item, index) => [
      String(index + 1),
      item.name,
      String(item.quantity),
      money(item.unit_price),
      money(item.quantity * item.unit_price),
    ]),
    theme: 'grid',
    styles: { font: 'helvetica', fontSize: 8, cellPadding: 2.5, textColor: [23, 45, 72], lineColor: [213, 222, 234] },
    headStyles: { fillColor: [7, 55, 110], textColor: [255, 255, 255], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [237, 245, 255] },
    columnStyles: { 0: { cellWidth: 9 }, 2: { cellWidth: 19, halign: 'center' }, 3: { cellWidth: 34, halign: 'right' }, 4: { cellWidth: 34, halign: 'right' } },
  });

  const tableEndY = (pdf as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 140;
  const conditions = settings.conditions.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const wrappedConditions = conditions.flatMap((line) => pdf.splitTextToSize(`• ${line}`, 86));
  const conditionsHeight = Math.max(12, wrappedConditions.length * 4.5);
  const taxLabelLines = settings.taxes.map((tax) => pdf.splitTextToSize(`${tax.label} (${tax.rate} %) :`, 45));
  const taxRowHeights = taxLabelLines.map((lines) => Math.max(7, lines.length * 5));
  const totalsHeight = 17 + taxRowHeights.reduce((total, height) => total + height, 0);
  const conditionsBoxHeight = Math.max(conditionsHeight + 26, 34);
  let summaryY = tableEndY + 10;

  if (summaryY + Math.max(conditionsBoxHeight, totalsHeight) + 48 > 276) {
    pdf.addPage();
    summaryY = 18;
  }

  pdf.setFillColor(232, 242, 255);
  pdf.roundedRect(margin, summaryY, 92, conditionsBoxHeight, 2, 2, 'F');
  pdf.setTextColor(11, 55, 108);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(9);
  pdf.text('CONDITIONS DE VENTE', margin + 4, summaryY + 7);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);
  if (wrappedConditions.length) pdf.text(wrappedConditions, margin + 4, summaryY + 14);
  pdf.text(`Paiement : ${paymentLabels[order.payment_method] ?? order.payment_method}`, margin + 4, summaryY + Math.max(conditionsHeight + 20, 26));

  const totalsX = 113;
  const totalsWidth = 83;
  let totalsY = summaryY;
  pdf.setFillColor(207, 229, 255);
  pdf.roundedRect(totalsX, totalsY, totalsWidth, totalsHeight, 2, 2, 'F');
  pdf.setTextColor(23, 45, 72);
  pdf.setFontSize(8);
  pdf.setFont('helvetica', 'normal');
  pdf.text('Total HT :', totalsX + 4, totalsY + 7);
  pdf.text(`${money(totalBeforeTax)} FCFA`, totalsX + totalsWidth - 4, totalsY + 7, { align: 'right' });
  totalsY += 7;
  taxRows.forEach((tax, index) => {
    pdf.text(taxLabelLines[index], totalsX + 4, totalsY + 5);
    pdf.text(`${money(tax.amount)} FCFA`, totalsX + totalsWidth - 4, totalsY + 5, { align: 'right' });
    totalsY += taxRowHeights[index];
  });
  pdf.setFillColor(7, 55, 110);
  pdf.roundedRect(totalsX, totalsY, totalsWidth, 10, 2, 2, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(9);
  pdf.text('Total TTC :', totalsX + 4, totalsY + 6.5);
  pdf.text(`${money(totalWithTax)} FCFA`, totalsX + totalsWidth - 4, totalsY + 6.5, { align: 'right' });

  let signatureY = summaryY + Math.max(conditionsBoxHeight, totalsHeight) + 10;
  if (signatureY + 36 > 281) {
    pdf.addPage();
    signatureY = 20;
  }
  if (settings.stamp_data_url) {
    const stamp = await optimizeDocumentImageData(settings.stamp_data_url, 500);
    pdf.addImage(stamp, 'PNG', margin, signatureY, 30, 30);
  }
  pdf.setTextColor(16, 43, 75);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(9);
  pdf.text('La Direction Générale', 160, signatureY + 8, { align: 'center' });
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7);
  pdf.text('SAY AUTO SERVICE · Ouagadougou', 160, signatureY + 14, { align: 'center' });
  pdf.setDrawColor(170, 190, 210);
  pdf.line(140, signatureY + 27, 194, signatureY + 27);

  if (isPending) {
    pdf.setTextColor(119, 74, 5);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8);
    pdf.text('Pro forma : sous réserve de confirmation de la commande et du prix final. Aucun paiement reçu.', margin, 287, { maxWidth: pageWidth - margin * 2 });
  }

  return pdf;
}

export async function downloadInvoicePdf(order: AdminOrder, settings: AdminInvoiceSettings): Promise<void> {
  const pdf = await buildInvoicePdf(order, settings);
  const safeReference = order.reference.replace(/[^a-zA-Z0-9_-]/g, '_');
  pdf.save(`Facture_${safeReference}.pdf`);
}
