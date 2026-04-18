import React from 'react';
import './ReceiptModal.css';

const fmt = (n) => Math.round(parseFloat(n)).toLocaleString('es-CL');

const ReceiptModal = ({ sale, items, cashierName, onClose }) => {
  if (!sale) return null;

  const now = new Date(sale.created_at || Date.now());
  const dateStr = now.toLocaleDateString('es-CL', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const timeStr = now.toLocaleTimeString('es-CL');

  const handlePrint = () => {
    const content = document.getElementById('receipt-print').innerHTML;
    const win = window.open('', '_blank', 'width=400,height=700');
    win.document.write(`
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="utf-8"/>
        <title>Boleta CaféBolsa #${String(sale.id).padStart(6,'0')}</title>
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body { font-family: 'Courier New', monospace; font-size: 13px; color: #111;
                 display: flex; justify-content: center; padding: 20px; background: #f5f5f5; }
          .receipt-paper { background: #fff; width: 300px; padding: 24px 20px;
                           border-radius: 4px; box-shadow: 0 2px 8px rgba(0,0,0,.15); }
          .receipt-header { text-align: center; margin-bottom: 12px; }
          .receipt-logo { font-size: 32px; }
          .receipt-header h2 { font-size: 18px; font-weight: 700; margin: 4px 0 2px; }
          .receipt-header p  { font-size: 11px; color: #555; }
          .receipt-divider { text-align: center; color: #bbb; margin: 8px 0; letter-spacing: -1px; }
          .receipt-info, .receipt-totals { display: flex; flex-direction: column; gap: 3px; }
          .receipt-row { display: flex; justify-content: space-between; }
          .receipt-row span:first-child { color: #555; }
          .receipt-row span:last-child  { font-weight: 600; text-align: right; }
          .receipt-items { list-style: none; display: flex; flex-direction: column; gap: 8px; }
          .ri-top  { display: flex; justify-content: space-between; font-weight: 600; }
          .ri-detail { font-size: 11px; color: #666; padding-left: 8px; }
          .receipt-total-row { font-size: 15px; font-weight: 700;
                               border-top: 1px dashed #ccc; padding-top: 6px; margin-top: 2px; }
          .receipt-total-row span { font-weight: 700; }
          .receipt-footer { text-align: center; color: #555; margin-top: 4px; font-size: 12px; }
          .receipt-footer.small { font-size: 10px; color: #999; }
          @media print {
            body { background: white; padding: 0; }
            .receipt-paper { box-shadow: none; width: 100%; }
          }
        </style>
      </head>
      <body>
        <div class="receipt-paper">${content}</div>
        <script>window.onload = () => { window.print(); window.onafterprint = () => window.close(); }<\/script>
      </body>
      </html>
    `);
    win.document.close();
  };

  return (
    <div className="receipt-overlay" onClick={onClose}>
      <div className="receipt-modal" onClick={e => e.stopPropagation()}>
        <div className="receipt-paper" id="receipt-print">
          {/* Cabecera */}
          <div className="receipt-header">
            <div className="receipt-logo">☕</div>
            <h2>CaféBolsa</h2>
            <p>Wall Street Coffee Experience</p>
            <p className="receipt-divider">━━━━━━━━━━━━━━━━━━━━━━</p>
          </div>

          {/* Info */}
          <div className="receipt-info">
            <div className="receipt-row">
              <span>Boleta N°</span>
              <span>#{String(sale.id).padStart(6, '0')}</span>
            </div>
            <div className="receipt-row">
              <span>Fecha</span>
              <span>{dateStr}</span>
            </div>
            <div className="receipt-row">
              <span>Hora</span>
              <span>{timeStr}</span>
            </div>
            {cashierName && (
              <div className="receipt-row">
                <span>Cajero</span>
                <span>{cashierName}</span>
              </div>
            )}
          </div>

          <p className="receipt-divider">━━━━━━━━━━━━━━━━━━━━━━</p>

          {/* Productos */}
          <ul className="receipt-items">
            {items.map((item, i) => (
              <li key={i} className="receipt-item">
                <div className="ri-top">
                  <span className="ri-name">{item.productName}</span>
                  <span className="ri-sub">${fmt(item.subtotal)}</span>
                </div>
                <div className="ri-detail">
                  {item.quantity} × ${fmt(item.unitPrice)}
                </div>
              </li>
            ))}
          </ul>

          <p className="receipt-divider">━━━━━━━━━━━━━━━━━━━━━━</p>

          {/* Totales */}
          <div className="receipt-totals">
            <div className="receipt-row">
              <span>Subtotal</span>
              <span>${fmt(sale.subtotal)}</span>
            </div>
            <div className="receipt-row">
              <span>IVA 19%</span>
              <span>${fmt(sale.tax_amount)}</span>
            </div>
            <div className="receipt-row receipt-total-row">
              <span>TOTAL</span>
              <span>${fmt(sale.total)}</span>
            </div>
          </div>

          <p className="receipt-divider">━━━━━━━━━━━━━━━━━━━━━━</p>
          <p className="receipt-footer">¡Gracias por su visita!</p>
          <p className="receipt-footer small">Los precios fluctúan según la demanda</p>
        </div>

        <div className="receipt-actions">
          <button className="btn-print" onClick={handlePrint}>🖨 Imprimir</button>
          <button className="btn-close-receipt" onClick={onClose}>✕ Cerrar</button>
        </div>
      </div>
    </div>
  );
};

export default ReceiptModal;
