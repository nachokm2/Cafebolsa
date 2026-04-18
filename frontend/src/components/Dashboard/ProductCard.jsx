import React, { useEffect, useRef, useState } from 'react';

const ProductCard = ({ product, flashDirection }) => {
  const prevPriceRef = useRef(parseFloat(product.current_price));
  const [recentChange, setRecentChange] = useState(null);

  useEffect(() => {
    const current = parseFloat(product.current_price);
    const prev    = prevPriceRef.current;

    if (current !== prev) {
      const pct = ((current - prev) / prev * 100).toFixed(1);
      setRecentChange({ pct, direction: current > prev ? 'up' : 'down' });
      prevPriceRef.current = current;

      const t = setTimeout(() => setRecentChange(null), 3000);
      return () => clearTimeout(t);
    }
  }, [product.current_price]);

  const current   = parseFloat(product.current_price);
  const base      = parseFloat(product.base_price);
  const minP      = parseFloat(product.min_price);
  const maxP      = parseFloat(product.max_price);
  const vsBase    = ((current - base) / base * 100).toFixed(1);
  const rangePos  = ((current - minP) / (maxP - minP) * 100).toFixed(1);
  const isAbove   = current >= base;

  const fmt = (n) => parseFloat(n).toLocaleString('es-CL');

  return (
    <div className={`dash-card ${flashDirection ? `flash-${flashDirection}` : ''}`}>
      <div className="dc-emoji">{product.image_emoji}</div>
      <h3 className="dc-name">{product.name}</h3>
      <span className="dc-cat">{product.category}</span>

      <div className="dc-price-block">
        <div className="dc-price">${fmt(current)}</div>
        <div className={`dc-vs-base ${isAbove ? 'pos' : 'neg'}`}>
          {isAbove ? '▲' : '▼'} {Math.abs(vsBase)}%
          <span className="vs-label">vs base</span>
        </div>
      </div>

      {recentChange && (
        <div className={`dc-flash-badge ${recentChange.direction}`}>
          {recentChange.direction === 'up' ? '↑' : '↓'} {Math.abs(recentChange.pct)}%
        </div>
      )}

      <div className="dc-range">
        <div className="range-track">
          <div className="range-fill" style={{ width: `${Math.min(100, Math.max(0, rangePos))}%` }} />
          <div className="range-thumb" style={{ left: `${Math.min(100, Math.max(0, rangePos))}%` }} />
        </div>
        <div className="range-labels">
          <span>${fmt(minP)}</span>
          <span className="range-base">${fmt(base)}</span>
          <span>${fmt(maxP)}</span>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
