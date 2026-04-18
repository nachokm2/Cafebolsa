import React, { useState, useEffect, useCallback } from 'react';
import { getRecentSales } from '../../services/api';

const fmt     = (n) => Math.round(parseFloat(n)).toLocaleString('es-CL');
const fmtTime = (d) => new Date(d).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
const fmtDate = (d) => new Date(d).toLocaleDateString('es-CL', { weekday: 'short', day: 'numeric', month: 'short' });
const isToday = (d) => new Date(d).toDateString() === new Date().toDateString();

const SalesHistory = ({ lastMessage }) => {
  const [sales, setSales]   = useState([]);
  const [view, setView]     = useState('daily');   // 'daily' | 'history'
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  const loadSales = useCallback(async () => {
    try {
      const res = await getRecentSales(100);
      setSales(res.data);
    } catch (err) {
      console.error('[SalesHistory]', err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadSales(); }, [loadSales]);

  // Recargar cuando llega una nueva venta por WebSocket
  useEffect(() => {
    if (!lastMessage || lastMessage.type !== 'new_sale') return;
    loadSales();
  }, [lastMessage, loadSales]);

  const todaySales   = sales.filter(s => isToday(s.created_at));
  const todayTotal   = todaySales.reduce((s, v) => s + parseFloat(v.total), 0);
  const todaySubtotal = todaySales.reduce((s, v) => s + parseFloat(v.subtotal), 0);
  const todayTax     = todaySales.reduce((s, v) => s + parseFloat(v.tax_amount), 0);

  const displayed = view === 'daily' ? todaySales : sales;

  // Agrupar historial por día
  const byDay = {};
  if (view === 'history') {
    sales.forEach(s => {
      const day = fmtDate(s.created_at);
      if (!byDay[day]) byDay[day] = [];
      byDay[day].push(s);
    });
  }

  return (
    <div className="sales-history">
      {/* Tabs */}
      <div className="sh-tabs">
        <button
          className={`sh-tab ${view === 'daily' ? 'active' : ''}`}
          onClick={() => setView('daily')}
        >
          📅 Hoy
          {todaySales.length > 0 && (
            <span className="sh-badge">{todaySales.length}</span>
          )}
        </button>
        <button
          className={`sh-tab ${view === 'history' ? 'active' : ''}`}
          onClick={() => setView('history')}
        >
          🗂 Historial
          {sales.length > 0 && (
            <span className="sh-badge">{sales.length}</span>
          )}
        </button>
      </div>

      {/* Resumen diario */}
      {view === 'daily' && (
        <div className="sh-daily-summary">
          <div className="sh-stat">
            <span className="sh-stat-label">Ventas</span>
            <span className="sh-stat-value">{todaySales.length}</span>
          </div>
          <div className="sh-stat">
            <span className="sh-stat-label">Subtotal</span>
            <span className="sh-stat-value">${fmt(todaySubtotal)}</span>
          </div>
          <div className="sh-stat">
            <span className="sh-stat-label">IVA 19%</span>
            <span className="sh-stat-value">${fmt(todayTax)}</span>
          </div>
          <div className="sh-stat highlight">
            <span className="sh-stat-label">Total día</span>
            <span className="sh-stat-value gold">${fmt(todayTotal)}</span>
          </div>
        </div>
      )}

      {/* Lista */}
      <div className="sh-list-wrap">
        {loading ? (
          <p className="sh-empty">Cargando historial…</p>
        ) : displayed.length === 0 ? (
          <p className="sh-empty">
            {view === 'daily' ? 'Sin ventas registradas hoy' : 'Sin ventas aún'}
          </p>
        ) : view === 'daily' ? (
          <ul className="sh-list">
            {displayed.map(sale => (
              <SaleItem
                key={sale.id}
                sale={sale}
                expanded={expanded === sale.id}
                onToggle={() => setExpanded(expanded === sale.id ? null : sale.id)}
                showDate={false}
              />
            ))}
          </ul>
        ) : (
          /* Vista historial agrupada por día */
          Object.entries(byDay).map(([day, daySales]) => {
            const dayTotal = daySales.reduce((s, v) => s + parseFloat(v.total), 0);
            return (
              <div key={day} className="sh-day-group">
                <div className="sh-day-header">
                  <span className="sh-day-label">{day}</span>
                  <span className="sh-day-meta">
                    {daySales.length} venta{daySales.length !== 1 ? 's' : ''} · ${fmt(dayTotal)}
                  </span>
                </div>
                <ul className="sh-list">
                  {daySales.map(sale => (
                    <SaleItem
                      key={sale.id}
                      sale={sale}
                      expanded={expanded === sale.id}
                      onToggle={() => setExpanded(expanded === sale.id ? null : sale.id)}
                      showDate={false}
                    />
                  ))}
                </ul>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

const SaleItem = ({ sale, expanded, onToggle, showDate }) => (
  <li className={`sh-item ${expanded ? 'expanded' : ''}`} onClick={onToggle}>
    <div className="sh-item-header">
      <span className="sh-item-id">#{sale.id}</span>
      <div className="sh-item-time">
        <span className="sh-time">{fmtTime(sale.created_at)}</span>
        {showDate && <span className="sh-date">{fmtDate(sale.created_at)}</span>}
      </div>
      <span className="sh-item-total">${Math.round(parseFloat(sale.total)).toLocaleString('es-CL')}</span>
      <span className="sh-chevron">{expanded ? '▲' : '▼'}</span>
    </div>

    {expanded && (
      <div className="sh-item-body">
        <ul className="sh-products">
          {sale.details?.map((d, i) => (
            <li key={i} className="sh-product-row">
              <span className="sh-product-qty">{d.quantity}×</span>
              <span className="sh-product-name">{d.product_name}</span>
              <span className="sh-product-sub">
                ${Math.round(parseFloat(d.subtotal)).toLocaleString('es-CL')}
              </span>
            </li>
          ))}
        </ul>
        <div className="sh-item-totals">
          <span>Subtotal ${Math.round(parseFloat(sale.subtotal)).toLocaleString('es-CL')}</span>
          <span>IVA ${Math.round(parseFloat(sale.tax_amount)).toLocaleString('es-CL')}</span>
          <strong>Total ${Math.round(parseFloat(sale.total)).toLocaleString('es-CL')}</strong>
        </div>
      </div>
    )}
  </li>
);

export default SalesHistory;
