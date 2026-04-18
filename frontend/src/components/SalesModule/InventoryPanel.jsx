import React, { useState } from 'react';
import { updateProductAdmin } from '../../services/api';
import './InventoryPanel.css';

const CATEGORIES = ['Todos', 'Cafés', 'Tés', 'Pasteles', 'Comida', 'Bebidas'];

const stockStatus = (stock) => {
  if (stock === null || stock === undefined) return 'unlimited';
  const s = parseInt(stock);
  if (s === 0) return 'out';
  if (s <= 3) return 'low';
  return 'ok';
};

const InventoryPanel = ({ products, onProductsChange }) => {
  const [edits, setEdits]     = useState({});   // id -> string value
  const [saving, setSaving]   = useState({});   // id -> bool
  const [saved, setSaved]     = useState({});   // id -> bool (flash)
  const [errors, setErrors]   = useState({});   // id -> string
  const [search, setSearch]   = useState('');
  const [category, setCategory] = useState('Todos');

  const visible = products.filter(p => {
    const matchCat    = category === 'Todos' || p.category === category;
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const getValue = (product) =>
    edits[product.id] !== undefined ? edits[product.id] : String(product.stock ?? 0);

  const handleInput = (id, val) => {
    setEdits(prev => ({ ...prev, [id]: val }));
    setErrors(prev => ({ ...prev, [id]: null }));
  };

  const adjust = (product, delta) => {
    const current = parseInt(edits[product.id] ?? product.stock ?? 0) || 0;
    const next = Math.max(0, current + delta);
    setEdits(prev => ({ ...prev, [product.id]: String(next) }));
    setErrors(prev => ({ ...prev, [product.id]: null }));
  };

  const save = async (product) => {
    const val = parseInt(edits[product.id]);
    if (isNaN(val) || val < 0) {
      setErrors(prev => ({ ...prev, [product.id]: 'Valor inválido' }));
      return;
    }

    setSaving(prev => ({ ...prev, [product.id]: true }));
    setErrors(prev => ({ ...prev, [product.id]: null }));

    try {
      await updateProductAdmin(product.id, { stock: val });
      setSaved(prev => ({ ...prev, [product.id]: true }));
      setTimeout(() => setSaved(prev => ({ ...prev, [product.id]: false })), 1500);
      setEdits(prev => { const n = { ...prev }; delete n[product.id]; return n; });
      onProductsChange();
    } catch (err) {
      setErrors(prev => ({ ...prev, [product.id]: err.message }));
    } finally {
      setSaving(prev => ({ ...prev, [product.id]: false }));
    }
  };

  const outCount  = products.filter(p => parseInt(p.stock) === 0).length;
  const lowCount  = products.filter(p => parseInt(p.stock) > 0 && parseInt(p.stock) <= 3).length;

  return (
    <div className="inventory-panel">
      {/* Filtros */}
      <div className="inv-filters">
        <input
          className="inv-search"
          type="text"
          placeholder="🔍 Buscar producto…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <div className="inv-cats">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              className={`inv-cat-btn ${category === cat ? 'active' : ''}`}
              onClick={() => setCategory(cat)}
            >{cat}</button>
          ))}
        </div>
      </div>

      {/* Resumen */}
      <div className="inv-summary">
        <div className="inv-stat">
          <span className="inv-stat-val red">{outCount}</span>
          <span className="inv-stat-lbl">Agotados</span>
        </div>
        <div className="inv-stat">
          <span className="inv-stat-val orange">{lowCount}</span>
          <span className="inv-stat-lbl">Stock bajo</span>
        </div>
        <div className="inv-stat">
          <span className="inv-stat-val">{products.length}</span>
          <span className="inv-stat-lbl">Total</span>
        </div>
      </div>

      {/* Lista */}
      <div className="inv-list">
        {visible.map(product => {
          const status  = stockStatus(product.stock);
          const dirty   = edits[product.id] !== undefined;
          const isSaving = saving[product.id];
          const isSaved  = saved[product.id];
          const err      = errors[product.id];

          return (
            <div key={product.id} className={`inv-row st-${status} ${isSaved ? 'flash-saved' : ''}`}>
              {/* Fila superior: info + badge */}
              <div className="inv-row-top">
                <span className="inv-emoji">{product.image_emoji}</span>
                <div className="inv-info">
                  <span className="inv-name">{product.name}</span>
                  <span className="inv-cat">{product.category}</span>
                </div>
                <span className={`inv-badge st-${status}`}>
                  {status === 'out'       ? 'AGOTADO'
                  : status === 'low'      ? `⚠ ${product.stock} u.`
                  : status === 'unlimited'? '∞'
                  :                         `${product.stock} u.`}
                </span>
              </div>

              {/* Fila inferior: controles */}
              <div className="inv-row-bottom">
                <button
                  className="inv-adj"
                  onClick={() => adjust(product, -1)}
                  disabled={isSaving}
                >−</button>

                <input
                  className={`inv-input ${dirty ? 'dirty' : ''}`}
                  type="number"
                  min="0"
                  value={getValue(product)}
                  onChange={e => handleInput(product.id, e.target.value)}
                  disabled={isSaving}
                />

                <button
                  className="inv-adj"
                  onClick={() => adjust(product, 1)}
                  disabled={isSaving}
                >+</button>

                {dirty && (
                  <button
                    className="inv-save"
                    onClick={() => save(product)}
                    disabled={isSaving}
                  >
                    {isSaving ? '…' : isSaved ? '✓' : 'Guardar'}
                  </button>
                )}

                {err && <span className="inv-err">{err}</span>}
              </div>
            </div>
          );
        })}

        {visible.length === 0 && (
          <p className="inv-empty">Sin productos para "{search}"</p>
        )}
      </div>
    </div>
  );
};

export default InventoryPanel;
