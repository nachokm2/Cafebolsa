require('dotenv').config();
const http    = require('http');
const express = require('express');
const cors    = require('cors');

const wsService    = require('./services/websocketService');
const priceEngine  = require('./services/priceEngine');
const errorHandler = require('./middleware/errorHandler');

const productRoutes = require('./routes/products');
const salesRoutes   = require('./routes/sales');
const authRoutes    = require('./routes/auth');
const sessionRoutes = require('./routes/sessions');
const reportsRoutes = require('./routes/reports');
const adminRoutes   = require('./routes/admin');

const app    = express();
const server = http.createServer(app);
const PORT   = process.env.PORT || 3001;

// ── Middleware ──────────────────────────────────────────────
app.use(cors({
  origin: ['http://localhost:3000', 'file://', 'null'],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type']
}));
app.use(express.json({ limit: '1mb' }));

// ── Rutas ───────────────────────────────────────────────────
app.use('/api/products', productRoutes);
app.use('/api/sales',    salesRoutes);
app.use('/api/auth',     authRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/reports',  reportsRoutes);
app.use('/api/admin',    adminRoutes);

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    wsClients:  wsService.getClientCount(),
    paused:     priceEngine.isPaused(),
    timestamp:  new Date().toISOString()
  });
});

// ── Error handler ───────────────────────────────────────────
app.use(errorHandler);

// ── WebSocket ───────────────────────────────────────────────
wsService.initialize(server);

// ── Motor de precios ────────────────────────────────────────
priceEngine.startPriceDecreaseScheduler();
priceEngine.scheduleMidnightReset();

// ── Iniciar servidor ────────────────────────────────────────
server.listen(PORT, () => {
  console.log(`╔═══════════════════════════════════════╗`);
  console.log(`║  CaféBolsa Backend v2                 ║`);
  console.log(`║  API:       http://localhost:${PORT}   ║`);
  console.log(`║  WebSocket: ws://localhost:${PORT}     ║`);
  console.log(`╚═══════════════════════════════════════╝`);
});

module.exports = { app, server };
