const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("desktopAPI", {
  getSettings: () => ipcRenderer.invoke("settings:get"),
  chooseInspectionFolder: () => ipcRenderer.invoke("settings:choose-inspection-folder"),
  chooseRepairFolder: () => ipcRenderer.invoke("settings:choose-repair-folder"),
  clearInspectionFolder: () => ipcRenderer.invoke("settings:clear-inspection-folder"),
  clearRepairFolder: () => ipcRenderer.invoke("settings:clear-repair-folder"),
  openInspectionFolder: () => ipcRenderer.invoke("folder:open-inspection"),
  openRepairFolder: () => ipcRenderer.invoke("folder:open-repair"),
  getVersion: () => ipcRenderer.invoke("app:version"),
  checkForUpdates: () => ipcRenderer.invoke("app:check-updates"),
  downloadUpdate: () => ipcRenderer.invoke("app:download-update"),
  installUpdate: () => ipcRenderer.invoke("app:install-update"),
  onUpdateStatus: callback => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on("app:update-status", listener);
    return () => ipcRenderer.removeListener("app:update-status", listener);
  }
});
