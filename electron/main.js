const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { spawn } = require('child_process');

let mainWindow = null;
let dashboardWindow = null;
let backendProcess = null;

const isDev = process.env.NODE_ENV !== 'production';
const FRONTEND_DEV_URL = 'http://localhost:3000';
const BACKEND_PORT = 3001;

function startBackend() {
  // En producción el backend se inicia desde Electron
  if (isDev) return;

  const backendPath = path.join(__dirname, '../backend/server.js');
  backendProcess = spawn('node', [backendPath], {
    env: { ...process.env, NODE_ENV: 'production', PORT: BACKEND_PORT },
    stdio: 'pipe'
  });

  backendProcess.stdout.on('data', (data) => console.log(`[Backend] ${data}`));
  backendProcess.stderr.on('data', (data) => console.error(`[Backend Error] ${data}`));
  backendProcess.on('close', (code) => console.log(`Backend process exited with code ${code}`));
}

function getFrontendURL(windowType) {
  if (isDev) {
    return `${FRONTEND_DEV_URL}?window=${windowType}`;
  }
  return `file://${path.join(__dirname, '../frontend/build/index.html')}?window=${windowType}`;
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    title: 'CaféBolsa — Módulo de Ventas',
    backgroundColor: '#0a0e1a',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.loadURL(getFrontendURL('sales'));

  if (isDev) {
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function createDashboardWindow() {
  dashboardWindow = new BrowserWindow({
    width: 1920,
    height: 1080,
    title: 'CaféBolsa — Dashboard de Clientes',
    backgroundColor: '#0a0e1a',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  dashboardWindow.loadURL(getFrontendURL('dashboard'));

  dashboardWindow.on('closed', () => {
    dashboardWindow = null;
  });
}

app.whenReady().then(() => {
  startBackend();

  // En producción esperamos que el backend levante antes de abrir ventanas
  const delay = isDev ? 0 : 2500;
  setTimeout(createMainWindow, delay);
});

ipcMain.on('open-dashboard', () => {
  if (dashboardWindow && !dashboardWindow.isDestroyed()) {
    dashboardWindow.focus();
  } else {
    createDashboardWindow();
  }
});

ipcMain.on('close-dashboard', () => {
  if (dashboardWindow && !dashboardWindow.isDestroyed()) {
    dashboardWindow.close();
  }
});

app.on('window-all-closed', () => {
  if (backendProcess) backendProcess.kill();
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (!mainWindow) createMainWindow();
});

app.on('before-quit', () => {
  if (backendProcess) backendProcess.kill();
});
