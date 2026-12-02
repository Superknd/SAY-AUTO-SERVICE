import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, MapPin } from 'lucide-react';
import { SiFacebook, SiInstagram, SiTiktok, SiWhatsapp } from 'react-icons/si';
import type { IconType } from 'react-icons';
import { company } from '../../data/company';
import { socialLinks } from '../../data/socialLinks';

const socialIcons: Record<'facebook' | 'instagram' | 'tiktok', IconType> = {
  facebook: SiFacebook,
  instagram: SiInstagram,
  tiktok: SiTiktok,
};

const socialColors: Record<'facebook' | 'instagram' | 'tiktok', string> = {
  facebook: '#1877F2',
  instagram: '#E4405F',
  tiktok: '#25F4EE',
};

export function Footer() {
  const whatsappLink = `https://wa.me/${company.phone.whatsapp}`;

  return (
    <footer className="bg-dark-950 text-dark-300">
      <div className="container-custom py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
          {/* Colonne 1 : À propos */}
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <img
                src="/images/logo/logo.png"
                alt="SAY AUTO SERVICE"
                className="h-10 w-auto object-contain"
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
              <div>
                <div className="font-bold text-white text-base leading-none">SAY AUTO</div>
                <div className="text-primary-500 font-semibold text-sm">SERVICE</div>
              </div>
            </div>
            <p className="text-sm leading-relaxed mb-4">{company.tagline}</p>
            <div className="flex items-center gap-1 text-sm">
              <MapPin className="w-4 h-4 text-primary-500 flex-shrink-0" />
              <span>{company.country}</span>
            </div>
          </div>

          {/* Colonne 2 : Navigation */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Navigation</h3>
            <ul className="space-y-2">
              {[
                { to: '/', label: 'Accueil' },
                { to: '/vehicules', label: 'Véhicules' },
                { to: '/accessoires', label: 'Accessoires' },
                { to: '/offres-express', label: 'Offres express' },
                { to: '/actualites', label: 'Actualités' },
                { to: '/contact', label: 'Contact' },
              ].map(({ to, label }) => (
                <li key={to}>
                  <Link
                    to={to}
                    className="text-sm hover:text-primary-400 transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Colonne 3 : Contacts */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Contacts</h3>
            <ul className="space-y-3">
              {[company.phone.primary, company.phone.secondary, company.phone.tertiary].map((tel) => (
                <li key={tel}>
                  <a
                    href={`tel:${tel.replace(/\s/g, '')}`}
                    className="flex items-center gap-2 text-sm hover:text-primary-400 transition-colors"
                  >
                    <Phone className="w-4 h-4 text-primary-500 flex-shrink-0" />
                    {tel}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-green-400 hover:text-green-300 transition-colors"
                >
                  <SiWhatsapp className="w-4 h-4 flex-shrink-0 text-[#25D366]" aria-hidden="true" />
                  WhatsApp
                </a>
              </li>
            </ul>
          </div>

          {/* Colonne 4 : Réseaux sociaux */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Suivez-nous</h3>
            <div className="flex flex-col gap-3">
              {socialLinks.map((link) => {
                if (link.platform === 'whatsapp') return null;
                const Icon = socialIcons[link.platform];
                return (
                  <div key={link.platform}>
                    {link.isConfigured ? (
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-sm hover:text-primary-400 transition-colors"
                      >
                        <Icon className="w-4 h-4 flex-shrink-0" style={{ color: socialColors[link.platform] }} aria-hidden="true" />
                        {link.label}
                      </a>
                    ) : (
                      <span className="flex items-center gap-2 text-sm text-dark-500 cursor-default">
                        <Icon className="w-4 h-4 flex-shrink-0" style={{ color: socialColors[link.platform] }} aria-hidden="true" />
                        {link.label}
                        <span className="text-xs">(à configurer)</span>
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-dark-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-dark-500">
          <span>© {new Date().getFullYear()} SAY AUTO SERVICE — Burkina Faso. Tous droits réservés.</span>
          <span>Vente · Importation · Exportation Automobile</span>
        </div>
      </div>
    </footer>
  );
}
