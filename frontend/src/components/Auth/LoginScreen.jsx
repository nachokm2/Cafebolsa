import React, { useState } from 'react';
import './LoginScreen.css';

const LoginScreen = ({ onLogin, loading, error }) => {
  const [pin, setPin] = useState('');

  const handleKey = (digit) => {
    if (pin.length < 4) setPin(prev => prev + digit);
  };

  const handleSubmit = () => {
    if (pin.length === 4) onLogin(pin);
  };

  const handleClear = () => setPin('');

  return (
    <div className="login-screen">
      <div className="login-card">
        <div className="login-logo">☕</div>
        <h1 className="login-title">CaféBolsa</h1>
        <p className="login-sub">Wall Street Coffee Experience</p>

        <div className="pin-display">
          {[0,1,2,3].map(i => (
            <div key={i} className={`pin-dot ${i < pin.length ? 'filled' : ''}`} />
          ))}
        </div>

        {error && <p className="login-error">⚠ {error}</p>}

        <div className="pin-pad">
          {[1,2,3,4,5,6,7,8,9].map(n => (
            <button key={n} className="pin-btn" onClick={() => handleKey(String(n))}>
              {n}
            </button>
          ))}
          <button className="pin-btn pin-clear" onClick={handleClear}>⌫</button>
          <button className="pin-btn" onClick={() => handleKey('0')}>0</button>
          <button
            className={`pin-btn pin-ok ${pin.length === 4 ? 'ready' : ''}`}
            onClick={handleSubmit}
            disabled={pin.length < 4 || loading}
          >
            {loading ? '…' : '✓'}
          </button>
        </div>

        <p className="login-hint">Ingresa tu PIN de 4 dígitos</p>
        <div className="login-pins-hint">
          <span>Admin: 0000</span>
          <span>Cajero 1: 1111</span>
          <span>Cajero 2: 2222</span>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;
