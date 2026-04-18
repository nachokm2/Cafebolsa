const db = require('../config/database');

const login = async (req, res) => {
  const { pin } = req.body;

  if (!pin || !/^\d{4}$/.test(String(pin))) {
    return res.status(400).json({ success: false, error: 'PIN debe ser 4 dígitos' });
  }

  try {
    const result = await db.query(
      `SELECT id, name, role FROM users WHERE pin = $1 AND active = true`,
      [String(pin)]
    );

    if (!result.rows[0]) {
      return res.status(401).json({ success: false, error: 'PIN incorrecto' });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error('[AuthCtrl] login:', err.message);
    res.status(500).json({ success: false, error: 'Error al autenticar' });
  }
};

const getUsers = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT id, name, role, active, created_at FROM users ORDER BY role DESC, name`
    );
    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error('[AuthCtrl] getUsers:', err.message);
    res.status(500).json({ success: false, error: 'Error al obtener usuarios' });
  }
};

module.exports = { login, getUsers };
