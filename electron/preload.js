const { contextBridge, ipcRenderer } = require('electron');

// Expose a safe subset of Electron APIs to the renderer process
contextBridge.exposeInMainWorld('electronAPI', {
  openDashboard: () => ipcRenderer.send('open-dashboard'),
  closeDashboard: () => ipcRenderer.send('close-dashboard'),
  platform: process.platform
});
