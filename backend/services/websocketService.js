const WebSocket = require('ws');

let wss = null;
const clients = new Set();

const initialize = (httpServer) => {
  wss = new WebSocket.Server({ server: httpServer });

  wss.on('connection', (ws) => {
    clients.add(ws);
    console.log(`[WS] Client connected — total: ${clients.size}`);

    // Confirmación de conexión
    ws.send(JSON.stringify({
      type: 'connected',
      data: { message: 'CaféBolsa WebSocket activo' },
      timestamp: new Date().toISOString()
    }));

    ws.on('close', () => {
      clients.delete(ws);
      console.log(`[WS] Client disconnected — total: ${clients.size}`);
    });

    ws.on('error', (err) => {
      console.error('[WS] Client error:', err.message);
      clients.delete(ws);
    });
  });

  console.log('[WS] WebSocket server initialized');
};

const broadcast = (type, data) => {
  if (!wss) return;

  const payload = JSON.stringify({
    type,
    data,
    timestamp: new Date().toISOString()
  });

  let sent = 0;
  clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
      sent++;
    }
  });

  console.log(`[WS] Broadcast "${type}" → ${sent} client(s)`);
};

const getClientCount = () => clients.size;

module.exports = { initialize, broadcast, getClientCount };
