import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { CartDrawer } from './components/cart/CartDrawer';
import { CheckoutDialog } from './components/checkout/CheckoutDialog';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ExpressOffersPage } from './pages/ExpressOffersPage';
import { NewsPage } from './pages/NewsPage';
import { ContactPage } from './pages/ContactPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { AdminPage } from './pages/AdminPage';
import { useCart } from './hooks/useCart';
import { CartItem, DemoOrder, Product } from './types';
import { AccountAccessPage } from './pages/AccountAccessPage';
import { ProfilePage } from './pages/ProfilePage';
import { InboxPage } from './pages/InboxPage';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LoadingScreen } from './components/ui/LoadingScreen';

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [siteLoaded, setSiteLoaded] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutItems, setCheckoutItems] = useState<CartItem[]>([]);
  const {
    cartItems,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    totalItems,
    totalPrice,
    isInCart,
  } = useCart();

  useEffect(() => {
    let pageLoaded = document.readyState === 'complete';
    let minimumTimeElapsed = false;
    const showSite = () => {
      if (pageLoaded && minimumTimeElapsed) setSiteLoaded(true);
    };
    const handleLoad = () => {
      pageLoaded = true;
      showSite();
    };
    const minimumTime = window.setTimeout(() => {
      minimumTimeElapsed = true;
      showSite();
    }, 450);

    if (!pageLoaded) window.addEventListener('load', handleLoad, { once: true });
    showSite();

    return () => {
      window.clearTimeout(minimumTime);
      window.removeEventListener('load', handleLoad);
    };
  }, []);

  const handleViewDetail = (product: Product) => {
    navigate(`/produit/${product.id}`);
  };

  const handleAddToCart = (product: Product) => {
    addToCart(product);
    setCartOpen(true);
  };

  const handleCheckout = () => {
    if (!user) {
      setCartOpen(false);
      navigate('/connexion?redirect=checkout');
      return;
    }
    setCheckoutItems(cartItems);
    setCartOpen(false);
    setCheckoutOpen(true);
  };

  const handleOrderCreated = (_order: DemoOrder) => {
    clearCart();
  };

  useEffect(() => {
    if (!user || location.pathname !== '/' || new URLSearchParams(location.search).get('checkout') !== '1') return;
    if (cartItems.length > 0) {
      setCheckoutItems(cartItems);
      setCheckoutOpen(true);
    }
    navigate('/', { replace: true });
  }, [cartItems, location.pathname, location.search, navigate, user]);

  if (!siteLoaded) return <LoadingScreen />;

  if (location.pathname.startsWith('/admin')) {
    return <AdminPage />;
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar cartCount={totalItems} onCartOpen={() => setCartOpen(true)} />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cartItems={cartItems}
        totalPrice={totalPrice}
        onRemove={removeFromCart}
        onUpdateQuantity={updateQuantity}
        onClear={clearCart}
        onCheckout={handleCheckout}
      />

      {checkoutOpen && user && (
        <CheckoutDialog
          cartItems={checkoutItems}
          onClose={() => setCheckoutOpen(false)}
          onOrderCreated={handleOrderCreated}
          user={user}
        />
      )}

      <main className="flex-1 pt-16 md:pt-20">
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                onAddToCart={handleAddToCart}
                onViewDetail={handleViewDetail}
                isInCart={isInCart}
              />
            }
          />
          <Route
            path="/vehicules"
            element={
              <CatalogPage
                categoryFilter="vehicles"
                pageTitle="Nos Véhicules"
                pageDescription="Berlines, SUV, 4x4, Pick-up, Utilitaires et bien plus"
                onAddToCart={handleAddToCart}
                onViewDetail={handleViewDetail}
                isInCart={isInCart}
              />
            }
          />
          <Route
            path="/accessoires"
            element={
              <CatalogPage
                categoryFilter="accessories"
                pageTitle="Accessoires Automobiles"
                pageDescription="Équipements et accessoires pour votre véhicule"
                onAddToCart={handleAddToCart}
                onViewDetail={handleViewDetail}
                isInCart={isInCart}
              />
            }
          />
          <Route
            path="/produit/:id"
            element={<ProductDetailPage onAddToCart={handleAddToCart} isInCart={isInCart} />}
          />
          <Route
            path="/offres-express"
            element={
              <ExpressOffersPage
                onAddToCart={handleAddToCart}
                onViewDetail={handleViewDetail}
                isInCart={isInCart}
              />
            }
          />
          <Route path="/actualites" element={<NewsPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/connexion" element={<AccountAccessPage mode="login" />} />
          <Route path="/inscription" element={<AccountAccessPage mode="register" />} />
          <Route path="/profil" element={<ProfilePage />} />
          <Route path="/messagerie" element={<InboxPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </AuthProvider>
  );
}
