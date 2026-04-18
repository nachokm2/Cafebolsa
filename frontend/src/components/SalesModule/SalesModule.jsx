import React, { useState, useEffect, useCallback } from 'react';
import ProductList from './ProductList';
import Cart from './Cart';
import SalesHistory from './SalesHistory';
import ReceiptModal from './ReceiptModal';
import CashCloseModal from './CashCloseModal';
import ReportsPanel from '../Reports/ReportsPanel';
import InventoryPanel from './InventoryPanel';
import { getProducts, createSale, getEngineStatus, togglePause, resetPrices, controlDemo } from '../../services/api';
import { useWebSocket } from '../../hooks/useWebSocket';
import { useSound } from '../../hooks/useSound';
import './SalesModule.css';

const SalesModule = ({ user, session, onLogout }) => {
  const [products, setProducts]       = useState([]);
  const [cart, setCart]               = useState([]);
  const [loading, setLoading]         = useState(true);
  const [processing, setProcessing]   = useState(false);
  const [error, setError]             = useState(null);
  const [saleResult, setSaleResult]   = useState(null);
  const [receiptData, setReceiptData] = useState(null);
  const [rightTab, setRightTab]       = useState('cart');
  const [showClose, setShowClose]     = useState(false);
  const [closeSummary, setCloseSummary] = useState(null);
  const [closeLoading, setCloseLoading] = useState(false);
  const [enginePaused, setEnginePaused] = useState(false);
  const [demoActive, setDemoActive]   = useState(false);

  const { isConnected, lastMessage } = useWebSocket();
  const { playPriceUp, playPriceDown, playSaleConfirmed } = useSound();

  const loadProducts = useCallback(async () => {
    try {
      const [prodRes, statusRes] = await Promise.all([getProducts(), getEngineStatus()]);
      setProducts(prodRes.data);
      setEnginePaused(statusRes.data.paused);
      setDemoActive(statusRes.data.demoActive);
    } catch (err) {
      setError('Error al cargar: ' + err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadProducts(); }, [loadProducts]);

  useEffect(() => {
    if (!lastMessage) return;

    if (lastMessage.type === 'price_update') {
      const updated = lastMessage.data.products;
      const reason  = lastMessage.data.reason;

      setProducts(prev => prev.map(p => {
        const u = updated.find(x => x.id === p.id);
        return u ? { ...p, ...u } : p;
      }));
      setCart(prev => prev.map(item => {
        const u = updated.find(x => x.id === item.product.id);
        return u ? { ...item, product: { ...item.product, ...u } } : item;
      }));

      if (reason === 'purchase_increase') playPriceUp();
      else if (reason === 'auto_decrease') playPriceDown();
    }

    if (lastMessage.type === 'demo_status') {
      setDemoActive(lastMessage.data.active);
    }
  }, [lastMessage, playPriceUp, playPriceDown]);

  const addToCart = (product) => {
    setRightTab('cart');
    setCart(prev => {
      const existing = prev.find(i => i.product.id === product.id);
      if (existing) return prev.map(i => i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateQty = (productId, qty) => {
    if (qty <= 0) setCart(prev => prev.filter(i => i.product.id !== productId));
    else setCart(prev => prev.map(i => i.product.id === productId ? { ...i, quantity: qty } : i));
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setProcessing(true);
    setError(null);

    try {
      const items = cart.map(i => ({ productId: i.product.id, quantity: i.quantity }));
      const res = await createSale(items, {
        userId:      user?.id,
        sessionId:   session?.id,
        cashierName: user?.name
      });

      const sale      = res.data.sale;
      const saleItems = res.data.items;

      setSaleResult(sale);
      setReceiptData({ sale, items: saleItems });
      setCart([]);
      playSaleConfirmed();
      setTimeout(() => { setRightTab('history'); setSaleResult(null); }, 500);
    } catch (err) {
      setError('Error al procesar venta: ' + err.message);
    } finally {
      setProcessing(false);
    }
  };

  const handleTogglePause = async () => {
    try {
      const res = await togglePause(!enginePaused);
      setEnginePaused(res.data.paused);
    } catch (err) {
      setError('Error al pausar: ' + err.message);
    }
  };

  const handleResetPrices = async () => {
    if (!window.confirm('¿Resetear todos los precios al precio base?')) return;
    try {
      const res = await resetPrices();
      setError(null);
      setSaleResult({ id: '—', total: 0, _msg: `${res.data.resetted} precios reseteados` });
      setTimeout(() => setSaleResult(null), 4000);
      loadProducts();
    } catch (err) {
      setError('Error al resetear: ' + err.message);
    }
  };

  const handleDemo = async () => {
    try {
      await controlDemo(demoActive ? 'stop' : 'start', 2500);
      setDemoActive(!demoActive);
    } catch (err) {
      setError('Error en modo demo: ' + err.message);
    }
  };

  const handleCashClose = async () => {
    setCloseLoading(true);
    try {
      const res = await import('../../services/api').then(m => m.getSessionSummary(session.id));
      setCloseSummary(res.data);
      setShowClose(true);
    } catch (err) {
      setError('Error al obtener resumen: ' + err.message);
    } finally {
      setCloseLoading(false);
    }
  };

  const confirmCashClose = async () => {
    setCloseLoading(true);
    try {
      const { endSession } = await import('../../hooks/useAuth').then(m => m.useAuth());
      // Llamamos directamente la API
      const { closeSession, getSessionSummary } = await import('../../services/api');
      await closeSession(session.id);
      const summary = await getSessionSummary(session.id);
      setCloseSummary(summary.data);
    } catch (err) {
      setError('Error al cerrar caja: ' + err.message);
    } finally {
      setCloseLoading(false);
    }
  };

  const openDashboard = () => {
    if (window.electronAPI) window.electronAPI.openDashboard();
    else window.open('http://localhost:3000?window=dashboard', '_blank');
  };

  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner">☕</div>
        <p>Cargando CaféBolsa…</p>
      </div>
    );
  }

  return (
    <div className="sales-module">
      {/* Header */}
      <header className="sales-header">
        <div className="header-brand">
          <span className="brand-icon">☕</span>
          <h1>CaféBolsa</h1>
          {user && <span className="cashier-badge">{user.role === 'admin' ? '👑' : '🎫'} {user.name}</span>}
        </div>
        <div className="header-controls">
          {/* Motor de precios */}
          <button
            className={`ctrl-btn ${enginePaused ? 'paused' : 'running'}`}
            onClick={handleTogglePause}
            title={enginePaused ? 'Reanudar precios' : 'Pausar precios'}
          >
            {enginePaused ? '▶ Reanudar' : '⏸ Pausar'}
          </button>

          {/* Modo demo */}
          <button
            className={`ctrl-btn ${demoActive ? 'demo-on' : ''}`}
            onClick={handleDemo}
            title="Ventas automáticas para demo"
          >
            {demoActive ? '⏹ Demo ON' : '🎬 Demo'}
          </button>

          {/* Reset precios */}
          {user?.role === 'admin' && (
            <button className="ctrl-btn reset" onClick={handleResetPrices} title="Resetear precios al base">
              🔄 Reset
            </button>
          )}

          <span className={`ws-indicator ${isConnected ? 'live' : 'offline'}`}>
            <span className="dot"></span>
            {isConnected ? 'EN VIVO' : 'DESCONECTADO'}
          </span>

          <button className="btn-dashboard" onClick={openDashboard}>📊 Clientes</button>

          {/* Cierre de caja */}
          <button className="btn-close-cash" onClick={handleCashClose} disabled={closeLoading}>
            🔒 Cerrar caja
          </button>

          <button className="btn-logout" onClick={onLogout} title="Cambiar cajero">↩</button>
        </div>
      </header>

      {/* Alertas */}
      {enginePaused && (
        <div className="alert alert-warning">⏸ Motor de precios PAUSADO — los precios no variarán</div>
      )}
      {demoActive && (
        <div className="alert alert-demo">🎬 MODO DEMO activo — ventas simuladas automáticas</div>
      )}
      {error && (
        <div className="alert alert-error">⚠ {error}<button onClick={() => setError(null)}>✕</button></div>
      )}
      {saleResult && (
        <div className="alert alert-success">
          {saleResult._msg
            ? `✅ ${saleResult._msg}`
            : `✅ Venta #${saleResult.id} — $${parseFloat(saleResult.total).toLocaleString('es-CL')}`}
        </div>
      )}

      {/* Cuerpo */}
      <div className="sales-body">
        <ProductList products={products} onAddToCart={addToCart} />

        <aside className="right-panel">
          <div className="right-tabs">
            {[
              { id: 'cart',      label: '🛒 Orden',      badge: cartCount },
              { id: 'history',   label: '📋 Registro',   badge: null },
              { id: 'inventory', label: '📦 Inventario', badge: null },
              { id: 'reports',   label: '📊 Reportes',   badge: null }
            ].map(t => (
              <button key={t.id} className={`right-tab ${rightTab === t.id ? 'active' : ''}`}
                onClick={() => setRightTab(t.id)}>
                {t.label}
                {t.badge > 0 && <span className="tab-badge">{t.badge}</span>}
              </button>
            ))}
          </div>

          <div className="right-content">
            {rightTab === 'cart' && (
              <Cart items={cart} onUpdateQty={updateQty}
                onClear={() => setCart([])} onCheckout={handleCheckout} processing={processing} />
            )}
            {rightTab === 'history'   && <SalesHistory lastMessage={lastMessage} />}
            {rightTab === 'inventory' && <InventoryPanel products={products} onProductsChange={loadProducts} />}
            {rightTab === 'reports'   && <ReportsPanel />}
          </div>
        </aside>
      </div>

      {/* Modales */}
      {receiptData && (
        <ReceiptModal
          sale={receiptData.sale}
          items={receiptData.items}
          cashierName={user?.name}
          onClose={() => setReceiptData(null)}
        />
      )}

      {showClose && closeSummary && (
        <CashCloseModal
          summary={closeSummary}
          loading={closeLoading}
          onConfirm={confirmCashClose}
          onCancel={() => setShowClose(false)}
        />
      )}
    </div>
  );
};

export default SalesModule;
