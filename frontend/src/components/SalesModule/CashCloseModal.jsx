import React, { useState } from 'react';
import './CashCloseModal.css';

const fmt = (n) => Math.round(parseFloat(n || 0)).toLocaleString('es-CL');

const CashCloseModal = ({ summary, onConfirm, onCancel, loading }) => {
  const [confirmed, setConfirmed] = useState(false);

  if (!summary) return null;

  const { session, sales, topProducts } = summary;

  const duration = session.closed_at
    ? Math.round((new Date(session.closed_at) - new Date(session.opened_at)) / 60000)
    : Math.round((Date.now() - new Date(session.opened_at)) / 60000);

  return (
    <div className="close-overlay">
      <div className="close-modal">
        <h2 className="close-title">📋 Cierre de Caja</h2>

        <div className="close-section">
          <h3>Información del turno</h3>
          <div className="close-row"><span>Cajero</span><strong>{session.cashier_name}</strong></div>
          <div className="close-row">
            <span>Apertura</span>
            <strong>{new Date(session.opened_at).toLocaleTimeString('es-CL')}</strong>
          </div>
          {session.closed_at && (
            <div className="close-row">
              <span>Cierre</span>
              <strong>{new Date(session.closed_at).toLocaleTimeString('es-CL')}</strong>
            </div>
          )}
          <div className="close-row"><span>Duración</span><strong>{duration} min</strong></div>
        </div>

        <div className="close-section">
          <h3>Resumen financiero</h3>
          <div className="close-stats">
            <div className="close-stat">
              <span>Ventas</span>
              <strong>{session.total_sales}</strong>
            </div>
            <div className="close-stat">
              <span>Subtotal</span>
              <strong>${fmt(session.total_subtotal)}</strong>
            </div>
            <div className="close-stat">
              <span>IVA 19%</span>
              <strong>${fmt(session.total_tax)}</strong>
            </div>
            <div className="close-stat highlight">
              <span>Total neto</span>
              <strong className="gold">${fmt(session.total_revenue)}</strong>
            </div>
          </div>
        </div>

        {topProducts?.length > 0 && (
          <div className="close-section">
            <h3>Top productos del turno</h3>
            <ul className="close-top">
              {topProducts.map((p, i) => (
                <li key={i} className="close-top-item">
                  <span className="cti-rank">#{i+1}</span>
                  <span className="cti-name">{p.product_name}</span>
                  <span className="cti-qty">{p.total_qty} uds.</span>
                  <span className="cti-rev">${fmt(p.total_revenue)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {!session.closed_at && (
          <div className="close-confirm">
            <label className="close-check">
              <input type="checkbox" checked={confirmed} onChange={e => setConfirmed(e.target.checked)} />
              <span>Confirmo el cierre de caja</span>
            </label>
          </div>
        )}

        <div className="close-actions">
          <button className="btn-cancel-close" onClick={onCancel}>
            {session.closed_at ? 'Cerrar' : 'Cancelar'}
          </button>
          {!session.closed_at && (
            <button
              className="btn-confirm-close"
              onClick={onConfirm}
              disabled={!confirmed || loading}
            >
              {loading ? 'Procesando…' : '✓ Cerrar Caja'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CashCloseModal;
