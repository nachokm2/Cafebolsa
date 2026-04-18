import React, { useState } from 'react';
import SalesModule from './components/SalesModule/SalesModule';
import CustomerDashboard from './components/Dashboard/CustomerDashboard';
import LoginScreen from './components/Auth/LoginScreen';
import { useAuth } from './hooks/useAuth';

const getWindowType = () => {
  const params = new URLSearchParams(window.location.search);
  return params.get('window') || 'sales';
};

const App = () => {
  const type = getWindowType();

  // El dashboard de clientes no requiere login
  if (type === 'dashboard') return <CustomerDashboard />;

  return <SalesApp />;
};

const SalesApp = () => {
  const { user, session, loading, error, login, logout } = useAuth();
  const [loginError, setLoginError] = useState(null);

  const handleLogin = async (pin) => {
    try {
      setLoginError(null);
      await login(pin);
    } catch (err) {
      setLoginError(err.message);
    }
  };

  const handleLogout = async () => {
    if (window.confirm('¿Cerrar sesión? La caja permanecerá abierta.')) {
      await logout();
    }
  };

  if (!user) {
    return (
      <LoginScreen
        onLogin={handleLogin}
        loading={loading}
        error={loginError || error}
      />
    );
  }

  return (
    <SalesModule
      user={user}
      session={session}
      onLogout={handleLogout}
    />
  );
};

export default App;
