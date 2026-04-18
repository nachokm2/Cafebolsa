import React, { useState, useEffect, useCallback } from 'react';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend
} from 'recharts';
import { getSalesByHour, getTopProducts, getDailyRevenue, getPriceChart, getProducts } from '../../services/api';
import './ReportsPanel.css';

const fmt = (n) => Math.round(parseFloat(n || 0)).toLocaleString('es-CL');

const GOLD   = '#f59e0b';
const GREEN  = '#10b981';
const RED    = '#ef4444';
const COLORS = [GOLD, GREEN, '#6366f1', '#ec4899', '#14b8a6', '#f97316', '#8b5cf6', '#06b6d4', '#84cc16', '#fb923c'];

const ReportsPanel = () => {
  const [tab,           setTab]           = useState('daily');
  const [hourData,      setHourData]      = useState([]);
  const [topData,       setTopData]       = useState([]);
  const [dailyData,     setDailyData]     = useState([]);
  const [priceData,     setPriceData]     = useState([]);
  const [products,      setProducts]      = useState([]);
  const [selectedProd,  setSelectedProd]  = useState(null);
  const [loading,       setLoading]       = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [h, t, d, p] = await Promise.all([
        getSalesByHour(7),
        getTopProducts(30),
        getDailyRevenue(14),
        getProducts()
      ]);
      setHourData(h.data);
      setTopData(t.data);
      setDailyData(d.data);
      setProducts(p.data);
      if (p.data.length > 0 && !selectedProd) setSelectedProd(p.data[0].id);
    } catch (err) {
      console.error('[Reports]', err.message);
    } finally {
      setLoading(false);
    }
  }, []); // eslint-disable-line

  useEffect(() => { loadAll(); }, [loadAll]);

  useEffect(() => {
    if (!selectedProd) return;
    getPriceChart(selectedProd, 100).then(r => setPriceData(r.data)).catch(() => {});
  }, [selectedProd]);

  // Completar horas sin datos
  const fullHourData = Array.from({ length: 24 }, (_, h) => {
    const found = hourData.find(d => d.hour === h);
    return found ? { ...found, hour: `${String(h).padStart(2,'0')}h` }
                 : { hour: `${String(h).padStart(2,'0')}h`, sales_count: 0, total_revenue: 0 };
  });

  const dailyFormatted = dailyData.map(d => ({
    ...d,
    day: new Date(d.day).toLocaleDateString('es-CL', { day: 'numeric', month: 'short' }),
    total_revenue: parseFloat(d.total_revenue),
    subtotal:      parseFloat(d.subtotal),
  }));

  const priceFormatted = priceData.map((p, i) => ({
    i,
    price:  parseFloat(p.new_price),
    reason: p.change_reason,
    time:   new Date(p.created_at).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })
  }));

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="chart-tooltip">
        <p className="ct-label">{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }}>
            {p.name}: {p.name?.includes('revenue') || p.name === 'price' ? '$' + fmt(p.value) : p.value}
          </p>
        ))}
      </div>
    );
  };

  return (
    <div className="reports-panel">
      <div className="reports-tabs">
        {[
          { id: 'daily',   label: '📅 Ingresos diarios' },
          { id: 'hour',    label: '🕐 Ventas por hora'  },
          { id: 'top',     label: '🏆 Top productos'    },
          { id: 'prices',  label: '📈 Curva de precios' }
        ].map(t => (
          <button key={t.id} className={`rep-tab ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {loading && <div className="rep-loading">Cargando datos…</div>}

      {/* Ingresos diarios */}
      {tab === 'daily' && !loading && (
        <div className="rep-section">
          <h3>Ingresos por día (últimas 2 semanas)</h3>
          {dailyFormatted.length === 0 ? (
            <p className="rep-empty">Sin ventas en el período</p>
          ) : (
            <>
              <div className="rep-summary-row">
                <div className="rep-stat">
                  <span>Total período</span>
                  <strong>${fmt(dailyFormatted.reduce((s, d) => s + d.total_revenue, 0))}</strong>
                </div>
                <div className="rep-stat">
                  <span>Ventas totales</span>
                  <strong>{dailyFormatted.reduce((s, d) => s + (d.sales_count || 0), 0)}</strong>
                </div>
                <div className="rep-stat">
                  <span>IVA acumulado</span>
                  <strong>${fmt(dailyFormatted.reduce((s, d) => s + parseFloat(d.tax_amount || 0), 0))}</strong>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={dailyFormatted} margin={{ top: 5, right: 10, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis dataKey="day" tick={{ fill: '#6b7280', fontSize: 11 }} angle={-40} textAnchor="end" />
                  <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} tickFormatter={v => '$' + Math.round(v/1000) + 'k'} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="total_revenue" name="total_revenue" fill={GOLD} radius={[3,3,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </>
          )}
        </div>
      )}

      {/* Ventas por hora */}
      {tab === 'hour' && !loading && (
        <div className="rep-section">
          <h3>Distribución de ventas por hora (últimos 7 días)</h3>
          {hourData.length === 0 ? (
            <p className="rep-empty">Sin datos suficientes</p>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={fullHourData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="hour" tick={{ fill: '#6b7280', fontSize: 10 }} interval={1} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} allowDecimals={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="sales_count" name="Ventas" radius={[3,3,0,0]}>
                  {fullHourData.map((entry, i) => (
                    <Cell key={i} fill={entry.sales_count > 0 ? GOLD : '#1f2937'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      )}

      {/* Top productos */}
      {tab === 'top' && !loading && (
        <div className="rep-section">
          <h3>Productos más vendidos (últimos 30 días)</h3>
          {topData.length === 0 ? (
            <p className="rep-empty">Sin ventas registradas</p>
          ) : (
            <div className="rep-top-layout">
              <ResponsiveContainer width="45%" height={240}>
                <PieChart>
                  <Pie data={topData} dataKey="total_qty" nameKey="product_name" cx="50%" cy="50%" outerRadius={90} label={false}>
                    {topData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v, n) => [v + ' uds.', n]} />
                  <Legend formatter={(v) => v.length > 18 ? v.substring(0,18) + '…' : v} wrapperStyle={{ fontSize: '0.7rem' }} />
                </PieChart>
              </ResponsiveContainer>
              <ul className="rep-top-list">
                {topData.map((p, i) => (
                  <li key={i} className="rep-top-item">
                    <span className="top-rank" style={{ color: COLORS[i % COLORS.length] }}>#{i+1}</span>
                    <span className="top-name">{p.product_name}</span>
                    <span className="top-qty">{p.total_qty} uds.</span>
                    <span className="top-rev">${fmt(p.total_revenue)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Curva de precios */}
      {tab === 'prices' && !loading && (
        <div className="rep-section">
          <h3>Historial de precio</h3>
          <select
            className="rep-select"
            value={selectedProd || ''}
            onChange={e => setSelectedProd(parseInt(e.target.value, 10))}
          >
            {products.map(p => (
              <option key={p.id} value={p.id}>{p.image_emoji} {p.name}</option>
            ))}
          </select>
          {priceFormatted.length === 0 ? (
            <p className="rep-empty">Sin historial de precio para este producto</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={priceFormatted} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="time" tick={{ fill: '#6b7280', fontSize: 10 }} interval="preserveStartEnd" />
                <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} tickFormatter={v => '$' + Math.round(v/1000) + 'k'} domain={['auto','auto']} />
                <Tooltip content={<CustomTooltip />} />
                <Line
                  type="monotone"
                  dataKey="price"
                  name="price"
                  stroke={GOLD}
                  strokeWidth={2}
                  dot={(props) => {
                    const { cx, cy, payload } = props;
                    const color = payload.reason === 'purchase_increase' ? GREEN : payload.reason === 'auto_decrease' ? RED : '#6b7280';
                    return <circle key={props.key} cx={cx} cy={cy} r={3} fill={color} stroke="none" />;
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
          <div className="price-chart-legend">
            <span style={{ color: GREEN }}>● Subida por compra</span>
            <span style={{ color: RED }}>● Bajada automática</span>
            <span style={{ color: '#6b7280' }}>● Reset</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportsPanel;
