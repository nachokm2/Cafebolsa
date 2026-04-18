import React, { useState, useEffect, useCallback, useRef } from 'react';
import ProductCard from './ProductCard';
import PriceTicker from './PriceTicker';
import { getProducts, getPriceHistory } from '../../services/api';
import { useWebSocket } from '../../hooks/useWebSocket';
import { useSound } from '../../hooks/useSound';
import './CustomerDashboard.css';

const CATEGORIES = ['Todos', 'Cafés', 'Tés', 'Pasteles', 'Comida', 'Bebidas'];

const CustomerDashboard = () => {
  const [products, setProducts]       = useState([]);
  const [history, setHistory]         = useState([]);
  const [loading, setLoading]         = useState(true);
  const [flashMap, setFlashMap]       = useState({});
  const [clock, setClock]             = useState(new Date());
  const [category, setCategory]       = useState('Todos');
  const [demoActive, setDemoActive]   = useState(false);
  const flashTimeouts                 = useRef({});

  const { isConnected, lastMessage }  = useWebSocket();
  const { playPriceUp, playPriceDown } = useSound();

  useEffect(() => {
    const id = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const loadData = useCallback(async () => {
    try {
      const [prodRes, histRes] = await Promise.all([getProducts(), getPriceHistory()]);
      setProducts(prodRes.data);
      setHistory(histRes.data);
    } catch (err) {
      console.error('[Dashboard]', err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const triggerFlash = (productId, dir) => {
    if (flashTimeouts.current[productId]) clearTimeout(flashTimeouts.current[productId]);
    setFlashMap(prev => ({ ...prev, [productId]: dir }));
    flashTimeouts.current[productId] = setTimeout(() => {
      setFlashMap(prev => { const n = { ...prev }; delete n[productId]; return n; });
    }, 1800);
  };

  useEffect(() => {
    if (!lastMessage) return;

    if (lastMessage.type === 'price_update') {
      const { products: updated, reason } = lastMessage.data;
      const dir = reason === 'purchase_increase' ? 'up' : 'down';

      setProducts(prev => prev.map(p => {
        const u = updated.find(x => x.id === p.id);
        if (u) { triggerFlash(p.id, dir); return { ...p, ...u }; }
        return p;
      }));

      if (dir === 'up') playPriceUp();
      else playPriceDown();

      const newEntries = updated.map(p => ({
        id: `${Date.now()}-${p.id}`,
        product_name: p.name,
        new_price:    p.current_price,
        change_reason: reason,
        created_at:   lastMessage.timestamp
      }));
      setHistory(prev => [...newEntries, ...prev].slice(0, 80));
    }

    if (lastMessage.type === 'demo_status') {
      setDemoActive(lastMessage.data.active);
    }
  }, [lastMessage]); // eslint-disable-line

  const visible = products.filter(p =>
    category === 'Todos' || p.category === category
  );

  if (loading) {
    return (
      <div className="dash-loading">
        <div className="dash-loading-icon">☕</div>
        <h2>CaféBolsa cargando…</h2>
        <p>Conectando al mercado</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <header className="dash-header">
        <div className="dash-brand">
          <span className="dash-logo">☕</span>
          <div>
            <h1>CaféBolsa</h1>
            <p className="dash-tagline">Wall Street Coffee Experience</p>
          </div>
        </div>
        <div className="dash-meta">
          {demoActive && <div className="demo-badge">🎬 DEMO</div>}
          <div className={`live-badge ${isConnected ? 'on' : 'off'}`}>
            <span className="live-dot"></span>
            {isConnected ? 'MERCADO ABIERTO' : 'SIN CONEXIÓN'}
          </div>
          <div className="dash-clock">{clock.toLocaleTimeString('es-CL')}</div>
        </div>
      </header>

      <PriceTicker history={history} />

      {/* Filtro de categorías */}
      <div className="dash-filters">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            className={`dash-cat-btn ${category === cat ? 'active' : ''}`}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <main className="dash-main">
        <h2 className="section-label">
          📊 Precios en tiempo real
          {category !== 'Todos' && <span className="section-filter"> — {category}</span>}
        </h2>
        <div className="dash-grid">
          {visible.map(product => (
            <ProductCard
              key={product.id}
              product={product}
              flashDirection={flashMap[product.id]}
            />
          ))}
          {visible.length === 0 && (
            <p style={{ color: 'var(--muted)', padding: '2rem' }}>Sin productos en esta categoría</p>
          )}
        </div>
      </main>

      <footer className="dash-footer">
        Precios fluctúan según demanda en tiempo real &bull; IVA 19% se aplica en caja &bull; CaféBolsa © 2025
      </footer>
    </div>
  );
};

export default CustomerDashboard;
