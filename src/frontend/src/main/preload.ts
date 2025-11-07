// See the Electron documentation for details on how to use preload scripts:
// https://www.electronjs.org/docs/latest/tutorial/process-model#preload-scripts
const { contextBridge, ipcRenderer } = require('electron/renderer')

type BluetoothPairingCallback = () => void

interface ElectronAPI {
    cancelBluetoothRequest: () => void
    bluetoothPairingRequest: (callback: BluetoothPairingCallback) => void
    bluetoothPairingResponse: (response: unknown) => void
}

contextBridge.exposeInMainWorld('electronAPI', {
    cancelBluetoothRequest: (): void => ipcRenderer.send('cancel-bluetooth-request'),
    bluetoothPairingRequest: (callback: BluetoothPairingCallback): void => ipcRenderer.on('bluetooth-pairing-request', () => callback()),
    bluetoothPairingResponse: (response: unknown): void => ipcRenderer.send('bluetooth-pairing-response', response)
} as ElectronAPI)