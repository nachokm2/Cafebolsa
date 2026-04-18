import React from 'react';

const PriceTicker = ({ history }) => {
  const items = history.slice(0, 30);

  return (
    <div className="ticker-wrap">
      <div className="ticker-label">MERCADO</div>
      <div className="ticker-scroll-container">
        <div className="ticker-track">
          {items.length === 0
            ? <span className="ticker-item muted">Esperando movimientos del mercado…</span>
            : items.map((entry) => {
                const isUp = entry.change_reason === 'purchase_increase';
                return (
                  <span key={entry.id} className={`ticker-item ${isUp ? 'up' : 'down'}`}>
                    <span className="ti-name">{entry.product_name}</span>
                    <span className="ti-price">
                      ${parseFloat(entry.new_price).toLocaleString('es-CL')}
                    </span>
                    <span className="ti-arrow">{isUp ? '▲' : '▼'}</span>
                    <span className="ti-sep">·</span>
                  </span>
                );
              })
          }
          {/* Duplicado para scroll continuo */}
          {items.map((entry) => {
            const isUp = entry.change_reason === 'purchase_increase';
            return (
              <span key={`dup-${entry.id}`} className={`ticker-item ${isUp ? 'up' : 'down'}`}>
                <span className="ti-name">{entry.product_name}</span>
                <span className="ti-price">
                  ${parseFloat(entry.new_price).toLocaleString('es-CL')}
                </span>
                <span className="ti-arrow">{isUp ? '▲' : '▼'}</span>
                <span className="ti-sep">·</span>
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default PriceTicker;
