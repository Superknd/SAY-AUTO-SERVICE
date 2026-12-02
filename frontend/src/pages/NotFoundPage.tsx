import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Car } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-dark-50">
      <div className="text-center px-4 max-w-md">
        <div className="text-primary-600 font-black text-9xl mb-6 opacity-20">404</div>
        <Car className="w-16 h-16 text-primary-500 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-dark-900 mb-3">Page introuvable</h1>
        <p className="text-dark-500 mb-8">
          La page que vous recherchez n'existe pas ou a été déplacée.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/" className="btn-primary">
            <Home className="w-5 h-5" /> Retour à l'accueil
          </Link>
          <Link to="/vehicules" className="btn-secondary">
            <Car className="w-5 h-5" /> Voir les véhicules
          </Link>
        </div>
      </div>
    </div>
  );
}
