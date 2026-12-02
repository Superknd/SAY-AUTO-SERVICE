import React from 'react';
import { Phone, MessageCircle, MapPin, Facebook } from 'lucide-react';
import { company, importDestinations } from '../data/company';
import { socialLinks } from '../data/socialLinks';

export function ContactPage() {
  const whatsappUrl = `https://wa.me/${company.phone.whatsapp}?text=${encodeURIComponent(
    'Bonjour SAY AUTO SERVICE, je souhaite vous contacter.'
  )}`;

  return (
    <div className="min-h-screen bg-dark-50">
      <div className="bg-dark-950 text-white py-12">
        <div className="container-custom">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Nous contacter</h1>
          <p className="text-dark-300 text-lg">
            Disponibles pour répondre à toutes vos questions automobiles
          </p>
        </div>
      </div>

      <div className="container-custom py-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Contacts */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-dark-200 p-6">
              <h2 className="font-bold text-dark-900 text-xl mb-5">Numéros de téléphone</h2>
              <div className="space-y-4">
                {[
                  {
                    tel: company.phone.primary,
                    label: 'Numéro principal · WhatsApp',
                    isWhatsApp: true,
                  },
                  { tel: company.phone.secondary, label: 'Numéro secondaire', isWhatsApp: false },
                  { tel: company.phone.tertiary, label: 'Numéro tertiaire', isWhatsApp: false },
                ].map(({ tel, label, isWhatsApp }) => (
                  <div
                    key={tel}
                    className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 bg-dark-50 rounded-xl"
                  >
                    <div className="flex-1">
                      <p className="text-xs text-dark-500 font-medium mb-0.5">{label}</p>
                      <a
                        href={`tel:${tel.replace(/\s/g, '')}`}
                        className="flex items-center gap-2 text-dark-900 font-bold text-lg hover:text-primary-600 transition-colors"
                      >
                        <Phone className="w-5 h-5 text-primary-500" />
                        {tel}
                      </a>
                    </div>
                    {isWhatsApp && (
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 bg-green-500 hover:bg-green-600 text-white font-semibold text-sm px-4 py-2 rounded-lg transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" /> WhatsApp
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* WhatsApp CTA */}
            <div className="bg-green-50 border border-green-200 rounded-2xl p-6">
              <div className="flex items-start gap-3">
                <MessageCircle className="w-8 h-8 text-green-500 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-bold text-dark-900 text-lg mb-1">Écrire sur WhatsApp</h3>
                  <p className="text-dark-600 text-sm mb-4">
                    La façon la plus rapide de nous contacter. Décrivez votre besoin et nous vous
                    répondrons dans les meilleurs délais.
                  </p>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white font-bold px-6 py-3 rounded-xl transition-colors"
                  >
                    <MessageCircle className="w-5 h-5" />
                    Ouvrir WhatsApp
                  </a>
                </div>
              </div>
            </div>

            {/* Réseaux sociaux */}
            <div className="bg-white rounded-2xl border border-dark-200 p-6">
              <h2 className="font-bold text-dark-900 text-xl mb-4">Réseaux sociaux</h2>
              <div className="space-y-3">
                {socialLinks
                  .filter((l) => l.platform !== 'whatsapp')
                  .map((link) => (
                    <div
                      key={link.platform}
                      className="flex items-center justify-between p-3 bg-dark-50 rounded-xl"
                    >
                      <div className="flex items-center gap-3">
                        <Facebook className="w-5 h-5 text-primary-500" />
                        <span className="font-medium text-dark-800">{link.label}</span>
                      </div>
                      {link.isConfigured ? (
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-primary-600 hover:text-primary-700 font-medium transition-colors"
                        >
                          Visiter →
                        </a>
                      ) : (
                        <span className="text-xs text-dark-400 italic">Lien à configurer</span>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          </div>

          {/* Localisation + Destinations */}
          <div>
            <div className="bg-white rounded-2xl border border-dark-200 p-6 mb-6">
              <div className="flex items-center gap-2 mb-4">
                <MapPin className="w-5 h-5 text-primary-500" />
                <h2 className="font-bold text-dark-900 text-xl">Localisation</h2>
              </div>
              <div className="p-4 bg-dark-50 rounded-xl">
                <p className="font-semibold text-dark-900">SAY AUTO SERVICE</p>
                <p className="text-dark-500 text-sm mt-1">{company.country}</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-dark-200 p-6">
              <h2 className="font-bold text-dark-900 text-xl mb-5">Pays d'importation</h2>
              <div className="grid grid-cols-2 gap-3">
                {importDestinations.map((dest) => (
                  <div
                    key={dest.country}
                    className="flex items-center gap-3 p-3 bg-dark-50 rounded-xl"
                  >
                    <img
                      src={dest.flag}
                      alt={`Drapeau de ${dest.country}`}
                      className="h-8 w-11 object-contain flex-shrink-0"
                    />
                    <div>
                      <p className="font-semibold text-dark-900 text-sm">{dest.country}</p>
                      <p className="text-dark-500 text-xs">{dest.description}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 p-3 bg-primary-50 rounded-xl border border-primary-200">
                <p className="text-sm text-primary-700 text-center">
                  Importation sur commande · Contactez-nous pour un devis personnalisé
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
