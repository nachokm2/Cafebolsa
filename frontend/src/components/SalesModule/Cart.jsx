import React from 'react';

const TAX_RATE = 0.19;

const fmt = (n) => Math.round(n).toLocaleString('es-CL');

const Cart = ({ items, onUpdateQty, onClear, onCheckout, processing }) => {
  const subtotal  = items.reduce((s, i) => s + parseFloat(i.product.current_price) * i.quantity, 0);
  const taxAmount = subtotal * TAX_RATE;
  const total     = subtotal + taxAmount;

  return (
    <aside className="cart">
      <h2>🛒 Orden actual</h2>

      {items.length === 0 ? (
        <p className="cart-empty">Haz clic en un producto para agregarlo</p>
      ) : (
        <>
          <ul className="cart-list">
            {items.map(item => (
              <li key={item.product.id} className="cart-row">
                <span className="cart-emoji">{item.product.image_emoji}</span>
                <div className="cart-info">
                  <span className="cart-name">{item.product.name}</span>
                  <span className="cart-unit">
                    ${parseFloat(item.product.current_price).toLocaleString('es-CL')} c/u
                  </span>
                </div>
                <div className="qty-ctrl">
                  <button onClick={() => onUpdateQty(item.product.id, item.quantity - 1)}>−</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => onUpdateQty(item.product.id, item.quantity + 1)}>+</button>
                </div>
                <span className="cart-sub">
                  ${fmt(parseFloat(item.product.current_price) * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="cart-totals">
            <div className="total-row">
              <span>Subtotal</span>
              <span>${fmt(subtotal)}</span>
            </div>
            <div className="total-row">
              <span>IVA 19%</span>
              <span>${fmt(taxAmount)}</span>
            </div>
            <div className="total-row grand">
              <span>Total</span>
              <span>${fmt(total)}</span>
            </div>
          </div>

          <div className="cart-actions">
            <button className="btn-secondary" onClick={onClear} disabled={processing}>
              Limpiar
            </button>
            <button className="btn-primary" onClick={onCheckout} disabled={processing}>
              {processing ? 'Procesando…' : '✓ Confirmar Venta'}
            </button>
          </div>
        </>
      )}
    </aside>
  );
};

export default Cart;
