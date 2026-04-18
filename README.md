# ☕ CaféBolsa — Wall Street Coffee

Aplicación de escritorio para cafetería con precios dinámicos en tiempo real.

## Stack
- **Electron** — contenedor de escritorio (2 ventanas)
- **React 18** — frontend
- **Node.js + Express** — API REST
- **WebSockets (ws)** — sincronización en tiempo real
- **PostgreSQL** — base de datos

---

## Requisitos previos
- Node.js 18+
- PostgreSQL 14+
- npm 9+

---

## 1. Base de datos

```sql
-- En psql como superusuario:
CREATE DATABASE cafeteria_wallstreet;
\c cafeteria_wallstreet

-- Ejecutar los scripts:
\i database/schema.sql
\i database/seed.sql
```

---

## 2. Configurar backend

```bash
# Editar credenciales de BD
cp backend/.env.example backend/.env
# → Ajustar DB_PASSWORD en backend/.env
```

---

## 3. Instalar dependencias

```bash
# Desde la raíz del proyecto:
npm run install:all
```

---

## 4. Ejecutar en desarrollo

```bash
npm start
```

Esto levanta simultáneamente:
- Backend en `http://localhost:3001`
- Frontend en `http://localhost:3000`
- Electron (abre la ventana de ventas)

Para abrir la **pantalla de clientes**, usa el botón "📊 Pantalla Clientes" en la ventana principal.

---

## Arquitectura

```
Proyecto Cafeteria/
├── electron/
│   ├── main.js          # Proceso principal de Electron
│   └── preload.js       # Bridge IPC seguro
├── backend/
│   ├── server.js        # Entry point: Express + WebSocket + Scheduler
│   ├── config/
│   │   ├── database.js  # Pool de conexiones PostgreSQL
│   │   └── constants.js # Parámetros del motor de precios
│   ├── controllers/     # Lógica HTTP (productos, ventas)
│   ├── services/
│   │   ├── priceEngine.js      # Motor de precios dinámicos
│   │   └── websocketService.js # Broadcast en tiempo real
│   ├── repositories/    # Acceso a datos (queries parametrizadas)
│   ├── routes/          # Definición de rutas
│   └── middleware/      # Validación y manejo de errores
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── SalesModule/   # Pantalla de ventas interna
│       │   └── Dashboard/     # Pantalla de clientes (tiempo real)
│       ├── hooks/
│       │   └── useWebSocket.js  # Hook con reconexión automática
│       └── services/
│           └── api.js           # Cliente HTTP
└── database/
    ├── schema.sql   # DDL con constraints e índices
    └── seed.sql     # 16 productos temáticos Wall Street
```

---

## Reglas de negocio

| Evento | Comportamiento |
|--------|---------------|
| Producto comprado | Precio sube 3–5% (configurable) inmediatamente |
| Sin ventas 5 min | Precio baja 2–5% automáticamente |
| Límites | `min_price` ≤ `current_price` ≤ `max_price` |
| IVA | 19% (Chile) calculado en cada venta |

### Variables de configuración (`backend/.env`)
```
PRICE_INCREASE_MIN=3          # % mínimo de subida
PRICE_INCREASE_MAX=5          # % máximo de subida
PRICE_DECREASE_MIN=2          # % mínimo de bajada
PRICE_DECREASE_MAX=5          # % máximo de bajada
PRICE_DECREASE_INTERVAL_MS=300000  # Intervalo del scheduler (ms)
TAX_RATE=19                   # IVA %
```

---

## API REST

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/products` | Listado de productos activos |
| GET | `/api/products/history` | Historial global de precios |
| GET | `/api/products/:id/history` | Historial de un producto |
| POST | `/api/sales` | Registrar venta |
| GET | `/api/sales` | Ventas recientes |
| GET | `/api/health` | Estado del servidor |

### POST /api/sales — Body
```json
{
  "items": [
    { "productId": 1, "quantity": 2 },
    { "productId": 5, "quantity": 1 }
  ]
}
```

---

## WebSocket — Eventos emitidos por el servidor

| Evento | Descripción |
|--------|-------------|
| `connected` | Confirmación de conexión |
| `price_update` | Precios actualizados (compra o scheduler) |
| `new_sale` | Nueva venta registrada |
