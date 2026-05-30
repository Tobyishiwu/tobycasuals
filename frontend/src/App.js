import React, { useState, useEffect, useContext, createContext, useCallback } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { products as productsApi, categories as categoriesApi, orders as ordersApi, stats as statsApi } from './api';

// ─── CUSTOM RESPONSIVE MEDIA QUERY HOOK ──────────────────────────────────────
function useMobile() {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const checkSize = () => setIsMobile(window.innerWidth <= 768);
    checkSize();
    window.addEventListener('resize', checkSize);
    return () => window.removeEventListener('resize', checkSize);
  }, []);
  return isMobile;
}

// ─── CART CONTEXT ─────────────────────────────────────────────────────────────
const CartContext = createContext(null);

function CartProvider({ children }) {
  const [cart, setCart] = useState([]);

  const addToCart = (product, size, quantity = 1) => {
    setCart(prev => {
      const existing = prev.find(i => i.product.id === product.id && i.size === size);
      if (existing) return prev.map(i => i.product.id === product.id && i.size === size ? { ...i, quantity: i.quantity + quantity } : i);
      return [...prev, { product, size, quantity }];
    });
  };

  const removeFromCart = (productId, size) => setCart(prev => prev.filter(i => !(i.product.id === productId && i.size === size)));
  const updateQty = (productId, size, quantity) => {
    if (quantity < 1) return removeFromCart(productId, size);
    setCart(prev => prev.map(i => i.product.id === productId && i.size === size ? { ...i, quantity } : i));
  };
  const clearCart = () => setCart([]);
  const total = cart.reduce((sum, i) => sum + parseFloat(i.product.price) * i.quantity, 0);
  const count = cart.reduce((sum, i) => sum + i.quantity, 0);

  return <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQty, clearCart, total, count }}>{children}</CartContext.Provider>;
}

const useCart = () => useContext(CartContext);

// ─── THEME ────────────────────────────────────────────────────────────────────
const C = {
  bg: '#0a0a0a', surface: '#111111', surface2: '#1a1a1a',
  border: '#2a2a2a', text: '#f5f5f0', muted: '#888',
  gold: '#c9a84c', goldLight: '#e8c97e', goldDark: '#9a7a32',
  danger: '#ef4444', success: '#22c55e',
};

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const fmt = (n) => `₦${Number(n).toLocaleString()}`;

const GoldBtn = ({ children, onClick, outline = false, small = false, full = false, disabled = false, style = {} }) => (
  <button onClick={onClick} disabled={disabled} style={{
    padding: small ? '8px 16px' : '12px 28px',
    background: outline ? 'transparent' : `linear-gradient(135deg, ${C.gold}, ${C.goldDark})`,
    color: outline ? C.gold : '#0a0a0a',
    border: `1px solid ${C.gold}`,
    borderRadius: 2, cursor: disabled ? 'not-allowed' : 'pointer',
    fontSize: small ? 12 : 13, fontWeight: 700, letterSpacing: 2,
    textTransform: 'uppercase', width: full ? '100%' : 'auto',
    opacity: disabled ? 0.5 : 1, transition: 'all 0.2s', ...style
  }}>{children}</button>
);

const DarkBtn = ({ children, onClick, small = false, full = false, style = {} }) => (
  <button onClick={onClick} style={{
    padding: small ? '7px 14px' : '11px 24px',
    background: C.surface2, color: C.muted,
    border: `1px solid ${C.border}`,
    borderRadius: 2, cursor: 'pointer',
    fontSize: small ? 12 : 13, fontWeight: 600, letterSpacing: 1,
    width: full ? '100%' : 'auto', transition: 'all 0.2s', ...style
  }}>{children}</button>
);

const Inp = ({ label, ...props }) => (
  <div style={{ marginBottom: 16, width: '100%', boxSizing: 'border-box' }}>
    {label && <label style={{ fontSize: 11, fontWeight: 700, color: C.muted, display: 'block', marginBottom: 6, letterSpacing: 2, textTransform: 'uppercase' }}>{label}</label>}
    <input {...props} style={{ width: '100%', padding: '12px 16px', background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 2, fontSize: 14, boxSizing: 'border-box', fontFamily: 'inherit', color: C.text, outline: 'none', ...props.style }} />
  </div>
);

const Sel = ({ label, children, ...props }) => (
  <div style={{ marginBottom: 16, width: '100%', boxSizing: 'border-box' }}>
    {label && <label style={{ fontSize: 11, fontWeight: 700, color: C.muted, display: 'block', marginBottom: 6, letterSpacing: 2, textTransform: 'uppercase' }}>{label}</label>}
    <select {...props} style={{ width: '100%', padding: '12px 16px', background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 2, fontSize: 14, boxSizing: 'border-box', fontFamily: 'inherit', color: C.text, outline: 'none', ...props.style }}>{children}</select>
  </div>
);

const STATUS_COLORS = {
  pending: '#f59e0b', confirmed: '#3b82f6', processing: '#8b5cf6',
  shipped: '#0ea5e9', delivered: '#22c55e', cancelled: '#ef4444',
};

// ─── AUTH PAGE ────────────────────────────────────────────────────────────────
function AuthPage() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ username: '', email: '', password: '', password2: '', first_name: '', last_name: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const isMobile = useMobile();

  const handle = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      if (mode === 'login') await login({ username: form.username, password: form.password });
      else await register(form);
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', background: C.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: isMobile ? 12 : 16 }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        <div style={{ textAlign: 'center', marginBottom: isMobile ? 24 : 40 }}>
          <div style={{ fontSize: 11, letterSpacing: 8, color: C.gold, marginBottom: 12, textTransform: 'uppercase' }}>Est. 2024</div>
          <h1 style={{ margin: 0, fontSize: isMobile ? 28 : 36, fontWeight: 900, color: C.text, letterSpacing: 4, textTransform: 'uppercase' }}>TobyCasuals</h1>
          <div style={{ width: 60, height: 1, background: C.gold, margin: '16px auto' }} />
          <p style={{ color: C.muted, fontSize: 12, letterSpacing: 2, textTransform: 'uppercase' }}>Premium Men's Fashion</p>
        </div>

        <div style={{ background: C.surface, border: `1px solid ${C.border}`, padding: isMobile ? 20 : 32, boxSizing: 'border-box' }}>
          <div style={{ display: 'flex', marginBottom: 28, borderBottom: `1px solid ${C.border}` }}>
            {['login', 'register'].map(m => (
              <button key={m} onClick={() => setMode(m)} style={{ flex: 1, padding: '12px 0', border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 11, fontWeight: 700, letterSpacing: 3, textTransform: 'uppercase', color: mode === m ? C.gold : C.muted, borderBottom: `2px solid ${mode === m ? C.gold : 'transparent'}`, marginBottom: -1, transition: 'all 0.2s' }}>
                {m === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>

          {error && <div style={{ background: '#fef2f2', color: C.danger, padding: '10px 14px', marginBottom: 16, fontSize: 13, border: '1px solid #fecaca' }}>{error}</div>}

          <form onSubmit={handle}>
            {mode === 'register' && (
              <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? 0 : 12 }}>
                <Inp label="First Name" placeholder="First name" value={form.first_name} onChange={e => setForm({ ...form, first_name: e.target.value })} />
                <Inp label="Last Name" placeholder="Last name" value={form.last_name} onChange={e => setForm({ ...form, last_name: e.target.value })} />
              </div>
            )}
            <Inp label="Username" required placeholder="Enter username" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} />
            {mode === 'register' && <Inp label="Email" type="email" placeholder="Enter email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />}
            <Inp label="Password" required type="password" placeholder="Enter password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
            {mode === 'register' && <Inp label="Confirm Password" required type="password" placeholder="Confirm password" value={form.password2} onChange={e => setForm({ ...form, password2: e.target.value })} />}
            <GoldBtn full disabled={loading} style={{ marginTop: 8 }}>
              {loading ? 'Please wait...' : mode === 'login' ? 'Enter The Store' : 'Create Account'}
            </GoldBtn>
          </form>
        </div>

        <p style={{ textAlign: 'center', color: C.muted, fontSize: 11, marginTop: 24, letterSpacing: 1, lineHeight: 1.5 }}>
          Admin: admin / admin123 &nbsp;·&nbsp; Customer: john / customer123
        </p>
      </div>
    </div>
  );
}

// ─── NAV ──────────────────────────────────────────────────────────────────────
function Nav({ page, setPage, user, logout }) {
  const { count } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isMobile = useMobile();

  const handleNav = (targetPage) => {
    setPage(targetPage);
    setMobileMenuOpen(false);
  };

  return (
    <nav style={{ background: C.surface, borderBottom: `1px solid ${C.border}`, position: 'sticky', top: 0, zIndex: 100 }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 16px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'between' }}>
        
        {/* Brand */}
        <button onClick={() => handleNav('home')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: C.text, padding: 0 }}>
          <div style={{ fontWeight: 900, fontSize: 18, letterSpacing: 3, textTransform: 'uppercase', color: C.text }}>
            TOBY<span style={{ color: C.gold }}>CASUALS</span>
          </div>
        </button>

        <div style={{ flex: 1 }} />

        {/* Desktop Nav Links */}
        {!isMobile && (
          <div style={{ display: 'flex', gap: 24, alignItems: 'center', marginRight: 24 }}>
            {['home', 'shop'].map(p => (
              <button key={p} onClick={() => handleNav(p)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: page === p ? C.gold : C.muted, transition: 'color 0.2s' }}>
                {p === 'home' ? 'Home' : 'Shop'}
              </button>
            ))}
            {user?.role === 'admin' && (
              <button onClick={() => handleNav('admin')} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: page === 'admin' ? C.gold : C.muted }}>
                Admin
              </button>
            )}
            <button onClick={() => handleNav('orders')} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: page === 'orders' ? C.gold : C.muted }}>
              Orders
            </button>
          </div>
        )}

        {/* Cart, Dynamic Logout & Hamburger Icon */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button onClick={() => handleNav('cart')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: C.text, position: 'relative', fontSize: 20 }}>
            🛍️
            {count > 0 && (
              <span style={{ position: 'absolute', top: -6, right: -8, background: C.gold, color: '#000', borderRadius: '50%', width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700 }}>{count}</span>
            )}
          </button>
          
          {!isMobile && (
            <button onClick={logout} style={{ background: 'none', border: `1px solid ${C.border}`, color: C.muted, padding: '6px 14px', cursor: 'pointer', fontSize: 11, letterSpacing: 1, textTransform: 'uppercase' }}>
              Out
            </button>
          )}

          {isMobile && (
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} style={{ background: 'none', border: 'none', color: C.text, fontSize: 22, cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
              {mobileMenuOpen ? '✕' : '☰'}
            </button>
          )}
        </div>
      </div>

      {/* Mobile Drawer Menu Accordion */}
      {isMobile && mobileMenuOpen && (
        <div style={{ background: C.surface2, borderBottom: `1px solid ${C.border}`, display: 'flex', flexDirection: 'column', padding: '8px 16px' }}>
          {['home', 'shop', 'orders'].map(p => (
            <button key={p} onClick={() => handleNav(p)} style={{ background: 'none', border: 'none', textAlign: 'left', padding: '12px 0', fontSize: 12, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: page === p ? C.gold : C.text }}>
              {p === 'home' ? 'Home' : p === 'shop' ? 'Shop Collection' : 'My Orders'}
            </button>
          ))}
          {user?.role === 'admin' && (
            <button onClick={() => handleNav('admin')} style={{ background: 'none', border: 'none', textAlign: 'left', padding: '12px 0', fontSize: 12, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: page === 'admin' ? C.gold : C.text }}>
              Admin Panel
            </button>
          )}
          <button onClick={logout} style={{ background: 'none', border: 'none', textAlign: 'left', padding: '12px 0', fontSize: 12, fontWeight: 700, color: C.danger, letterSpacing: 2, textTransform: 'uppercase' }}>
            Logout Account
          </button>
        </div>
      )}
    </nav>
  );
}

// ─── PRODUCT CARD ─────────────────────────────────────────────────────────────
function ProductCard({ product, onClick }) {
  const isMobile = useMobile();
  return (
    <div onClick={onClick} style={{ background: C.surface, border: `1px solid ${C.border}`, cursor: 'pointer', transition: 'all 0.2s', overflow: 'hidden', width: '100%', boxSizing: 'border-box' }}
      onMouseEnter={e => e.currentTarget.style.borderColor = C.gold}
      onMouseLeave={e => e.currentTarget.style.borderColor = C.border}>
      <div style={{ position: 'relative', paddingBottom: '120%', overflow: 'hidden', background: C.surface2 }}>
        <img src={product.image_url || 'https://images.unsplash.com/photo-1617137968427-85924c800a22?w=500&q=80'} alt={product.name}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s' }}
          onMouseEnter={e => !isMobile && (e.target.style.transform = 'scale(1.05)')}
          onMouseLeave={e => !isMobile && (e.target.style.transform = 'scale(1)')}
        />
        {product.is_new && <span style={{ position: 'absolute', top: isMobile ? 8 : 12, left: isMobile ? 8 : 12, background: C.gold, color: '#000', fontSize: 9, fontWeight: 700, padding: '3px 8px', letterSpacing: 2 }}>NEW</span>}
        {product.discount_percent > 0 && <span style={{ position: 'absolute', top: isMobile ? 8 : 12, right: isMobile ? 8 : 12, background: C.danger, color: '#fff', fontSize: 9, fontWeight: 700, padding: '3px 8px', letterSpacing: 1 }}>-{product.discount_percent}%</span>}
      </div>
      <div style={{ padding: isMobile ? 12 : '14px 16px 16px' }}>
        <div style={{ fontSize: 10, color: C.gold, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 4 }}>{product.category_name}</div>
        <div style={{ fontSize: isMobile ? 13 : 14, fontWeight: 600, color: C.text, marginBottom: 8, lineHeight: 1.3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{product.name}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: isMobile ? 14 : 16, fontWeight: 700, color: C.gold }}>{fmt(product.price)}</span>
          {product.original_price && <span style={{ fontSize: 12, color: C.muted, textDecoration: 'line-through' }}>{fmt(product.original_price)}</span>}
        </div>
      </div>
    </div>
  );
}

// ─── HOME PAGE ────────────────────────────────────────────────────────────────
function HomePage({ setPage, setSelectedProduct }) {
  const [featured, setFeatured] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [loading, setLoading] = useState(true);
  const isMobile = useMobile();

  useEffect(() => {
    Promise.all([productsApi.featured(), productsApi.newArrivals()])
      .then(([f, n]) => {
        setFeatured(Array.isArray(f) ? f : (f?.results || []));
        setNewArrivals(Array.isArray(n) ? n : (n?.results || []));
        setLoading(false);
      }).catch(() => setLoading(false));
  }, []);

  const handleProduct = (product) => { setSelectedProduct(product); setPage('product'); };

  return (
    <div>
      {/* Hero */}
      <div style={{ minHeight: isMobile ? '60vh' : '80vh', background: `linear-gradient(135deg, ${C.bg} 0%, #0f0f0f 50%, #111 100%)`, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '40px 16px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, rgba(201,168,76,0.08) 0%, transparent 70%)' }} />
        <div style={{ position: 'relative', maxWidth: 700, width: '100%' }}>
          <div style={{ fontSize: 11, letterSpacing: isMobile ? 5 : 8, color: C.gold, marginBottom: 20, textTransform: 'uppercase' }}>Premium Men's Collection</div>
          <h1 style={{ margin: '0 0 20px', fontSize: isMobile ? '32px' : '52px', fontWeight: 900, color: C.text, letterSpacing: 4, textTransform: 'uppercase', lineHeight: 1.1 }}>
            Dress Like<br /><span style={{ color: C.gold }}>Royalty</span>
          </h1>
          <div style={{ width: 60, height: 1, background: C.gold, margin: '0 auto 24px' }} />
          <p style={{ color: C.muted, fontSize: isMobile ? 13 : 15, lineHeight: 1.7, marginBottom: 36, maxWidth: 500, margin: '0 auto 36px', padding: '0 8px' }}>
            Curated luxury menswear for the discerning gentleman. From tailored suits to premium streetwear.
          </p>
          <GoldBtn onClick={() => setPage('shop')}>Shop The Collection</GoldBtn>
        </div>
      </div>

      {/* Featured Pieces */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: isMobile ? '40px 16px' : '60px 16px' }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ fontSize: 10, letterSpacing: 6, color: C.gold, marginBottom: 10, textTransform: 'uppercase' }}>Handpicked</div>
          <h2 style={{ margin: 0, fontSize: isMobile ? 22 : 28, fontWeight: 800, color: C.text, letterSpacing: 2, textTransform: 'uppercase' }}>Featured Pieces</h2>
          <div style={{ width: 40, height: 1, background: C.gold, margin: '16px auto 0' }} />
        </div>
        {loading ? <div style={{ textAlign: 'center', color: C.muted, padding: 40 }}>Loading...</div> : (
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(auto-fill, minmax(240px, 1fr))', gap: isMobile ? 12 : 20 }}>
            {featured.slice(0, 4).map(p => <ProductCard key={p.id} product={p} onClick={() => handleProduct(p)} />)}
          </div>
        )}
        <div style={{ textAlign: 'center', marginTop: 36 }}>
          <DarkBtn onClick={() => setPage('shop')}>View All Products</DarkBtn>
        </div>
      </div>

      {/* New Arrivals */}
      {newArrivals.length > 0 && (
        <div style={{ background: C.surface, borderTop: `1px solid ${C.border}`, borderBottom: `1px solid ${C.border}` }}>
          <div style={{ maxWidth: 1200, margin: '0 auto', padding: isMobile ? '40px 16px' : '60px 16px' }}>
            <div style={{ textAlign: 'center', marginBottom: 40 }}>
              <div style={{ fontSize: 10, letterSpacing: 6, color: C.gold, marginBottom: 10, textTransform: 'uppercase' }}>Just Dropped</div>
              <h2 style={{ margin: 0, fontSize: isMobile ? 22 : 28, fontWeight: 800, color: C.text, letterSpacing: 2, textTransform: 'uppercase' }}>New Arrivals</h2>
              <div style={{ width: 40, height: 1, background: C.gold, margin: '16px auto 0' }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(auto-fill, minmax(240px, 1fr))', gap: isMobile ? 12 : 20 }}>
              {newArrivals.slice(0, 4).map(p => <ProductCard key={p.id} product={p} onClick={() => handleProduct(p)} />)}
            </div>
          </div>
        </div>
      )}

      {/* Brand Strip */}
      <div style={{ background: C.gold, padding: '20px 16px', textAlign: 'center' }}>
        <div style={{ fontSize: isMobile ? 10 : 12, fontWeight: 700, letterSpacing: isMobile ? 1.5 : 4, color: '#000', textTransform: 'uppercase', lineHeight: 1.5 }}>
          Free Delivery on Orders Above ₦50,000 &nbsp;·&nbsp; Premium Quality Guaranteed &nbsp;·&nbsp; Easy Returns
        </div>
      </div>
    </div>
  );
}

// ─── SHOP PAGE ────────────────────────────────────────────────────────────────
function ShopPage({ setPage, setSelectedProduct }) {
  const [productList, setProductList] = useState([]);
  const [catList, setCatList] = useState([]);
  const [activecat, setActiveCat] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('');
  const [loading, setLoading] = useState(true);
  const isMobile = useMobile();

  useEffect(() => {
    categoriesApi.list().then(data => setCatList(Array.isArray(data) ? data : (data?.results || [])));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (activecat) params.append('category', activecat);
    if (search) params.append('search', search);
    if (sort) params.append('ordering', sort);
    productsApi.list(params.toString())
      .then(data => { setProductList(Array.isArray(data) ? data : (data?.results || [])); setLoading(false); })
      .catch(() => setLoading(false));
  }, [activecat, search, sort]);

  const handleProduct = (product) => { setSelectedProduct(product); setPage('product'); };

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: isMobile ? '24px 16px' : '40px 16px' }}>
      <div style={{ marginBottom: 32 }}>
        <div style={{ fontSize: 10, letterSpacing: 6, color: C.gold, marginBottom: 8, textTransform: 'uppercase' }}>TobyCasuals</div>
        <h1 style={{ margin: 0, fontSize: isMobile ? 24 : 28, fontWeight: 800, color: C.text, letterSpacing: 2, textTransform: 'uppercase' }}>The Collection</h1>
        <div style={{ width: 40, height: 1, background: C.gold, marginTop: 14 }} />
      </div>

      {/* Responsive Filters Stack */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 32, flexDirection: isMobile ? 'column' : 'row', alignItems: 'stretch' }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..." style={{ padding: '12px 16px', background: C.surface, border: `1px solid ${C.border}`, color: C.text, fontSize: 13, outline: 'none', flex: 2, fontFamily: 'inherit', boxSizing: 'border-box' }} />
        <select value={sort} onChange={e => setSort(e.target.value)} style={{ padding: '12px 16px', background: C.surface, border: `1px solid ${C.border}`, color: C.text, fontSize: 13, outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', height: 45 }}>
          <option value="">Sort by</option>
          <option value="price">Price: Low to High</option>
          <option value="-price">Price: High to Low</option>
          <option value="-created_at">Newest First</option>
        </select>
      </div>

      {/* Category Tabs Swipe Container */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 32, overflowX: 'auto', WebkitOverflowScrolling: 'touch', paddingBottom: 8 }}>
        <button onClick={() => setActiveCat('')} style={{ padding: '8px 18px', background: activecat === '' ? C.gold : 'transparent', color: activecat === '' ? '#000' : C.muted, border: `1px solid ${activecat === '' ? C.gold : C.border}`, cursor: 'pointer', fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', whiteSpace: 'nowrap', transition: 'all 0.2s' }}>
          All
        </button>
        {catList.map(cat => (
          <button key={cat.id} onClick={() => setActiveCat(String(cat.id))} style={{ padding: '8px 18px', background: activecat === String(cat.id) ? C.gold : 'transparent', color: activecat === String(cat.id) ? '#000' : C.muted, border: `1px solid ${activecat === String(cat.id) ? C.gold : C.border}`, cursor: 'pointer', fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', whiteSpace: 'nowrap', transition: 'all 0.2s' }}>
            {cat.name}
          </button>
        ))}
      </div>

      {loading ? <div style={{ textAlign: 'center', color: C.muted, padding: 60 }}>Loading collection...</div> : (
        <>
          <div style={{ fontSize: 12, color: C.muted, marginBottom: 20, letterSpacing: 1 }}>{productList.length} PIECES</div>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(auto-fill, minmax(220px, 1fr))', gap: isMobile ? 12 : 20 }}>
            {productList.map(p => <ProductCard key={p.id} product={p} onClick={() => handleProduct(p)} />)}
          </div>
          {productList.length === 0 && <div style={{ textAlign: 'center', color: C.muted, padding: 60, fontSize: 14 }}>No products found</div>}
        </>
      )}
    </div>
  );
}

// ─── PRODUCT DETAIL ───────────────────────────────────────────────────────────
function ProductPage({ product, setPage }) {
  const { addToCart } = useCart();
  const [selectedSize, setSelectedSize] = useState('');
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const isMobile = useMobile();

  if (!product) return null;

  const sizes = product.sizes_list || product.sizes?.split(',').map(s => s.trim()) || [];

  const handleAdd = () => {
    if (!selectedSize) { alert('Please select a size'); return; }
    addToCart(product, selectedSize, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: isMobile ? '24px 16px' : '40px 16px' }}>
      <button onClick={() => setPage('shop')} style={{ background: 'none', border: 'none', color: C.muted, cursor: 'pointer', fontSize: 12, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 32, display: 'flex', alignItems: 'center', gap: 8, padding: 0 }}>
        ← Back to Shop
      </button>

      {/* Two Column Grid Structural Reflow */}
      <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? 32 : 48 }}>
        {/* Product Image Frame */}
        <div style={{ flex: 1, position: 'relative', width: '100%' }}>
          <img src={product.image_url || 'https://images.unsplash.com/photo-1617137968427-85924c800a22?w=600&q=80'} alt={product.name}
            style={{ width: '100%', aspectRatio: '4/5', objectFit: 'cover', display: 'block' }} />
          {product.is_new && <span style={{ position: 'absolute', top: 16, left: 16, background: C.gold, color: '#000', fontSize: 10, fontWeight: 700, padding: '4px 10px', letterSpacing: 2 }}>NEW ARRIVAL</span>}
          {product.discount_percent > 0 && <span style={{ position: 'absolute', top: 16, right: 16, background: C.danger, color: '#fff', fontSize: 10, fontWeight: 700, padding: '4px 10px', letterSpacing: 1 }}>-{product.discount_percent}% OFF</span>}
        </div>

        {/* Product Meta Content */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div>
            <div style={{ fontSize: 11, color: C.gold, letterSpacing: 3, textTransform: 'uppercase', marginBottom: 8 }}>{product.category_name}</div>
            <h1 style={{ margin: '0 0 16px', fontSize: isMobile ? 24 : 28, fontWeight: 800, color: C.text, lineHeight: 1.2 }}>{product.name}</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <span style={{ fontSize: isMobile ? 24 : 28, fontWeight: 700, color: C.gold }}>{fmt(product.price)}</span>
              {product.original_price && <span style={{ fontSize: 18, color: C.muted, textDecoration: 'line-through' }}>{fmt(product.original_price)}</span>}
            </div>
          </div>

          <div style={{ width: '100%', height: 1, background: C.border }} />

          <div>
            <p style={{ color: C.muted, fontSize: 14, lineHeight: 1.8, margin: 0 }}>{product.description}</p>
          </div>

          {/* Sizes Accent */}
          <div>
            <div style={{ fontSize: 11, letterSpacing: 2, color: C.muted, textTransform: 'uppercase', marginBottom: 12 }}>Select Size</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {sizes.map(size => (
                <button key={size} onClick={() => setSelectedSize(size)} style={{ width: 48, height: 48, border: `1px solid ${selectedSize === size ? C.gold : C.border}`, background: selectedSize === size ? C.gold : 'transparent', color: selectedSize === size ? '#000' : C.muted, cursor: 'pointer', fontSize: 12, fontWeight: 700, transition: 'all 0.2s' }}>
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Incrementors */}
          <div>
            <div style={{ fontSize: 11, letterSpacing: 2, color: C.muted, textTransform: 'uppercase', marginBottom: 12 }}>Quantity</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 0, width: 'fit-content', border: `1px solid ${C.border}` }}>
              <button onClick={() => setQty(Math.max(1, qty - 1))} style={{ width: 40, height: 40, background: C.surface2, border: 'none', color: C.text, cursor: 'pointer', fontSize: 18 }}>−</button>
              <span style={{ width: 48, textAlign: 'center', color: C.text, fontSize: 15, fontWeight: 600 }}>{qty}</span>
              <button onClick={() => setQty(qty + 1)} style={{ width: 40, height: 40, background: C.surface2, border: 'none', color: C.text, cursor: 'pointer', fontSize: 18 }}>+</button>
            </div>
          </div>

          <GoldBtn full onClick={handleAdd}>
            {added ? '✓ Added to Cart' : 'Add to Cart'}
          </GoldBtn>

          <div style={{ fontSize: 12, color: C.muted, lineHeight: 1.8, marginTop: 8 }}>
            <div>🚚 Free delivery on orders above ₦50,000</div>
            <div>↩️ Easy 14-day returns</div>
            <div>✅ Premium quality guaranteed</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── CART PAGE ────────────────────────────────────────────────────────────────
function CartPage({ setPage }) {
  const { cart, removeFromCart, updateQty, total, clearCart } = useCart();
  const { user } = useAuth();
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [placing, setPlacing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const isMobile = useMobile();

  const placeOrder = async () => {
    if (!address.trim()) { setError('Please enter your delivery address'); return; }
    if (!phone.trim()) { setError('Please enter your phone number'); return; }
    setPlacing(true); setError('');
    try {
      await ordersApi.create({
        items: cart.map(i => ({ product: i.product.id, size: i.size, quantity: i.quantity, price: i.product.price })),
        shipping_address: address, phone,
      });
      clearCart();
      setSuccess(true);
    } catch (err) { setError(err.message); } finally { setPlacing(false); }
  };

  if (success) return (
    <div style={{ maxWidth: 500, margin: '80px auto', padding: 16, textAlign: 'center' }}>
      <div style={{ fontSize: 56, marginBottom: 16 }}>✅</div>
      <h2 style={{ color: C.gold, margin: '0 0 10px', fontSize: 24, letterSpacing: 2, textTransform: 'uppercase' }}>Order Placed!</h2>
      <p style={{ color: C.muted, fontSize: 14, marginBottom: 28 }}>Your order has been received. We'll confirm it shortly.</p>
      <GoldBtn onClick={() => setPage('orders')}>View My Orders</GoldBtn>
    </div>
  );

  if (cart.length === 0) return (
    <div style={{ maxWidth: 500, margin: '80px auto', padding: 16, textAlign: 'center' }}>
      <div style={{ fontSize: 56, marginBottom: 16 }}>🛍️</div>
      <h2 style={{ color: C.text, margin: '0 0 10px', fontSize: 20, letterSpacing: 2, textTransform: 'uppercase' }}>Your Cart is Empty</h2>
      <p style={{ color: C.muted, fontSize: 14, marginBottom: 28 }}>Discover our premium collection</p>
      <GoldBtn onClick={() => setPage('shop')}>Shop Now</GoldBtn>
    </div>
  );

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: isMobile ? '24px 16px' : '40px 16px' }}>
      <h1 style={{ margin: '0 0 32px', fontSize: 24, fontWeight: 800, color: C.text, letterSpacing: 3, textTransform: 'uppercase' }}>Your Cart</h1>

      {/* Cart Container Flexible Core Grid System */}
      <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: 32, alignItems: 'start' }}>
        {/* Left Side: Items Line */}
        <div style={{ width: '100%', flex: 1 }}>
          {cart.map(item => (
            <div key={`${item.product.id}-${item.size}`} style={{ display: 'flex', gap: 16, padding: '20px 0', borderBottom: `1px solid ${C.border}`, alignItems: 'center' }}>
              <img src={item.product.image_url} alt={item.product.name} style={{ width: isMobile ? 65 : 80, height: isMobile ? 85 : 100, objectFit: 'cover', flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: C.text, marginBottom: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.product.name}</div>
                <div style={{ fontSize: 12, color: C.muted, marginBottom: 8 }}>Size: {item.size}</div>
                <div style={{ fontSize: 14, color: C.gold, fontWeight: 700 }}>{fmt(item.product.price)}</div>
              </div>
              
              {/* Actions Interface */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', border: `1px solid ${C.border}` }}>
                  <button onClick={() => updateQty(item.product.id, item.size, item.quantity - 1)} style={{ width: 28, height: 28, background: C.surface2, border: 'none', color: C.text, cursor: 'pointer' }}>−</button>
                  <span style={{ width: 32, textAlign: 'center', color: C.text, fontSize: 13 }}>{item.quantity}</span>
                  <button onClick={() => updateQty(item.product.id, item.size, item.quantity + 1)} style={{ width: 28, height: 28, background: C.surface2, border: 'none', color: C.text, cursor: 'pointer' }}>+</button>
                </div>
                <button onClick={() => removeFromCart(item.product.id, item.size)} style={{ background: 'none', border: 'none', color: C.muted, cursor: 'pointer', fontSize: 11, letterSpacing: 1, padding: 0 }}>Remove</button>
              </div>
            </div>
          ))}
        </div>

        {/* Right Side Summary Panel */}
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, padding: 24, width: '100%', maxWidth: isMobile ? '100%' : 340, boxSizing: 'border-box' }}>
          <h3 style={{ margin: '0 0 20px', color: C.text, fontSize: 14, letterSpacing: 2, textTransform: 'uppercase' }}>Order Summary</h3>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13, color: C.muted }}>
            <span>Subtotal</span><span>{fmt(total)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, fontSize: 13, color: C.muted }}>
            <span>Delivery</span><span>{total >= 50000 ? 'FREE' : fmt(2500)}</span>
          </div>
          <div style={{ height: 1, background: C.border, marginBottom: 16 }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24, fontSize: 16, fontWeight: 700 }}>
            <span style={{ color: C.text }}>Total</span>
            <span style={{ color: C.gold }}>{fmt(total >= 50000 ? total : total + 2500)}</span>
          </div>

          {error && <div style={{ background: '#fef2f2', color: C.danger, padding: '8px 12px', marginBottom: 14, fontSize: 12 }}>{error}</div>}

          <Inp label="Delivery Address" placeholder="Enter full delivery address" value={address} onChange={e => setAddress(e.target.value)} />
          <Inp label="Phone Number" placeholder="+234 800 000 0000" value={phone} onChange={e => setPhone(e.target.value)} />

          <GoldBtn full onClick={placeOrder} disabled={placing}>
            {placing ? 'Placing Order...' : 'Place Order'}
          </GoldBtn>
        </div>
      </div>
    </div>
  );
}

// ─── ORDERS PAGE ──────────────────────────────────────────────────────────────
function OrdersPage() {
  const [orderList, setOrderList] = useState([]);
  const [loading, setLoading] = useState(true);
  const isMobile = useMobile();

  useEffect(() => {
    ordersApi.list().then(data => {
      setOrderList(Array.isArray(data) ? data : (data?.results || []));
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ textAlign: 'center', padding: 60, color: C.muted }}>Loading orders...</div>;

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '40px 16px' }}>
      <h1 style={{ margin: '0 0 32px', fontSize: 24, fontWeight: 800, color: C.text, letterSpacing: 3, textTransform: 'uppercase' }}>My Orders</h1>
      {orderList.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 60, color: C.muted }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>📦</div>
          <div>No orders yet</div>
        </div>
      ) : orderList.map(order => (
        <div key={order.id} style={{ background: C.surface, border: `1px solid ${C.border}`, padding: isMobile ? 16 : 20, marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: isMobile ? 'stretch' : 'flex-start', flexDirection: isMobile ? 'column' : 'row', gap: 12, marginBottom: 16 }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: C.text, marginBottom: 4 }}>Order #{order.id}</div>
              <div style={{ fontSize: 12, color: C.muted }}>{new Date(order.created_at).toLocaleDateString('en-NG', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
            </div>
            <div style={{ display: 'flex', alignItems: isMobile ? 'left' : 'center', justifyContent: 'space-between', gap: 12, borderTop: isMobile ? `1px solid ${C.border}` : 'none', paddingTop: isMobile ? 12 : 0 }}>
              <span style={{ fontSize: 11, fontWeight: 700, padding: '4px 12px', background: `${STATUS_COLORS[order.status]}22`, color: STATUS_COLORS[order.status], letterSpacing: 1, textTransform: 'uppercase', height: 'fit-content' }}>{order.status}</span>
              <span style={{ fontSize: 16, fontWeight: 700, color: C.gold }}>{fmt(order.total_amount)}</span>
            </div>
          </div>
          {order.items?.map(item => (
            <div key={item.id} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '10px 0', borderTop: `1px solid ${C.border}` }}>
              <img src={item.product_image} alt={item.product_name} style={{ width: 50, height: 60, objectFit: 'cover' }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, color: C.text, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.product_name}</div>
                <div style={{ fontSize: 12, color: C.muted }}>Size: {item.size} · Qty: {item.quantity}</div>
              </div>
              <div style={{ fontSize: 13, color: C.gold, fontWeight: 600, flexShrink: 0 }}>{fmt(item.subtotal)}</div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

// ─── ADMIN DASHBOARD ──────────────────────────────────────────────────────────
function AdminPage() {
  const [tab, setTab] = useState('overview');
  const [statData, setStatData] = useState({});
  const [productList, setProductList] = useState([]);
  const [orderList, setOrderList] = useState([]);
  const [catList, setCatList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNewProduct, setShowNewProduct] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: '', description: '', price: '', original_price: '', category: '', image_url: '', sizes: 'S,M,L,XL', stock: 10, is_featured: false, is_new: false });
  const [error, setError] = useState('');
  const isMobile = useMobile();

  useEffect(() => {
    Promise.all([statsApi.get(), productsApi.list(), ordersApi.list(), categoriesApi.list()])
      .then(([s, p, o, c]) => {
        setStatData(s);
        setProductList(Array.isArray(p) ? p : (p?.results || []));
        setOrderList(Array.isArray(o) ? o : (o?.results || []));
        setCatList(Array.isArray(c) ? c : (c?.results || []));
        setLoading(false);
      }).catch(() => setLoading(false));
  }, []);

  const createProduct = async (e) => {
    e.preventDefault();
    try {
      const p = await productsApi.create({ ...newProduct, price: parseFloat(newProduct.price), original_price: newProduct.original_price ? parseFloat(newProduct.original_price) : null, stock: parseInt(newProduct.stock) });
      setProductList([p, ...productList]);
      setShowNewProduct(false);
      setNewProduct({ name: '', description: '', price: '', original_price: '', category: '', image_url: '', sizes: 'S,M,L,XL', stock: 10, is_featured: false, is_new: false });
    } catch (err) { setError(err.message); }
  };

  const deleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try { await productsApi.delete(id); setProductList(prev => prev.filter(p => p.id !== id)); }
    catch (err) { setError(err.message); }
  };

  const updateOrderStatus = async (id, status) => {
    try {
      await ordersApi.updateStatus(id, status);
      setOrderList(prev => prev.map(o => o.id === id ? { ...o, status } : o));
    } catch (err) { setError(err.message); }
  };

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: isMobile ? '24px 16px' : '40px 16px' }}>
      <div style={{ marginBottom: 32 }}>
        <div style={{ fontSize: 10, letterSpacing: 6, color: C.gold, marginBottom: 8, textTransform: 'uppercase' }}>Dashboard</div>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800, color: C.text, letterSpacing: 2, textTransform: 'uppercase' }}>Admin Panel</h1>
        <div style={{ width: 40, height: 1, background: C.gold, marginTop: 12 }} />
      </div>

      {error && <div style={{ background: '#fef2f2', color: C.danger, padding: '10px 16px', marginBottom: 20, fontSize: 13 }}>{error}<button onClick={() => setError('')} style={{ background: 'none', border: 'none', color: C.danger, marginLeft: 8, cursor: 'pointer', fontWeight: 700 }}>✕</button></div>}

      {/* Stats Adaptive Metrics Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12, marginBottom: 32 }}>
        {[
          { label: 'Products', value: statData.total_products || 0 },
          { label: 'Orders', value: statData.total_orders || 0 },
          { label: 'Customers', value: statData.total_customers || 0 },
          { label: 'Pending Orders', value: statData.pending_orders || 0 },
          { label: 'Revenue', value: `₦${Number(statData.total_revenue || 0).toLocaleString()}`, full: isMobile },
        ].map((s, idx) => (
          <div key={s.label} style={{ background: C.surface, border: `1px solid ${C.border}`, padding: '16px', textAlign: 'center', gridColumn: s.full ? '1 / -1' : 'auto' }}>
            <div style={{ fontSize: 9, letterSpacing: 2, color: C.muted, textTransform: 'uppercase', marginBottom: 8 }}>{s.label}</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: C.gold }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0, marginBottom: 28, borderBottom: `1px solid ${C.border}`, overflowX: 'auto' }}>
        {['overview', 'products', 'orders'].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{ padding: '12px 20px', border: 'none', background: 'transparent', color: tab === t ? C.gold : C.muted, fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', cursor: 'pointer', borderBottom: `2px solid ${tab === t ? C.gold : 'transparent'}`, marginBottom: -1, whiteSpace: 'nowrap' }}>
            {t}
          </button>
        ))}
      </div>

      {loading && <div style={{ textAlign: 'center', padding: 40, color: C.muted }}>Loading...</div>}

      {tab === 'products' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div style={{ fontSize: 13, color: C.muted }}>{productList.length} products</div>
            <GoldBtn small onClick={() => setShowNewProduct(!showNewProduct)}>+ Add Product</GoldBtn>
          </div>

          {showNewProduct && (
            <div style={{ background: C.surface, border: `1px solid ${C.border}`, padding: isMobile ? 16 : 24, marginBottom: 24, boxSizing: 'border-box' }}>
              <h3 style={{ margin: '0 0 20px', color: C.text, fontSize: 14, letterSpacing: 2, textTransform: 'uppercase' }}>New Product</h3>
              <form onSubmit={createProduct}>
                <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: isMobile ? 0 : 16 }}>
                  <Inp label="Product Name *" required value={newProduct.name} onChange={e => setNewProduct({ ...newProduct, name: e.target.value })} placeholder="e.g. Black Oxford Suit" />
                  <Sel label="Category *" required value={newProduct.category} onChange={e => setNewProduct({ ...newProduct, category: e.target.value })}>
                    <option value="">Select category...</option>
                    {catList.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </Sel>
                  <Inp label="Price (₦) *" required type="number" value={newProduct.price} onChange={e => setNewProduct({ ...newProduct, price: e.target.value })} placeholder="e.g. 45000" />
                  <Inp label="Original Price (₦)" type="number" value={newProduct.original_price} onChange={e => setNewProduct({ ...newProduct, original_price: e.target.value })} placeholder="Optional — shows discount" />
                  <Inp label="Image URL" value={newProduct.image_url} onChange={e => setNewProduct({ ...newProduct, image_url: e.target.value })} placeholder="https://..." />
                  <Inp label="Sizes (comma separated)" value={newProduct.sizes} onChange={e => setNewProduct({ ...newProduct, sizes: e.target.value })} placeholder="S,M,L,XL" />
                  <Inp label="Stock" type="number" value={newProduct.stock} onChange={e => setNewProduct({ ...newProduct, stock: e.target.value })} />
                  <div style={{ display: 'flex', gap: 16, alignItems: 'center', paddingTop: isMobile ? 8 : 20, marginBottom: isMobile ? 16 : 0 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', color: C.muted, fontSize: 12, letterSpacing: 1 }}>
                      <input type="checkbox" checked={newProduct.is_featured} onChange={e => setNewProduct({ ...newProduct, is_featured: e.target.checked })} />
                      FEATURED
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', color: C.muted, fontSize: 12, letterSpacing: 1 }}>
                      <input type="checkbox" checked={newProduct.is_new} onChange={e => setNewProduct({ ...newProduct, is_new: e.target.checked })} />
                      NEW ARRIVAL
                    </label>
                  </div>
                </div>
                <div style={{ marginTop: 4, width: '100%' }}>
                  <label style={{ fontSize: 11, fontWeight: 700, color: C.muted, display: 'block', marginBottom: 6, letterSpacing: 2, textTransform: 'uppercase' }}>Description *</label>
                  <textarea required value={newProduct.description} onChange={e => setNewProduct({ ...newProduct, description: e.target.value })} rows={3} placeholder="Describe the product..." style={{ width: '100%', padding: '12px 16px', background: C.surface2, border: `1px solid ${C.border}`, color: C.text, fontSize: 14, boxSizing: 'border-box', fontFamily: 'inherit', resize: 'vertical', outline: 'none' }} />
                </div>
                <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
                  <GoldBtn>Save Product</GoldBtn>
                  <DarkBtn onClick={() => setShowNewProduct(false)}>Cancel</DarkBtn>
                </div>
              </form>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
            {productList.map(p => (
              <div key={p.id} style={{ background: C.surface, border: `1px solid ${C.border}`, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                <img src={p.image_url || 'https://images.unsplash.com/photo-1617137968427-85924c800a22?w=400&q=80'} alt={p.name} style={{ width: '100%', height: isMobile ? 130 : 160, objectFit: 'cover', display: 'block' }} />
                <div style={{ padding: 12, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: C.text, marginBottom: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</div>
                    <div style={{ fontSize: 13, color: C.gold, fontWeight: 700, marginBottom: 10 }}>{fmt(p.price)}</div>
                  </div>
                  <button onClick={() => deleteProduct(p.id)} style={{ background: 'none', border: `1px solid ${C.danger}`, color: C.danger, padding: '6px 12px', cursor: 'pointer', fontSize: 11, letterSpacing: 1, width: '100%', fontFamily: 'inherit' }}>DELETE</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div>
          <div style={{ fontSize: 13, color: C.muted, marginBottom: 20 }}>{orderList.length} total orders</div>
          {orderList.map(order => (
            <div key={order.id} style={{ background: C.surface, border: `1px solid ${C.border}`, padding: 16, marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: isMobile ? 'stretch' : 'center', flexWrap: 'wrap', flexDirection: isMobile ? 'column' : 'row', gap: 14 }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: C.text }}>Order #{order.id} — {order.customer_name}</div>
                  <div style={{ fontSize: 12, color: C.muted, marginTop: 4 }}>{new Date(order.created_at).toLocaleDateString()} · {order.items?.length} items · {fmt(order.total_amount)}</div>
                  {order.shipping_address && <div style={{ fontSize: 12, color: C.muted, marginTop: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>📍 {order.shipping_address}</div>}
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', justifyContent: isMobile ? 'space-between' : 'flex-end', borderTop: isMobile ? `1px solid ${C.border}` : 'none', paddingTop: isMobile ? 12 : 0 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, padding: '4px 12px', background: `${STATUS_COLORS[order.status]}22`, color: STATUS_COLORS[order.status], letterSpacing: 1, textTransform: 'uppercase' }}>{order.status}</span>
                  <select value={order.status} onChange={e => updateOrderStatus(order.id, e.target.value)} style={{ padding: '6px 10px', background: C.surface2, border: `1px solid ${C.border}`, color: C.text, fontSize: 11, cursor: 'pointer', fontFamily: 'inherit', height: 30 }}>
                    {['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                  </select>
                </div>
              </div>
            </div>
          ))}
          {orderList.length === 0 && !loading && <div style={{ textAlign: 'center', padding: 40, color: C.muted }}>No orders yet</div>}
        </div>
      )}

      {tab === 'overview' && (
        <div>
          <h3 style={{ color: C.text, margin: '0 0 16px', fontSize: 14, letterSpacing: 2, textTransform: 'uppercase' }}>Recent Orders</h3>
          {orderList.slice(0, 5).map(order => (
            <div key={order.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: isMobile ? 'start' : 'center', padding: '14px 0', borderBottom: `1px solid ${C.border}`, flexDirection: isMobile ? 'column' : 'row', gap: 8 }}>
              <div>
                <div style={{ fontSize: 13, color: C.text, fontWeight: 600 }}>Order #{order.id} — {order.customer_name}</div>
                <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{new Date(order.created_at).toLocaleDateString()}</div>
              </div>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', width: isMobile ? '100%' : 'auto', justifyContent: isMobile ? 'space-between' : 'flex-end' }}>
                <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', background: `${STATUS_COLORS[order.status]}22`, color: STATUS_COLORS[order.status], letterSpacing: 1 }}>{order.status}</span>
                <span style={{ color: C.gold, fontWeight: 700, fontSize: 14 }}>{fmt(order.total_amount)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
function MainApp() {
  const { user, logout, loading } = useAuth();
  const [page, setPage] = useState('home');
  const [selectedProduct, setSelectedProduct] = useState(null);

  if (loading) return (
    <div style={{ minHeight: '100vh', background: C.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontWeight: 900, fontSize: 24, letterSpacing: 4, color: C.text, textTransform: 'uppercase' }}>TOBY<span style={{ color: C.gold }}>CASUALS</span></div>
        <div style={{ color: C.muted, fontSize: 11, letterSpacing: 3, marginTop: 12, textTransform: 'uppercase' }}>Loading...</div>
      </div>
    </div>
  );

  if (!user) return <AuthPage />;

  return (
    <div style={{ minHeight: '100vh', background: C.bg, color: C.text, fontFamily: "'Segoe UI', sans-serif" }}>
      <Nav page={page} setPage={setPage} user={user} logout={logout} />
      {page === 'home' && <HomePage setPage={setPage} setSelectedProduct={setSelectedProduct} />}
      {page === 'shop' && <ShopPage setPage={setPage} setSelectedProduct={setSelectedProduct} />}
      {page === 'product' && <ProductPage product={selectedProduct} setPage={setPage} />}
      {page === 'cart' && <CartPage setPage={setPage} />}
      {page === 'orders' && <OrdersPage />}
      {page === 'admin' && user?.role === 'admin' && <AdminPage />}

      {/* Footer */}
      <footer style={{ background: C.surface, borderTop: `1px solid ${C.border}`, padding: '40px 16px', marginTop: 60, textAlign: 'center' }}>
        <div style={{ fontWeight: 900, fontSize: 20, letterSpacing: 4, color: C.text, textTransform: 'uppercase', marginBottom: 8 }}>
          TOBY<span style={{ color: C.gold }}>CASUALS</span>
        </div>
        <div style={{ fontSize: 11, color: C.muted, letterSpacing: 2, textTransform: 'uppercase' }}>Premium Men's Fashion · Est. 2024</div>
        <div style={{ fontSize: 11, color: C.muted, marginTop: 16 }}>Built with Django · Express.js · React</div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <MainApp />
      </CartProvider>
    </AuthProvider>
  );
}