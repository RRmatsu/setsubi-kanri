const { app, BrowserWindow, ipcMain, dialog, shell } = require("electron");
const { autoUpdater } = require("electron-updater");
const fs = require("node:fs");
const path = require("node:path");

let mainWindow;
const settingsPath = () => path.join(app.getPath("userData"), "desktop-settings.json");
function readSettings() {
  try { return JSON.parse(fs.readFileSync(settingsPath(), "utf8")); }
  catch { return { inspectionFolder: "", repairFolder: "" }; }
}
function writeSettings(next) {
  const merged = { ...readSettings(), ...next };
  fs.mkdirSync(path.dirname(settingsPath()), { recursive: true });
  fs.writeFileSync(settingsPath(), JSON.stringify(merged, null, 2), "utf8");
  return merged;
}
function sendUpdateStatus(payload) {
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send("app:update-status", payload);
}
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440, height: 950, minWidth: 900, minHeight: 650,
    title: "設備保全管理システム",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true, nodeIntegration: false, sandbox: true
    }
  });
  mainWindow.loadFile(path.join(__dirname, "..", "setsubi_kanri_prototype_v0551.html"));
}
app.whenReady().then(() => {
  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on("checking-for-update", () => sendUpdateStatus({ state: "checking" }));
  autoUpdater.on("update-available", info => sendUpdateStatus({ state: "available", version: info.version }));
  autoUpdater.on("update-not-available", info => sendUpdateStatus({ state: "latest", version: info.version }));
  autoUpdater.on("download-progress", p => sendUpdateStatus({ state: "downloading", percent: Math.round(p.percent) }));
  autoUpdater.on("update-downloaded", info => sendUpdateStatus({ state: "downloaded", version: info.version }));
  autoUpdater.on("error", error => sendUpdateStatus({ state: "error", message: error.message }));
  createWindow();
  app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });

ipcMain.handle("settings:get", () => readSettings());
ipcMain.handle("settings:choose-inspection-folder", async () => {
  const result = await dialog.showOpenDialog(mainWindow, { title: "点検完了時に開くフォルダを選択", properties: ["openDirectory", "createDirectory"] });
  if (result.canceled || !result.filePaths[0]) return readSettings();
  return writeSettings({ inspectionFolder: result.filePaths[0] });
});
ipcMain.handle("settings:choose-repair-folder", async () => {
  const result = await dialog.showOpenDialog(mainWindow, { title: "修理・故障完了時に開くフォルダを選択", properties: ["openDirectory", "createDirectory"] });
  if (result.canceled || !result.filePaths[0]) return readSettings();
  return writeSettings({ repairFolder: result.filePaths[0] });
});
ipcMain.handle("folder:open-inspection", async () => {
  const folder = readSettings().inspectionFolder;
  if (!folder) return { opened: false, reason: "not-configured" };
  if (!fs.existsSync(folder)) return { opened: false, reason: "not-found" };
  const error = await shell.openPath(folder);
  return error ? { opened: false, reason: error } : { opened: true };
});
ipcMain.handle("folder:open-repair", async () => {
  const folder = readSettings().repairFolder;
  if (!folder) return { opened: false, reason: "not-configured" };
  if (!fs.existsSync(folder)) return { opened: false, reason: "not-found" };
  const error = await shell.openPath(folder);
  return error ? { opened: false, reason: error } : { opened: true };
});
ipcMain.handle("app:version", () => app.getVersion());
ipcMain.handle("app:check-updates", async () => {
  if (!app.isPackaged) return { state: "development", message: "インストール版で確認してください。" };
  try { const result = await autoUpdater.checkForUpdates(); return { state: "started", version: result?.updateInfo?.version || "" }; }
  catch (error) { return { state: "error", message: error.message }; }
});
ipcMain.handle("app:download-update", async () => {
  try { await autoUpdater.downloadUpdate(); return { started: true }; }
  catch (error) { return { started: false, message: error.message }; }
});
ipcMain.handle("app:install-update", () => autoUpdater.quitAndInstall());
