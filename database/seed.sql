-- =============================================================
-- CaféBolsa — Datos Iniciales (Seed)
-- =============================================================
-- Productos temáticos Wall Street para la cafetería
-- Precios en pesos chilenos (CLP)
-- =============================================================

INSERT INTO products (name, description, category, base_price, current_price, min_price, max_price, image_emoji)
VALUES
  ('Espresso "Black Monday"',
   'Café espresso doble de origen etíope. Tan oscuro como el lunes negro del 87.',
   'Cafés', 2500, 2500, 1500, 5000, '☕'),

  ('Cappuccino "Bull Market"',
   'Cappuccino cremoso que sube como el mercado alcista. Leche vaporizada y espuma sedosa.',
   'Cafés', 3200, 3200, 2000, 6000, '🐂'),

  ('Latte "Bear Trap"',
   'Latte suave con trampa de canela y vainilla. Cuidado: el sabor atrapa.',
   'Cafés', 3500, 3500, 2200, 6500, '🐻'),

  ('Americano "IPO"',
   'Café americano clásico. Primera oferta pública de sabor, siempre una buena inversión.',
   'Cafés', 2800, 2800, 1800, 5500, '📈'),

  ('Mocha "Leverage"',
   'Mocha con doble shot y chocolate belga. Apalancado al máximo sabor posible.',
   'Cafés', 4000, 4000, 2500, 7500, '💹'),

  ('Flat White "Hedge Fund"',
   'Café concentrado con leche micro-vaporizada. Para paladas sofisticadas.',
   'Cafés', 3800, 3800, 2400, 7000, '🏦'),

  ('Té Verde "Portfolio"',
   'Té verde japonés matcha. Diversifica tu paladar con antioxidantes.',
   'Tés', 2200, 2200, 1400, 4500, '🍵'),

  ('Té Chai "Emerging Markets"',
   'Blend especiado de mercados emergentes: cardamomo, canela y jengibre.',
   'Tés', 2600, 2600, 1600, 5000, '🌏'),

  ('Croissant "Dividend"',
   'Croissant de mantequilla francesa. Rendimiento garantizado en cada bocado.',
   'Pasteles', 1800, 1800, 1200, 3500, '🥐'),

  ('Muffin "High Yield"',
   'Muffin de arándanos con alto rendimiento calórico. ROI inmediato.',
   'Pasteles', 2000, 2000, 1300, 4000, '🧁'),

  ('Torta "Market Cap"',
   'Porción de torta de chocolate con cobertura de ganache. Capitalización total de sabor.',
   'Pasteles', 3000, 3000, 2000, 6000, '🍰'),

  ('Sandwich "Merger"',
   'Fusión perfecta de pavo, queso gouda y pesto. El mejor deal del menú.',
   'Comida', 4500, 4500, 3000, 8000, '🥪'),

  ('Bowl Açaí "ESG"',
   'Bowl de açaí con granola y frutos del bosque. Inversión responsable y saludable.',
   'Comida', 4800, 4800, 3200, 9000, '🫐'),

  ('Jugo Natural "Liquidity"',
   'Jugo natural de frutas de estación. Máxima liquidez vitamínica del mercado.',
   'Bebidas', 2800, 2800, 1800, 5500, '🧃'),

  ('Agua Mineral "Safe Haven"',
   'El refugio seguro en tiempos de alta volatilidad de precios.',
   'Bebidas', 1200, 1200, 800, 2500, '💧'),

  ('Kombucha "Derivatives"',
   'Bebida fermentada premium. Instrumento financiero de sabores complejos.',
   'Bebidas', 3200, 3200, 2000, 6000, '🫧');
