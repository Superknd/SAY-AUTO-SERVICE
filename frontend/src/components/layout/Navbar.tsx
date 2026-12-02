import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ShoppingCart, Menu, X, Car, UserRound, MessageCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface NavbarProps {
  cartCount: number;
  onCartOpen: () => void;
}

const navLinks = [
  { to: '/', label: 'Accueil' },
  { to: '/vehicules', label: 'Véhicules' },
  { to: '/accessoires', label: 'Accessoires' },
  { to: '/offres-express', label: 'Offres express' },
  { to: '/actualites', label: 'Actualités' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar({ cartCount, onCartOpen }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { user } = useAuth();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled ? 'bg-white shadow-md' : 'bg-white border-b border-dark-200'
      }`}
    >
      <div className="container-custom">
        <nav className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            <img
              src="/images/logo/logo.png"
              alt="SAY AUTO SERVICE"
              className="h-10 md:h-12 w-auto object-contain"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <span className="font-bold text-dark-950 text-lg hidden sm:block leading-tight">
              SAY AUTO<br />
              <span className="text-primary-600 text-sm font-semibold">SERVICE</span>
            </span>
          </Link>

          {/* Liens desktop */}
          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                    isActive
                      ? 'text-primary-600 bg-primary-50'
                      : 'text-dark-700 hover:text-primary-600 hover:bg-dark-50'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {/* Panier */}
            <button
              onClick={onCartOpen}
              className="relative flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-3 py-2 rounded-lg transition-colors"
              aria-label={`Panier (${cartCount} articles)`}
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-dark-950 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
              <span className="hidden sm:inline text-sm font-semibold">Panier</span>
            </button>
            <Link
              to={user ? '/profil' : '/connexion'}
              className="inline-flex items-center gap-2 rounded-lg border border-dark-200 px-3 py-2 text-sm font-semibold text-dark-700 transition-colors hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700"
              aria-label={user ? 'Mon profil' : 'Connexion'}
            >
              <UserRound className="h-5 w-5" />
              <span className="hidden sm:inline">{user ? 'Mon compte' : 'Connexion'}</span>
            </Link>
            {user && (
              <Link
                to="/messagerie"
                className="inline-flex items-center gap-2 rounded-lg border border-dark-200 px-3 py-2 text-sm font-semibold text-dark-700 transition-colors hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700"
                aria-label="Ma messagerie"
              >
                <MessageCircle className="h-5 w-5" />
                <span className="hidden sm:inline">Messages</span>
              </Link>
            )}

            {/* Menu mobile */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="lg:hidden p-2 rounded-lg text-dark-700 hover:bg-dark-100 transition-colors"
              aria-label="Menu"
            >
              {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </nav>
      </div>

      {/* Menu mobile */}
      {menuOpen && (
        <div className="lg:hidden border-t border-dark-200 bg-white animate-slide-down">
          <div className="container-custom py-4 flex flex-col gap-1">
            {navLinks.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `px-4 py-3 rounded-lg font-medium transition-colors text-base ${
                    isActive
                      ? 'text-primary-600 bg-primary-50'
                      : 'text-dark-700 hover:bg-dark-50'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
            <NavLink
              to={user ? '/profil' : '/connexion'}
              className={({ isActive }) =>
                `px-4 py-3 rounded-lg font-medium transition-colors text-base ${
                  isActive ? 'text-primary-600 bg-primary-50' : 'text-dark-700 hover:bg-dark-50'
                }`
              }
            >
              {user ? 'Mon compte' : 'Connexion / inscription'}
            </NavLink>
            {user && (
              <NavLink
                to="/messagerie"
                className={({ isActive }) =>
                  `px-4 py-3 rounded-lg font-medium transition-colors text-base ${
                    isActive ? 'text-primary-600 bg-primary-50' : 'text-dark-700 hover:bg-dark-50'
                  }`
                }
              >
                Ma messagerie
              </NavLink>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
