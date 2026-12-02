import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  MessageCircle,
  Car,
  Package,
  Globe,
  Zap,
  Phone,
  ChevronRight,
} from 'lucide-react';
import { getFeaturedProducts } from '../data/products';
import { importDestinations, company } from '../data/company';
import { socialLinks } from '../data/socialLinks';
import { ProductCard } from '../components/catalog/ProductCard';
import { Product } from '../types';

interface HomePageProps {
  onAddToCart: (product: Product) => void;
  onViewDetail: (product: Product) => void;
  isInCart: (id: string) => boolean;
}

const heroCategories = [
  {
    icon: <Car className="w-8 h-8" />,
    title: 'Véhicules',
    description: 'Berlines, SUV, Pick-up, Utilitaires',
    link: '/vehicules',
    color: 'bg-primary-600',
  },
  {
    icon: <Package className="w-8 h-8" />,
    title: 'Accessoires',
    description: 'Équipements et accessoires auto',
    link: '/accessoires',
    color: 'bg-primary-900',
  },
  {
    icon: <Globe className="w-8 h-8" />,
    title: 'Importation',
    description: 'Sur commande depuis 6 pays',
    link: '/vehicules',
    color: 'bg-primary-700',
  },
  {
    icon: <Zap className="w-8 h-8" />,
    title: 'Offres Express',
    description: 'Opportunités à saisir',
    link: '/offres-express',
    color: 'bg-primary-800',
  },
];

export function HomePage({ onAddToCart, onViewDetail, isInCart }: HomePageProps) {
  const featuredProducts = getFeaturedProducts().slice(0, 4);
  const whatsappUrl = `https://wa.me/${company.phone.whatsapp}`;

  // Bannière hero : placer votre image dans public/images/banners/hero-banner.jpg
  // Si le fichier est absent, le fond dégradé bleu prend le relais automatiquement.
  const heroBanner = '/images/banners/hero-banner.jpg';

  return (
    <div className="min-h-screen">

      {/* ── Hero Section ─────────────────────────────────────────── */}
      <section
        className="relative text-white overflow-hidden min-h-[88vh] flex items-center"
        style={{
          backgroundImage: `url('${heroBanner}'), linear-gradient(135deg, #092D52 0%, #0756A5 60%, #092D52 100%)`,
          backgroundSize: 'cover, cover',
          backgroundPosition: 'center, center',
          backgroundRepeat: 'no-repeat, no-repeat',
        }}
      >
        {/* Overlay sombre pour lisibilité du texte sur la bannière */}
        <div className="absolute inset-0 bg-primary-950/70" />

        {/* Reflet lumineux subtil */}
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(ellipse at 30% 40%, #0756A5 0%, transparent 60%),' +
              'radial-gradient(ellipse at 80% 70%, #092D52 0%, transparent 50%)',
          }}
        />

        <div className="container-custom relative z-10 py-20 md:py-32">
          <div className="max-w-3xl">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold leading-tight mb-6">
              Votre partenaire<br />
              <span className="text-primary-300">automobile</span><br />
              de confiance
            </h1>

            <p className="text-dark-200 text-lg md:text-xl mb-10 max-w-xl leading-relaxed">
              SAY AUTO SERVICE — Vente de véhicules neufs et d'occasion,
              importation sur commande depuis la Chine, le Togo, l'Allemagne,
              Dubaï, le Canada et le Bénin.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/vehicules"
                className="inline-flex items-center justify-center gap-2
                           bg-primary-600 hover:bg-primary-700
                           text-white font-bold px-8 py-4 rounded-xl
                           transition-colors text-lg shadow-lg"
              >
                <Car className="w-5 h-5" />
                Découvrir nos véhicules
                <ArrowRight className="w-5 h-5" />
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2
                           bg-green-500 hover:bg-green-600
                           text-white font-bold px-8 py-4 rounded-xl
                           transition-colors text-lg shadow-lg"
              >
                <MessageCircle className="w-5 h-5" />
                Commander sur WhatsApp
              </a>
            </div>
          </div>
        </div>

        {/* Vague décorative en bas */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M0 60L60 50C120 40 240 20 360 15C480 10 600 20 720 28C840 36 960 42 1080 40C1200 38 1320 28 1380 23L1440 18V60H0Z"
              fill="white"
            />
          </svg>
        </div>
      </section>

      {/* ── Catégories ───────────────────────────────────────────── */}
      <section className="py-16 bg-white">
        <div className="container-custom">
          <div className="text-center mb-10">
            <h2 className="section-title">Nos services</h2>
            <p className="section-subtitle">Tout ce dont vous avez besoin pour votre véhicule</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {heroCategories.map((cat) => (
              <Link
                key={cat.title}
                to={cat.link}
                className={`${cat.color} text-white rounded-2xl p-6 flex flex-col gap-4
                            hover:opacity-90 transition-opacity group`}
              >
                <div className="opacity-80 group-hover:opacity-100 transition-opacity">
                  {cat.icon}
                </div>
                <div>
                  <h3 className="font-bold text-lg">{cat.title}</h3>
                  <p className="text-white/70 text-sm mt-1">{cat.description}</p>
                </div>
                <ChevronRight
                  className="w-5 h-5 ml-auto opacity-60
                             group-hover:opacity-100 group-hover:translate-x-1 transition-all"
                />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Produits mis en avant ─────────────────────────────────── */}
      {featuredProducts.length > 0 && (
        <section className="py-16 bg-dark-50">
          <div className="container-custom">
            <div className="flex items-end justify-between mb-10">
              <div>
                <h2 className="section-title">Produits en vedette</h2>
                <p className="text-dark-500">
                  Sélection de nos meilleurs véhicules et accessoires
                </p>
              </div>
              <Link
                to="/vehicules"
                className="hidden sm:flex items-center gap-2 text-primary-600
                           hover:text-primary-700 font-semibold transition-colors"
              >
                Voir tout <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={onAddToCart}
                  isInCart={isInCart(product.id)}
                  onViewDetail={onViewDetail}
                />
              ))}
            </div>

            <div className="text-center mt-8 sm:hidden">
              <Link to="/vehicules" className="btn-primary">
                Voir tous les véhicules <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ── Destinations importation ──────────────────────────────── */}
      <section className="py-16 bg-white">
        <div className="container-custom">
          <div className="text-center mb-10">
            <h2 className="section-title">Importation internationale</h2>
            <p className="section-subtitle">
              Nous importons vos véhicules sur commande depuis 6 pays
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {importDestinations.map((dest) => (
              <div
                key={dest.country}
                className="text-center p-4 rounded-xl border border-dark-200
                           hover:border-primary-400 hover:bg-primary-50
                           transition-colors group"
              >
                <img
                  src={dest.flag}
                  alt={`Drapeau de ${dest.country}`}
                  className="h-10 w-14 object-contain mx-auto mb-3"
                />
                <h3 className="font-bold text-dark-900 text-sm">{dest.country}</h3>
                <p className="text-dark-500 text-xs mt-1 leading-tight">{dest.description}</p>
              </div>
            ))}
          </div>

          <div className="text-center mt-8">
            <a
              href={`https://wa.me/${company.phone.whatsapp}?text=${encodeURIComponent(
                "Bonjour SAY AUTO SERVICE, je souhaite des informations sur l'importation d'un véhicule sur commande."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp"
            >
              <MessageCircle className="w-5 h-5" />
              Demander un import sur commande
            </a>
          </div>
        </div>
      </section>

      {/* ── Bannière intermédiaire (optionnelle) ─────────────────── */}
      {/* Placer public/images/banners/banner-mid.jpg pour activer */}
      <section
        className="relative py-20 overflow-hidden"
        style={{
          backgroundImage:
            "url('/images/banners/banner-mid.jpg'), linear-gradient(135deg, #092D52 0%, #0756A5 100%)",
          backgroundSize: 'cover, cover',
          backgroundPosition: 'center, center',
        }}
      >
        <div className="absolute inset-0 bg-primary-950/75" />
        <div className="container-custom relative z-10 text-center text-white">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            À propos de SAY AUTO SERVICE
          </h2>
          <p className="text-dark-200 text-lg leading-relaxed max-w-3xl mx-auto mb-8">
            {company.description}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href={`tel:${company.phone.primary.replace(/\s/g, '')}`}
              className="inline-flex items-center justify-center gap-2
                         border border-dark-200/50 hover:border-primary-400
                         text-white hover:text-primary-300
                         px-6 py-3 rounded-xl transition-colors"
            >
              <Phone className="w-5 h-5" />
              {company.phone.primary}
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2
                         bg-green-500 hover:bg-green-600 text-white
                         px-6 py-3 rounded-xl transition-colors font-semibold"
            >
              <MessageCircle className="w-5 h-5" />
              Écrire sur WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* ── Réseaux sociaux ───────────────────────────────────────── */}
      <section className="py-12 bg-dark-50">
        <div className="container-custom text-center">
          <h2 className="text-xl font-bold text-dark-900 mb-2">Suivez-nous sur les réseaux</h2>
          <p className="text-dark-500 text-sm mb-6">
            Retrouvez nos actualités, arrivages et offres en temps réel
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            {socialLinks
              .filter((l) => l.platform !== 'whatsapp')
              .map((link) =>
                link.isConfigured ? (
                  <a
                    key={link.platform}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-white border border-dark-200
                               hover:border-primary-500 text-dark-700 hover:text-primary-600
                               px-5 py-3 rounded-xl transition-colors font-medium"
                  >
                    {link.label}
                  </a>
                ) : (
                  <span
                    key={link.platform}
                    className="inline-flex items-center gap-2 bg-white border border-dark-200
                               text-dark-400 px-5 py-3 rounded-xl font-medium cursor-default"
                  >
                    {link.label}
                    <span className="text-xs text-dark-300">(à venir)</span>
                  </span>
                )
              )}
          </div>
        </div>
      </section>

    </div>
  );
}
