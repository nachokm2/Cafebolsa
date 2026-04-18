-- =============================================================
-- CaféBolsa — Schema de Base de Datos PostgreSQL
-- =============================================================
-- Crear la base de datos antes de ejecutar este script:
--   CREATE DATABASE cafeteria_wallstreet;
--   \c cafeteria_wallstreet
-- =============================================================

-- Tabla de productos
CREATE TABLE IF NOT EXISTS products (
    id            SERIAL PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    description   TEXT,
    category      VARCHAR(50)  NOT NULL,
    base_price    NUMERIC(10,2) NOT NULL CHECK (base_price > 0),
    current_price NUMERIC(10,2) NOT NULL CHECK (current_price > 0),
    min_price     NUMERIC(10,2) NOT NULL CHECK (min_price > 0),
    max_price     NUMERIC(10,2) NOT NULL CHECK (max_price > 0),
    image_emoji   VARCHAR(10)  DEFAULT '☕',
    active        BOOLEAN      DEFAULT true,
    last_sale_at  TIMESTAMPTZ,
    created_at    TIMESTAMPTZ  DEFAULT NOW(),
    updated_at    TIMESTAMPTZ  DEFAULT NOW(),
    CONSTRAINT price_order_check    CHECK (min_price <= base_price AND base_price <= max_price),
    CONSTRAINT current_price_bounds CHECK (current_price >= min_price AND current_price <= max_price)
);

-- Tabla de ventas (cabecera)
CREATE TABLE IF NOT EXISTS sales (
    id         SERIAL PRIMARY KEY,
    subtotal   NUMERIC(10,2) NOT NULL CHECK (subtotal >= 0),
    tax_rate   NUMERIC(5,2)  NOT NULL DEFAULT 19.00,
    tax_amount NUMERIC(10,2) NOT NULL CHECK (tax_amount >= 0),
    total      NUMERIC(10,2) NOT NULL CHECK (total >= 0),
    created_at TIMESTAMPTZ   DEFAULT NOW()
);

-- Tabla de detalle de ventas
CREATE TABLE IF NOT EXISTS sale_details (
    id           SERIAL PRIMARY KEY,
    sale_id      INTEGER       NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
    product_id   INTEGER       NOT NULL REFERENCES products(id),
    product_name VARCHAR(100)  NOT NULL,
    quantity     INTEGER       NOT NULL CHECK (quantity > 0),
    unit_price   NUMERIC(10,2) NOT NULL CHECK (unit_price > 0),
    subtotal     NUMERIC(10,2) NOT NULL CHECK (subtotal > 0),
    created_at   TIMESTAMPTZ   DEFAULT NOW()
);

-- Historial de precios
CREATE TABLE IF NOT EXISTS price_history (
    id             SERIAL PRIMARY KEY,
    product_id     INTEGER       NOT NULL REFERENCES products(id),
    product_name   VARCHAR(100)  NOT NULL,
    old_price      NUMERIC(10,2) NOT NULL,
    new_price      NUMERIC(10,2) NOT NULL,
    change_percent NUMERIC(8,4)  NOT NULL,
    change_reason  VARCHAR(50)   NOT NULL
        CHECK (change_reason IN ('purchase_increase', 'auto_decrease', 'manual_reset')),
    created_at     TIMESTAMPTZ   DEFAULT NOW()
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_products_active       ON products(active);
CREATE INDEX IF NOT EXISTS idx_products_last_sale    ON products(last_sale_at);
CREATE INDEX IF NOT EXISTS idx_sale_details_sale     ON sale_details(sale_id);
CREATE INDEX IF NOT EXISTS idx_sale_details_product  ON sale_details(product_id);
CREATE INDEX IF NOT EXISTS idx_price_history_product ON price_history(product_id);
CREATE INDEX IF NOT EXISTS idx_price_history_time    ON price_history(created_at DESC);

-- Función y trigger para updated_at automático
CREATE OR REPLACE FUNCTION fn_set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_products_updated_at ON products;
CREATE TRIGGER trg_products_updated_at
    BEFORE UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();
