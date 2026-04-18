-- =============================================================
-- CaféBolsa — Migración v2
-- Ejecutar: psql -U postgres -d cafeteria_wallstreet -f database/migration.sql
-- =============================================================

-- Tabla de cajeros
CREATE TABLE IF NOT EXISTS users (
    id         SERIAL PRIMARY KEY,
    name       VARCHAR(100) NOT NULL,
    pin        CHAR(4)      NOT NULL CHECK (pin ~ '^[0-9]{4}$'),
    role       VARCHAR(20)  DEFAULT 'cashier' CHECK (role IN ('admin', 'cashier')),
    active     BOOLEAN      DEFAULT true,
    created_at TIMESTAMPTZ  DEFAULT NOW()
);

-- Sesiones de caja por turno
CREATE TABLE IF NOT EXISTS cash_sessions (
    id               SERIAL PRIMARY KEY,
    user_id          INTEGER       REFERENCES users(id),
    cashier_name     VARCHAR(100),
    opened_at        TIMESTAMPTZ   DEFAULT NOW(),
    closed_at        TIMESTAMPTZ,
    total_sales      INTEGER       DEFAULT 0,
    total_subtotal   NUMERIC(12,2) DEFAULT 0,
    total_tax        NUMERIC(12,2) DEFAULT 0,
    total_revenue    NUMERIC(12,2) DEFAULT 0
);

-- Agregar referencia de cajero y sesión a ventas
ALTER TABLE sales ADD COLUMN IF NOT EXISTS user_id      INTEGER REFERENCES users(id);
ALTER TABLE sales ADD COLUMN IF NOT EXISTS session_id   INTEGER REFERENCES cash_sessions(id);
ALTER TABLE sales ADD COLUMN IF NOT EXISTS cashier_name VARCHAR(100);

-- Stock, pausa y porcentajes por producto
ALTER TABLE products ADD COLUMN IF NOT EXISTS stock        INTEGER DEFAULT 999 CHECK (stock >= 0);
ALTER TABLE products ADD COLUMN IF NOT EXISTS price_paused BOOLEAN DEFAULT false;
ALTER TABLE products ADD COLUMN IF NOT EXISTS inc_min      NUMERIC(5,2);
ALTER TABLE products ADD COLUMN IF NOT EXISTS inc_max      NUMERIC(5,2);
ALTER TABLE products ADD COLUMN IF NOT EXISTS dec_min      NUMERIC(5,2);
ALTER TABLE products ADD COLUMN IF NOT EXISTS dec_max      NUMERIC(5,2);

-- Índices nuevos
CREATE INDEX IF NOT EXISTS idx_sales_user    ON sales(user_id);
CREATE INDEX IF NOT EXISTS idx_sales_session ON sales(session_id);
CREATE INDEX IF NOT EXISTS idx_users_pin     ON users(pin);
CREATE INDEX IF NOT EXISTS idx_cash_sessions_user ON cash_sessions(user_id);

-- Cajeros por defecto
INSERT INTO users (name, pin, role) VALUES
    ('Administrador', '0000', 'admin'),
    ('Cajero 1',      '1111', 'cashier'),
    ('Cajero 2',      '2222', 'cashier')
ON CONFLICT DO NOTHING;
