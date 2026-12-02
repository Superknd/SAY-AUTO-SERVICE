import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CarFront,
  Check,
  ChevronDown,
  Download,
  Eye,
  FileText,
  Globe2,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  Package,
  Plus,
  Search,
  Settings,
  ShoppingBag,
  SlidersHorizontal,
  Upload,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { getNewsItems, saveNewsItems } from '../data/news';
import { getProducts, saveProducts } from '../data/products';
import { NewsCategory, NewsItem, Product, ProductAvailability, ProductCategory } from '../types';
import {
  AdminApiError,
  AdminInvoiceSettings,
  AdminOrder,
  deleteAdminInvoiceStamp,
  getAdminInvoiceSettings,
  getAdminOrders,
  logoutAdmin,
  updateAdminInvoiceSettings,
  updateAdminOrderStatus,
  uploadAdminInvoiceStamp,
} from '../lib/adminApi';
import { downloadInvoicePdf } from '../lib/invoicePdf';
import { AdminLogin } from './AdminLogin';
import { InvoicePreview } from './InvoicePreview';
import { AdminNegotiationPanel } from '../components/negotiation/AdminNegotiationPanel';
import './admin.css';

type AdminSection = 'overview' | 'products' | 'orders' | 'negotiations' | 'invoices' | 'customers' | 'traffic' | 'content' | 'settings';
type ProductDraft = Pick<Product, 'name' | 'brand' | 'category' | 'price' | 'availability' | 'description' | 'priceNegotiable'> & {
  year: string;
  image: string;
};
type NewsDraft = Pick<NewsItem, 'title' | 'category' | 'description'> & { coverImage: string };

const navigation: { id: AdminSection; label: string; icon: React.ElementType }[] = [
  { id: 'overview', label: 'Vue d’ensemble', icon: LayoutDashboard },
  { id: 'products', label: 'Produits', icon: Package },
  { id: 'orders', label: 'Commandes', icon: ShoppingBag },
  { id: 'negotiations', label: 'Messagerie', icon: MessageCircle },
  { id: 'invoices', label: 'Factures', icon: FileText },
  { id: 'customers', label: 'Clients', icon: Users },
  { id: 'traffic', label: 'Trafic & analytics', icon: Activity },
  { id: 'content', label: 'Contenu du site', icon: FileText },
  { id: 'settings', label: 'Paramètres', icon: Settings },
];

type AdminCustomer = { name: string; email: string; city: string; orders: number; joined: string; initials: string };

const customers: AdminCustomer[] = [];
const orderStatuses: { value: AdminOrder['status']; label: string }[] = [
  { value: 'pending_review', label: 'À traiter' },
  { value: 'confirmed', label: 'Confirmée' },
  { value: 'in_progress', label: 'En cours' },
  { value: 'delivered', label: 'Livrée' },
  { value: 'cancelled', label: 'Annulée' },
];

const categories: ProductCategory[] = [
  'Berlines',
  'SUV et 4x4',
  'Pick-up',
  'Véhicules utilitaires',
  'Camions et poids lourds',
  'Motos',
  'Accessoires automobiles',
  'Autres véhicules',
];

const availabilityLabels: Record<ProductAvailability, string> = {
  available: 'Disponible',
  on_order: 'Sur commande',
  reserved: 'Réservé',
  sold: 'Vendu',
};

const emptyProduct: ProductDraft = {
  name: '',
  brand: '',
  category: 'SUV et 4x4',
  price: 0,
  availability: 'available',
  description: '',
  priceNegotiable: false,
  year: '',
  image: '',
};

const emptyNews: NewsDraft = {
  title: '',
  category: 'Annonce',
  description: '',
  coverImage: '',
};

const formatPrice = (price: number) => `${new Intl.NumberFormat('fr-FR').format(price)} F`;

function ImageField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (image: string) => void;
}) {
  const [error, setError] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const loadImage = (file?: File) => {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Format non accepté.');
      return;
    }
    if (file.size > 1.5 * 1024 * 1024) {
      setError('Image trop volumineuse.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        setError('Lecture impossible.');
        return;
      }
      onChange(reader.result);
      setError('');
    };
    reader.onerror = () => setError('Lecture impossible.');
    reader.readAsDataURL(file);
  };

  return (
    <div
      className={`admin-form-wide admin-image-uploader ${isDragging ? 'admin-image-uploader-active' : ''}`}
      onDragOver={(event) => { event.preventDefault(); setIsDragging(true); }}
      onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsDragging(false); }}
      onDrop={(event) => {
        event.preventDefault();
        setIsDragging(false);
        loadImage(event.dataTransfer.files[0]);
      }}
    >
      <span className="admin-image-label">{label}</span>
      {value ? (
        <div className="admin-image-preview">
          <img src={value} alt={label} />
          <button type="button" className="admin-button admin-button-light" onClick={() => onChange('')}><Trash2 size={14} />Retirer</button>
        </div>
      ) : (
        <div className="admin-image-dropzone">
          <span className="admin-image-upload-icon"><Plus size={19} /></span>
          <label className="admin-image-browse">Importer une image<input className="admin-file-input" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => { loadImage(event.target.files?.[0]); event.currentTarget.value = ''; }} /></label>
        </div>
      )}
      {error && <span className="admin-form-error">{error}</span>}
    </div>
  );
}

function ProductDialog({
  initialValue,
  onClose,
  onSave,
}: {
  initialValue: Product | null;
  onClose: () => void;
  onSave: (draft: ProductDraft) => void;
}) {
  const [draft, setDraft] = useState<ProductDraft>(
    initialValue
      ? {
          name: initialValue.name,
          brand: initialValue.brand,
          category: initialValue.category,
          price: initialValue.price,
          availability: initialValue.availability,
          description: initialValue.description,
          priceNegotiable: initialValue.priceNegotiable ?? false,
          year: initialValue.year ? String(initialValue.year) : '',
          image: initialValue.images[0] ?? '',
        }
      : emptyProduct,
  );
  const [error, setError] = useState('');

  const update = (field: keyof ProductDraft, value: string | number | boolean) => {
    setDraft((current) => ({ ...current, [field]: value }));
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!draft.name.trim() || !draft.brand.trim() || draft.price <= 0) {
      setError('Renseignez le nom, la marque et un prix supérieur à zéro.');
      return;
    }
    onSave(draft);
  };

  return (
    <div className="admin-modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <form className="admin-modal" onSubmit={submit}>
        <div className="admin-modal-heading">
          <div>
            <span className="admin-eyebrow">CATALOGUE</span>
            <h2>{initialValue ? 'Modifier le produit' : 'Ajouter un produit'}</h2>
          </div>
          <button type="button" className="admin-icon-button" onClick={onClose} aria-label="Fermer"><X size={19} /></button>
        </div>
        <div className="admin-form-grid">
          <label>Nom du produit<input autoFocus value={draft.name} onChange={(event) => update('name', event.target.value)} /></label>
          <label>Marque<input value={draft.brand} onChange={(event) => update('brand', event.target.value)} /></label>
          <label>Catégorie<select value={draft.category} onChange={(event) => update('category', event.target.value as ProductCategory)}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
          <label>Prix (FCFA)<input type="number" min="1" value={draft.price || ''} onChange={(event) => update('price', Number(event.target.value))} /></label>
          {draft.category !== 'Accessoires automobiles' && <label className="admin-negotiable-toggle"><input type="checkbox" checked={Boolean(draft.priceNegotiable)} onChange={(event) => update('priceNegotiable', event.target.checked)} /><span><strong>Prix négociable</strong><small>Proposer une discussion en ligne et sur WhatsApp</small></span></label>}
          <label>Année<input type="number" min="1900" max="2099" value={draft.year} onChange={(event) => update('year', event.target.value)} /></label>
          <label>Disponibilité<select value={draft.availability} onChange={(event) => update('availability', event.target.value as ProductAvailability)}>{Object.entries(availabilityLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          <ImageField label="Image du produit" value={draft.image} onChange={(image) => update('image', image)} />
          <label className="admin-form-wide">Description<textarea rows={3} value={draft.description} onChange={(event) => update('description', event.target.value)} /></label>
        </div>
        {error && <p className="admin-form-error">{error}</p>}
        <div className="admin-modal-actions">
          <button type="button" className="admin-button admin-button-light" onClick={onClose}>Annuler</button>
          <button type="submit" className="admin-button admin-button-primary"><Check size={16} />{initialValue ? 'Enregistrer' : 'Ajouter au catalogue'}</button>
        </div>
      </form>
    </div>
  );
}

function NewsDialog({ onClose, onSave }: { onClose: () => void; onSave: (draft: NewsDraft) => void }) {
  const [draft, setDraft] = useState<NewsDraft>(emptyNews);
  const [error, setError] = useState('');
  const update = (field: keyof NewsDraft, value: string) => setDraft((current) => ({ ...current, [field]: value }));
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!draft.title.trim() || !draft.description.trim()) {
      setError('Le titre et le contenu sont obligatoires.');
      return;
    }
    onSave(draft);
  };

  return (
    <div className="admin-modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <form className="admin-modal" onSubmit={submit}>
        <div className="admin-modal-heading">
          <div><span className="admin-eyebrow">SITE VITRINE</span><h2>Nouvelle actualité</h2></div>
          <button type="button" className="admin-icon-button" onClick={onClose} aria-label="Fermer"><X size={19} /></button>
        </div>
        <div className="admin-form-grid">
          <label className="admin-form-wide">Titre<input autoFocus value={draft.title} onChange={(event) => update('title', event.target.value)} /></label>
          <label>Catégorie<select value={draft.category} onChange={(event) => update('category', event.target.value as NewsCategory)}>{['Arrivage', 'Promotion', 'Véhicule', 'Entreprise', 'Importation', 'Annonce'].map((category) => <option key={category}>{category}</option>)}</select></label>
          <ImageField label="Image de couverture" value={draft.coverImage} onChange={(image) => update('coverImage', image)} />
          <label className="admin-form-wide">Texte<textarea rows={4} value={draft.description} onChange={(event) => update('description', event.target.value)} /></label>
        </div>
        {error && <p className="admin-form-error">{error}</p>}
        <div className="admin-modal-actions">
          <button type="button" className="admin-button admin-button-light" onClick={onClose}>Annuler</button>
          <button type="submit" className="admin-button admin-button-primary"><Check size={16} />Publier l’actualité</button>
        </div>
      </form>
    </div>
  );
}

function InvoiceSettingsPanel({
  token,
  settings,
  loading,
  loadError,
  onSaved,
  notify,
}: {
  token: string;
  settings: AdminInvoiceSettings | null;
  loading: boolean;
  loadError: string;
  onSaved: (settings: AdminInvoiceSettings) => void;
  notify: (message: string) => void;
}) {
  const [conditions, setConditions] = useState('');
  const [taxes, setTaxes] = useState<AdminInvoiceSettings['taxes']>([]);
  const [saving, setSaving] = useState(false);
  const [stampBusy, setStampBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!settings) return;
    setConditions(settings.conditions);
    setTaxes(settings.taxes);
  }, [settings]);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (taxes.some((tax) => !tax.label.trim() || !Number.isFinite(tax.rate) || tax.rate < 0 || tax.rate > 100)) {
      setError('Chaque taxe doit avoir un libellé et un taux compris entre 0 et 100 %.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const { data } = await updateAdminInvoiceSettings(token, { conditions, taxes });
      onSaved(data);
      notify('Conditions et taxes enregistrées.');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Impossible d’enregistrer les paramètres de facture.');
    } finally {
      setSaving(false);
    }
  };

  const uploadStamp = async (file?: File) => {
    if (!file) return;
    if (!['image/png', 'image/jpeg'].includes(file.type)) {
      setError('Le tampon doit être une image PNG ou JPEG.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('Le fichier du tampon ne doit pas dépasser 2 Mo.');
      return;
    }

    setStampBusy(true);
    setError('');
    try {
      const { data } = await uploadAdminInvoiceStamp(token, file);
      onSaved(data);
      notify('Tampon ajouté aux prochaines factures.');
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Impossible d’importer le tampon.');
    } finally {
      setStampBusy(false);
    }
  };

  const removeStamp = async () => {
    setStampBusy(true);
    setError('');
    try {
      const { data } = await deleteAdminInvoiceStamp(token);
      onSaved(data);
      notify('Tampon retiré des prochaines factures.');
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Impossible de retirer le tampon.');
    } finally {
      setStampBusy(false);
    }
  };

  return (
    <section className="admin-panel admin-settings-panel admin-invoice-settings-panel">
      <div className="admin-panel-heading">
        <div><h2>Facturation</h2><p>Ces paramètres s’appliquent aux factures générées depuis le back-office.</p></div>
      </div>
      {loading && <p className="admin-settings-help">Chargement des paramètres de facture…</p>}
      {loadError && <p className="admin-form-error" role="alert">{loadError}</p>}
      {settings && (
        <>
          <form className="admin-settings-form" onSubmit={save}>
            <label>
              Conditions de vente
              <textarea rows={5} value={conditions} onChange={(event) => setConditions(event.target.value)} placeholder="Une condition par ligne" />
              <small>Chaque ligne sera affichée séparément sur la facture.</small>
            </label>
            <div className="admin-tax-editor">
              <div className="admin-tax-heading"><strong>Taxes appliquées au montant HT</strong><button type="button" className="admin-link-button" onClick={() => setTaxes((current) => [...current, { label: '', rate: 0 }])}><Plus size={14} />Ajouter une taxe</button></div>
              {taxes.map((tax, index) => (
                <div className="admin-tax-row" key={`tax-${index}`}>
                  <label>Libellé<input value={tax.label} maxLength={60} onChange={(event) => setTaxes((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, label: event.target.value } : item))} /></label>
                  <label>Taux (%)<input type="number" min="0" max="100" step="0.01" value={tax.rate} onChange={(event) => setTaxes((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, rate: Number(event.target.value) } : item))} /></label>
                  <button type="button" className="admin-row-remove" aria-label={`Supprimer la taxe ${tax.label || index + 1}`} onClick={() => setTaxes((current) => current.filter((_, itemIndex) => itemIndex !== index))}><Trash2 size={15} /></button>
                </div>
              ))}
              {taxes.length === 0 && <p className="admin-settings-help">Aucune taxe ne sera ajoutée au montant HT.</p>}
            </div>
            <div className="admin-settings-actions">
              <button type="submit" className="admin-button admin-button-primary" disabled={saving}>{saving ? 'Enregistrement…' : <><Check size={16} />Enregistrer les paramètres</>}</button>
            </div>
          </form>

          <div className="admin-stamp-editor">
            <div><strong>Tampon de l’entreprise</strong><p>Facultatif. Importez-le plus tard ; il apparaîtra sur les prochaines factures.</p></div>
            {settings.stamp_data_url ? (
              <div className="admin-stamp-preview">
                <img src={settings.stamp_data_url} alt="Aperçu du tampon de l’entreprise" />
                <label className="admin-button admin-button-light admin-stamp-upload">
                  <Upload size={15} />Remplacer
                  <input type="file" accept="image/png,image/jpeg" disabled={stampBusy} onChange={(event) => { void uploadStamp(event.target.files?.[0]); event.currentTarget.value = ''; }} />
                </label>
                <button type="button" className="admin-button admin-button-light" disabled={stampBusy} onClick={removeStamp}><Trash2 size={14} />Retirer</button>
              </div>
            ) : (
              <label className="admin-button admin-button-light admin-stamp-upload">
                <Upload size={15} />{stampBusy ? 'Importation…' : 'Importer le tampon'}
                <input type="file" accept="image/png,image/jpeg" disabled={stampBusy} onChange={(event) => { void uploadStamp(event.target.files?.[0]); event.currentTarget.value = ''; }} />
              </label>
            )}
          </div>
        </>
      )}
      {error && <p className="admin-form-error" role="alert">{error}</p>}
    </section>
  );
}

function TrendChart() {
  return (
    <svg className="admin-trend-chart" viewBox="0 0 495 132" preserveAspectRatio="none" role="img" aria-label="Graphique du trafic">
      <line x1="0" y1="28" x2="495" y2="28" />
      <line x1="0" y1="66" x2="495" y2="66" />
      <line x1="0" y1="104" x2="495" y2="104" />
    </svg>
  );
}

export function AdminPage() {
  const [section, setSection] = useState<AdminSection>('overview');
  const [products, setProducts] = useState<Product[]>(getProducts);
  const [news, setNews] = useState<NewsItem[]>(getNewsItems);
  const [adminToken, setAdminToken] = useState(() => sessionStorage.getItem('say-auto-admin-token'));
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState('');
  const [invoiceSettings, setInvoiceSettings] = useState<AdminInvoiceSettings | null>(null);
  const [invoiceSettingsLoading, setInvoiceSettingsLoading] = useState(false);
  const [invoiceSettingsError, setInvoiceSettingsError] = useState('');
  const [invoiceOrder, setInvoiceOrder] = useState<AdminOrder | null>(null);
  const [downloadingInvoiceId, setDownloadingInvoiceId] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Toutes les catégories');
  const [productDialog, setProductDialog] = useState<{ open: boolean; product: Product | null }>({ open: false, product: null });
  const [newsDialog, setNewsDialog] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('say-auto-admin-settings');
    return saved ? JSON.parse(saved) as { phone: string; email: string; address: string } : {
      phone: '+226 76 93 94 96',
      email: 'contact@sayautoservice.com',
      address: 'Ouagadougou, Burkina Faso',
    };
  });

  useEffect(() => {
    if (!adminToken) return undefined;
    let active = true;
    setOrdersLoading(true);
    setOrdersError('');
    setInvoiceSettingsLoading(true);
    setInvoiceSettingsError('');
    getAdminOrders(adminToken)
      .then(({ data }) => {
        if (active) setOrders(data);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setOrdersError(error instanceof Error ? error.message : 'Impossible de charger les commandes.');
        if (error instanceof AdminApiError && error.status === 401) {
          sessionStorage.removeItem('say-auto-admin-token');
          setAdminToken(null);
        }
      })
      .finally(() => {
        if (active) setOrdersLoading(false);
      });
    getAdminInvoiceSettings(adminToken)
      .then(({ data }) => {
        if (active) setInvoiceSettings(data);
      })
      .catch((error: unknown) => {
        if (active) {
          setInvoiceSettingsError(error instanceof Error ? error.message : 'Impossible de charger les paramètres de facture.');
        }
      })
      .finally(() => {
        if (active) setInvoiceSettingsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [adminToken]);

  const visibleProducts = useMemo(() => products.filter((product) => {
    const matchesSearch = `${product.name} ${product.brand} ${product.category}`.toLowerCase().includes(search.toLowerCase());
    return matchesSearch && (categoryFilter === 'Toutes les catégories' || product.category === categoryFilter);
  }), [products, search, categoryFilter]);

  const currentTitle = navigation.find((item) => item.id === section)?.label ?? 'Vue d’ensemble';
  const notify = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 3200);
  };

  const saveProduct = (draft: ProductDraft) => {
    const edited = productDialog.product;
    const product: Product = {
      id: edited?.id ?? `product-${Date.now()}`,
      name: draft.name.trim(),
      category: draft.category,
      brand: draft.brand.trim(),
      model: edited?.model,
      year: draft.year ? Number(draft.year) : undefined,
      price: Number(draft.price),
      currency: 'FCFA',
      description: draft.description.trim(),
      images: draft.image ? [draft.image] : [],
      tags: draft.availability === 'available' ? ['DISPONIBLE'] : draft.availability === 'on_order' ? ['SUR COMMANDE'] : draft.availability === 'sold' ? ['VENDU'] : [],
      availability: draft.availability,
      featured: edited?.featured ?? false,
      priceNegotiable: draft.category === 'Accessoires automobiles' ? false : Boolean(draft.priceNegotiable),
      specifications: edited?.specifications,
      publishedAt: edited?.publishedAt ?? new Date().toISOString(),
    };
    const next = edited ? products.map((item) => item.id === edited.id ? product : item) : [product, ...products];
    setProducts(next);
    saveProducts(next);
    setProductDialog({ open: false, product: null });
    notify(edited ? 'Produit mis à jour.' : 'Produit ajouté au catalogue.');
  };

  const deleteProduct = (product: Product) => {
    if (!window.confirm(`Supprimer « ${product.name} » du catalogue ?`)) return;
    const next = products.filter((item) => item.id !== product.id);
    setProducts(next);
    saveProducts(next);
    notify('Produit supprimé du catalogue.');
  };

  const saveNews = (draft: NewsDraft) => {
    const item: NewsItem = {
      id: `news-${Date.now()}`,
      title: draft.title.trim(),
      coverImage: draft.coverImage.trim(),
      description: draft.description.trim(),
      category: draft.category,
      publishedAt: new Date().toISOString(),
    };
    const next = [item, ...news];
    setNews(next);
    saveNewsItems(next);
    setNewsDialog(false);
    notify('Actualité publiée sur le site.');
  };

  const deleteNews = (item: NewsItem) => {
    if (!window.confirm(`Supprimer l’actualité « ${item.title} » ?`)) return;
    const next = news.filter((entry) => entry.id !== item.id);
    setNews(next);
    saveNewsItems(next);
    notify('Actualité supprimée.');
  };

  const changeOrderStatus = async (id: number, status: AdminOrder['status']) => {
    if (!adminToken) return;
    try {
      const { data } = await updateAdminOrderStatus(adminToken, id, status);
      setOrders((current) => current.map((order) => order.id === id ? data : order));
      notify('Statut de commande mis à jour.');
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Impossible de modifier la commande.');
    }
  };

  const downloadOrderInvoice = async (order: AdminOrder) => {
    if (!invoiceSettings) return;
    setDownloadingInvoiceId(order.id);
    try {
      await downloadInvoicePdf(order, invoiceSettings);
      notify(`Facture ${order.reference} téléchargée.`);
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Impossible de télécharger la facture.');
    } finally {
      setDownloadingInvoiceId(null);
    }
  };

  const handleAdminLogin = (token: string) => {
    sessionStorage.setItem('say-auto-admin-token', token);
    setOrdersError('');
    setAdminToken(token);
  };

  const handleAdminLogout = async () => {
    if (adminToken) {
      try {
        await logoutAdmin(adminToken);
      } catch {
        notify('La session locale a été fermée, mais le serveur n’a pas confirmé la déconnexion.');
      }
    }
    sessionStorage.removeItem('say-auto-admin-token');
    setAdminToken(null);
    setOrders([]);
    setInvoiceSettings(null);
  };

  const saveSettings = (event: React.FormEvent) => {
    event.preventDefault();
    localStorage.setItem('say-auto-admin-settings', JSON.stringify(settings));
    notify('Enregistré.');
  };

  const titleBlock = (eyebrow: string, title: string, action?: React.ReactNode) => (
    <div className="admin-page-heading">
      <div><span className="admin-eyebrow">{eyebrow}</span><h1>{title}</h1></div>
      {action}
    </div>
  );

  const statusLabel = (status: AdminOrder['status']) => orderStatuses.find((item) => item.value === status)?.label ?? status;
  const statusClass = (status: string) => `admin-status admin-status-${status.toLowerCase().replace(/ /g, '-')}`;

  if (!adminToken) return <AdminLogin onLogin={handleAdminLogin} />;

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar ${mobileMenuOpen ? 'admin-sidebar-open' : ''}`}>
        <div className="admin-brand">
          <img src="/images/logo/logo.png" alt="SAY AUTO SERVICE" />
          <div><strong>SAY AUTO</strong><span>ESPACE ADMIN</span></div>
          <button className="admin-icon-button admin-mobile-close" onClick={() => setMobileMenuOpen(false)} aria-label="Fermer le menu"><X size={19} /></button>
        </div>
        <div className="admin-workspace">SAY AUTO SERVICE <ChevronDown size={14} /></div>
        <span className="admin-nav-caption">MENU PRINCIPAL</span>
        <nav className="admin-nav">
          {navigation.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => { setSection(id); setMobileMenuOpen(false); }} className={`admin-nav-item ${section === id ? 'admin-nav-active' : ''}`}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
              {id === 'orders' && orders.length > 0 && <b>{orders.length}</b>}
            </button>
          ))}
        </nav>
        <div className="admin-sidebar-bottom">
          <a className="admin-view-site" href="/" target="_blank" rel="noreferrer"><Globe2 size={17} />Voir le site public<ArrowUpRight size={15} /></a>
        </div>
      </aside>
      {mobileMenuOpen && <button className="admin-mobile-overlay" onClick={() => setMobileMenuOpen(false)} aria-label="Fermer le menu" />}

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button className="admin-icon-button admin-menu-toggle" onClick={() => setMobileMenuOpen(true)} aria-label="Ouvrir le menu"><Menu size={20} /></button>
            <div className="admin-breadcrumb">Espace d’administration <span>/</span> <strong>{currentTitle}</strong></div>
          </div>
          <div className="admin-topbar-actions">
            <div className="admin-user"><div className="admin-avatar admin-avatar-blue">SA</div></div>
            <button type="button" className="admin-button admin-button-light" onClick={handleAdminLogout}><LogOut size={15} />Déconnexion</button>
          </div>
        </header>

        <main className="admin-content">
          {section === 'overview' && (
            <>
              {titleBlock(
                new Intl.DateTimeFormat('fr-FR', { dateStyle: 'full' }).format(new Date()).toLocaleUpperCase('fr-FR'),
                'Tableau de bord',
              )}
              <div className="admin-kpi-grid">
                <article className="admin-kpi-card"><div className="admin-kpi-top"><span>Visiteurs</span><span className="admin-kpi-icon kpi-blue"><Eye size={18} /></span></div><strong>—</strong></article>
                <article className="admin-kpi-card"><div className="admin-kpi-top"><span>Demandes</span><span className="admin-kpi-icon kpi-green"><ShoppingBag size={18} /></span></div><strong>—</strong></article>
                <article className="admin-kpi-card"><div className="admin-kpi-top"><span>Produits</span><span className="admin-kpi-icon kpi-orange"><CarFront size={18} /></span></div><strong>{products.length}</strong></article>
                <article className="admin-kpi-card"><div className="admin-kpi-top"><span>Commandes</span><span className="admin-kpi-icon kpi-purple"><Package size={18} /></span></div><strong>{orders.length}</strong></article>
              </div>

              <div className="admin-overview-grid">
                <section className="admin-panel admin-traffic-panel">
                  <div className="admin-panel-heading"><div><h2>Audience</h2></div><button className="admin-select-button" onClick={() => setSection('traffic')}>30 jours<ChevronDown size={14} /></button></div>
                  <div className="admin-chart-summary"><strong>—</strong><span>visiteurs</span></div>
                  <div className="admin-chart"><TrendChart /></div>
                </section>
                <section className="admin-panel admin-source-panel">
                  <div className="admin-panel-heading"><div><h2>Sources</h2></div></div>
                  <div className="admin-source-total"><strong>—</strong><span>visiteurs</span></div>
                  {[['Réseaux sociaux', '—', 'source-blue'], ['Recherche Google', '—', 'source-green'], ['Accès direct', '—', 'source-orange'], ['Autres sites', '—', 'source-purple']].map(([label, percent, color]) => <div className="admin-source-row" key={label}><div><span className={`admin-source-dot ${color}`} />{label}<strong>{percent}</strong></div><div className="admin-progress-track"><i className={color} style={{ width: '0%' }} /></div></div>)}
                </section>
              </div>

              <section className="admin-panel admin-table-panel">
                <div className="admin-panel-heading"><div><h2>Commandes récentes</h2></div><button className="admin-link-button" onClick={() => setSection('orders')}>Toutes les commandes <ArrowRight size={15} /></button></div>
                <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>N° COMMANDE</th><th>CLIENT</th><th>PRODUIT</th><th>MONTANT</th><th>DATE</th><th>STATUT</th></tr></thead><tbody>{orders.length ? orders.slice(0, 4).map((order) => <tr key={order.id}><td className="admin-cell-strong">{order.reference}</td><td>{order.customer.name}</td><td>{order.items.map((item) => item.name).join(', ')}</td><td className="admin-cell-strong">{formatPrice(order.estimated_total)}</td><td className="admin-cell-muted">{new Date(order.created_at).toLocaleDateString('fr-FR')}</td><td><span className={statusClass(statusLabel(order.status))}>{statusLabel(order.status)}</span></td></tr>) : <tr><td className="admin-empty" colSpan={6}>{ordersLoading ? 'Chargement des commandes…' : ordersError || 'Aucune commande'}</td></tr>}</tbody></table></div>
              </section>
            </>
          )}

          {section === 'products' && (
            <>
              {titleBlock('CATALOGUE', 'Produits', <button className="admin-button admin-button-primary" onClick={() => setProductDialog({ open: true, product: null })}><Plus size={17} />Ajouter un produit</button>)}
              <div className="admin-summary-strip"><div><Package size={18} /><strong>{products.length}</strong><span>produits au catalogue</span></div><div><span className="admin-live-dot" /><strong>{products.filter((product) => product.availability === 'available').length}</strong><span>disponibles</span></div><div><span className="admin-reserved-dot" /><strong>{products.filter((product) => product.availability === 'reserved').length}</strong><span>réservés</span></div></div>
              <section className="admin-panel admin-table-panel">
                <div className="admin-toolbar"><div className="admin-search"><Search size={17} /><input placeholder="Rechercher un produit…" value={search} onChange={(event) => setSearch(event.target.value)} /></div><label className="admin-filter-select"><SlidersHorizontal size={16} /><select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}><option>Toutes les catégories</option>{categories.map((category) => <option key={category}>{category}</option>)}</select><ChevronDown size={14} /></label><span className="admin-result-count">{visibleProducts.length} résultat{visibleProducts.length === 1 ? '' : 's'}</span></div>
                <div className="admin-table-wrap"><table className="admin-table admin-products-table"><thead><tr><th>PRODUIT</th><th>CATÉGORIE</th><th>PRIX</th><th>DISPONIBILITÉ</th><th>VISIBILITÉ</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{visibleProducts.map((product) => <tr key={product.id}><td><div className="admin-product-cell"><div className="admin-product-thumb">{product.images[0] ? <img src={product.images[0]} alt="" /> : <CarFront size={21} />}</div><div><strong>{product.name}</strong><span>{product.brand}{product.year ? ` · ${product.year}` : ''}</span></div></div></td><td>{product.category}</td><td className="admin-cell-strong">{formatPrice(product.price)}{product.priceNegotiable && <span className="admin-negotiable-badge">Négociable</span>}</td><td><span className={`admin-status ${product.availability === 'available' ? 'admin-status-livrée' : product.availability === 'sold' ? 'admin-status-annulée' : 'admin-status-en-cours'}`}>{availabilityLabels[product.availability]}</span></td><td><span className={`admin-visibility ${product.availability === 'sold' ? 'admin-visibility-muted' : ''}`}><i />{product.availability === 'sold' ? 'Masqué' : 'En ligne'}</span></td><td><div className="admin-row-actions"><button title="Modifier" onClick={() => setProductDialog({ open: true, product })}><Settings size={16} /></button><button title="Supprimer" onClick={() => deleteProduct(product)}><Trash2 size={16} /></button></div></td></tr>)}</tbody></table>{visibleProducts.length === 0 && <div className="admin-empty">Aucun produit</div>}</div>
              </section>
            </>
          )}

          {section === 'orders' && (
            <>
              {titleBlock('VENTES', 'Commandes')}
              <div className="admin-summary-strip"><div><ShoppingBag size={18} /><strong>{orders.length}</strong><span>commandes</span></div></div>
              <section className="admin-panel admin-table-panel"><div className="admin-panel-heading"><div><h2>Toutes les commandes</h2><p>Les factures sont calculées sur le détail enregistré à la commande.</p></div></div>{ordersError && <p className="admin-form-error" role="alert">{ordersError}</p>}<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>N° COMMANDE</th><th>CLIENT</th><th>PRODUIT</th><th>MONTANT HT</th><th>DATE</th><th>STATUT</th><th>FACTURE</th></tr></thead><tbody>{orders.length ? orders.map((order) => <tr key={order.id}><td className="admin-cell-strong">{order.reference}</td><td><div className="admin-customer-cell"><div><strong>{order.customer.name}</strong><span>{order.customer.email}</span></div></div></td><td>{order.items.map((item) => item.name).join(', ')}</td><td className="admin-cell-strong">{formatPrice(order.estimated_total)}</td><td className="admin-cell-muted">{new Date(order.created_at).toLocaleDateString('fr-FR')}</td><td><select aria-label={`Statut ${order.reference}`} className={`admin-status-select ${statusClass(statusLabel(order.status))}`} value={order.status} onChange={(event) => changeOrderStatus(order.id, event.target.value as AdminOrder['status'])}>{orderStatuses.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}</select></td><td><button className="admin-invoice-action" type="button" disabled={order.status === 'cancelled'} onClick={() => setInvoiceOrder(order)} title={order.status === 'cancelled' ? 'Commande annulée' : 'Générer la facture'}><FileText size={16} /><span>Générer</span></button></td></tr>) : <tr><td className="admin-empty" colSpan={7}>{ordersLoading ? 'Chargement des commandes…' : ordersError || 'Aucune commande'}</td></tr>}</tbody></table></div></section>
            </>
          )}

          {section === 'negotiations' && (
            <>
              {titleBlock('RELATION CLIENT', 'Messagerie')}
              <AdminNegotiationPanel token={adminToken} />
            </>
          )}

          {section === 'invoices' && (
            <>
              {titleBlock('VENTES', 'Factures')}
              <div className="admin-summary-strip"><div><FileText size={18} /><strong>{orders.length}</strong><span>commandes pouvant être facturées</span></div></div>
              <section className="admin-panel admin-table-panel">
                <div className="admin-panel-heading">
                  <div>
                    <h2>Factures des commandes</h2>
                    <p>Prévisualisez une facture ou téléchargez directement son PDF.</p>
                  </div>
                </div>
                {ordersError && <p className="admin-form-error" role="alert">{ordersError}</p>}
                {invoiceSettingsError && <p className="admin-form-error" role="alert">{invoiceSettingsError}</p>}
                {invoiceSettingsLoading && <p className="admin-settings-help">Chargement des paramètres de facture…</p>}
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead><tr><th>N° COMMANDE</th><th>CLIENT</th><th>DATE</th><th>MONTANT HT</th><th>STATUT</th><th>DOCUMENT</th></tr></thead>
                    <tbody>
                      {orders.length ? orders.map((order) => (
                        <tr key={order.id}>
                          <td className="admin-cell-strong">{order.reference}</td>
                          <td><div className="admin-customer-cell"><div><strong>{order.customer.name}</strong><span>{order.customer.email}</span></div></div></td>
                          <td className="admin-cell-muted">{new Date(order.created_at).toLocaleDateString('fr-FR')}</td>
                          <td className="admin-cell-strong">{formatPrice(order.estimated_total)}</td>
                          <td><span className={statusClass(statusLabel(order.status))}>{statusLabel(order.status)}</span></td>
                          <td>
                            <div className="admin-invoice-actions">
                              <button
                                className="admin-invoice-action"
                                type="button"
                                disabled={order.status === 'cancelled' || !invoiceSettings}
                                onClick={() => setInvoiceOrder(order)}
                                title={order.status === 'cancelled' ? 'Commande annulée' : 'Prévisualiser la facture'}
                              >
                                <FileText size={16} /><span>Aperçu</span>
                              </button>
                              <button
                                className="admin-invoice-action"
                                type="button"
                                disabled={order.status === 'cancelled' || !invoiceSettings || downloadingInvoiceId === order.id}
                                onClick={() => void downloadOrderInvoice(order)}
                                title={order.status === 'cancelled' ? 'Commande annulée' : 'Télécharger directement le PDF'}
                              >
                                <Download size={16} /><span>{downloadingInvoiceId === order.id ? 'Préparation…' : 'Télécharger PDF'}</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      )) : (
                        <tr><td className="admin-empty" colSpan={6}>
                          {ordersLoading ? 'Chargement des commandes…' : ordersError || 'Aucune commande à facturer. Les commandes enregistrées apparaîtront ici.'}
                        </td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {section === 'customers' && (
            <>
              {titleBlock('CLIENTS', 'Clients')}
              <div className="admin-summary-strip"><div><Users size={18} /><strong>{customers.length}</strong><span>clients</span></div></div>
              <section className="admin-panel admin-table-panel"><div className="admin-toolbar"><div className="admin-search"><Search size={17} /><input placeholder="Rechercher un client…" value={search} onChange={(event) => setSearch(event.target.value)} /></div><span className="admin-result-count">{customers.length}</span></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>CLIENT</th><th>VILLE</th><th>COMMANDES</th><th>INSCRIPTION</th><th>CONTACT</th></tr></thead><tbody>{customers.filter((customer) => `${customer.name} ${customer.email} ${customer.city}`.toLowerCase().includes(search.toLowerCase())).map((customer) => <tr key={customer.email}><td><div className="admin-customer-cell"><div className="admin-avatar">{customer.initials}</div><div><strong>{customer.name}</strong><span>{customer.email}</span></div></div></td><td>{customer.city}</td><td><span className="admin-order-count">{customer.orders} commande{customer.orders > 1 ? 's' : ''}</span></td><td className="admin-cell-muted">{customer.joined}</td><td><button className="admin-link-button" onClick={() => notify(`Voir le profil : ${customer.name}`)}>Voir le profil <ArrowRight size={14} /></button></td></tr>)}</tbody></table>{customers.length === 0 && <div className="admin-empty">Aucun client</div>}</div></section>
            </>
          )}

          {section === 'traffic' && (
            <>
              {titleBlock('ANALYTICS', 'Trafic')}
              <div className="admin-kpi-grid admin-analytics-kpis">
                <article className="admin-kpi-card"><div className="admin-kpi-top"><span>Visiteurs</span><span className="admin-kpi-icon kpi-blue"><Users size={18} /></span></div><strong>—</strong></article>
                <article className="admin-kpi-card"><div className="admin-kpi-top"><span>Pages vues</span><span className="admin-kpi-icon kpi-green"><Eye size={18} /></span></div><strong>—</strong></article>
                <article className="admin-kpi-card"><div className="admin-kpi-top"><span>Durée moyenne</span><span className="admin-kpi-icon kpi-orange"><Activity size={18} /></span></div><strong>—</strong></article>
                <article className="admin-kpi-card"><div className="admin-kpi-top"><span>Taux de rebond</span><span className="admin-kpi-icon kpi-purple"><ArrowDownRight size={18} /></span></div><strong>—</strong></article>
              </div>
              <section className="admin-panel admin-traffic-large"><div className="admin-panel-heading"><div><h2>Visiteurs</h2></div><span className="admin-legend"><i />Visiteurs</span></div><div className="admin-chart admin-chart-tall"><TrendChart /></div></section>
            </>
          )}

          {section === 'content' && (
            <>
              {titleBlock('SITE VITRINE', 'Actualités', <button className="admin-button admin-button-primary" onClick={() => setNewsDialog(true)}><Plus size={17} />Nouvelle actualité</button>)}
              <div className="admin-summary-strip"><div><FileText size={18} /><strong>{news.length}</strong><span>actualités</span></div></div>
              <section className="admin-panel admin-table-panel"><div className="admin-panel-heading"><div><h2>Actualités</h2></div></div><div className="admin-table-wrap"><table className="admin-table admin-news-table"><thead><tr><th>ARTICLE</th><th>CATÉGORIE</th><th>DATE DE PUBLICATION</th><th>STATUT</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{news.map((item) => <tr key={item.id}><td><div className="admin-product-cell"><div className="admin-product-thumb">{item.coverImage ? <img src={item.coverImage} alt="" /> : <FileText size={20} />}</div><div><strong>{item.title}</strong><span>{item.description.slice(0, 74)}{item.description.length > 74 ? '…' : ''}</span></div></div></td><td><span className="admin-category-tag">{item.category}</span></td><td className="admin-cell-muted">{new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' }).format(new Date(item.publishedAt))}</td><td><span className="admin-visibility"><i />Publié</span></td><td><div className="admin-row-actions"><button title="Supprimer" onClick={() => deleteNews(item)}><Trash2 size={16} /></button></div></td></tr>)}</tbody></table>{news.length === 0 && <div className="admin-empty">Aucune actualité</div>}</div></section>
            </>
          )}

          {section === 'settings' && (
            <>
              {titleBlock('CONFIGURATION', 'Paramètres')}
              <div className="admin-settings-grid">
                <section className="admin-panel admin-settings-panel">
                  <div className="admin-panel-heading"><div><h2>Coordonnées</h2></div></div>
                  <form className="admin-settings-form" onSubmit={saveSettings}>
                    <label>Numéro de téléphone<input value={settings.phone} onChange={(event) => setSettings({ ...settings, phone: event.target.value })} /></label>
                    <label>Adresse e-mail<input type="email" value={settings.email} onChange={(event) => setSettings({ ...settings, email: event.target.value })} /></label>
                    <label>Adresse physique<input value={settings.address} onChange={(event) => setSettings({ ...settings, address: event.target.value })} /></label>
                    <div className="admin-settings-actions"><button type="submit" className="admin-button admin-button-primary"><Check size={16} />Enregistrer</button></div>
                  </form>
                </section>
                <InvoiceSettingsPanel
                  token={adminToken ?? ''}
                  settings={invoiceSettings}
                  loading={invoiceSettingsLoading}
                  loadError={invoiceSettingsError}
                  onSaved={setInvoiceSettings}
                  notify={notify}
                />
              </div>
            </>
          )}
        </main>
      </div>
      {notice && <div className="admin-toast"><Check size={17} />{notice}<button onClick={() => setNotice('')} aria-label="Fermer"><X size={15} /></button></div>}
      {productDialog.open && <ProductDialog initialValue={productDialog.product} onClose={() => setProductDialog({ open: false, product: null })} onSave={saveProduct} />}
      {newsDialog && <NewsDialog onClose={() => setNewsDialog(false)} onSave={saveNews} />}
      {invoiceOrder && invoiceSettings && <InvoicePreview order={invoiceOrder} settings={invoiceSettings} onClose={() => setInvoiceOrder(null)} />}
    </div>
  );
}
