import React, { useState } from 'react';

const CATEGORIES = ['Todos', 'Cafés', 'Tés', 'Pasteles', 'Comida', 'Bebidas'];

const ProductList = ({ products, onAddToCart }) => {
  const [category, setCategory] = useState('Todos');
  const [search, setSearch]     = useState('');

  const visible = products.filter(p => {
    const matchCat    = category === 'Todos' || p.category === category;
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const priceDir = (p) => {
    const cur = parseFloat(p.current_price), base = parseFloat(p.base_price);
    if (cur > base) return 'up';
    if (cur < base) return 'down';
    return 'neutral';
  };

  const atMin  = (p) => parseFloat(p.current_price) <= parseFloat(p.min_price);
  const atMax  = (p) => parseFloat(p.current_price) >= parseFloat(p.max_price);
  const noStock = (p) => p.stock !== undefined && p.stock !== null && parseInt(p.stock) === 0;
  const lowStock = (p) => p.stock !== undefined && p.stock !== null && parseInt(p.stock) > 0 && parseInt(p.stock) <= 3;

  return (
    <section className="product-list">
      <div className="list-filters">
        <input className="search-input" type="text" placeholder="🔍 Buscar producto…"
          value={search} onChange={e => setSearch(e.target.value)} />
        <div className="category-tabs">
          {CATEGORIES.map(cat => (
            <button key={cat} className={`cat-btn ${category === cat ? 'active' : ''}`}
              onClick={() => setCategory(cat)}>{cat}</button>
          ))}
        </div>
      </div>

      <div className="products-grid">
        {visible.length === 0 && <p className="no-results">Sin productos para "{search}"</p>}
        {visible.map(product => {
          const dir      = priceDir(product);
          const outStock = noStock(product);
          const isLow    = lowStock(product);
          const isPaused = product.price_paused;

          return (
            <div
              key={product.id}
              className={`product-card dir-${dir} ${outStock ? 'out-of-stock' : ''}`}
              onClick={() => !outStock && onAddToCart(product)}
              role="button"
              tabIndex={outStock ? -1 : 0}
              onKeyDown={e => e.key === 'Enter' && !outStock && onAddToCart(product)}
            >
              {/* Badges */}
              <div className="card-badges">
                {atMax(product)  && <span className="badge badge-max">MAX</span>}
                {atMin(product)  && <span className="badge badge-min">MIN</span>}
                {isPaused        && <span className="badge badge-paused">⏸</span>}
                {outStock        && <span className="badge badge-out">AGOTADO</span>}
                {isLow && !outStock && <span className="badge badge-low">¡Últimos {product.stock}!</span>}
              </div>

              <div className="card-emoji">{product.image_emoji}</div>
              <h3 className="card-name">{product.name}</h3>
              <span className="card-cat">{product.category}</span>

              <div className="card-price">
                <span className="price-value">
                  ${parseFloat(product.current_price).toLocaleString('es-CL')}
                </span>
                {dir !== 'neutral' && (
                  <span className={`price-arrow ${dir}`}>{dir === 'up' ? '▲' : '▼'}</span>
                )}
              </div>

              {/* Stock indicator */}
              {product.stock !== null && product.stock !== undefined && (
                <div className="stock-bar">
                  <div
                    className="stock-fill"
                    style={{ width: `${Math.min(100, (parseInt(product.stock) / 20) * 100)}%`,
                             background: outStock ? 'var(--red)' : isLow ? '#f97316' : 'var(--green)' }}
                  />
                </div>
              )}

              <button className="add-to-cart-btn" tabIndex={-1} disabled={outStock}>
                {outStock ? 'Agotado' : '+ Agregar'}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default ProductList;
