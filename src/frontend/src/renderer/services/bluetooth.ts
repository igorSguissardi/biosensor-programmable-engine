/**
 * Serviço de Bluetooth para RehabSense
 * Gerencia a conexão e comunicação com dispositivos Bluetooth
 */

// Tipos para o Bluetooth
interface BluetoothPairingDetails {
  deviceId: string;
  pairingKind: 'confirm' | 'confirmPin' | 'providePin';
  pin?: string;
}

interface BluetoothPairingResponse {
  confirmed: boolean;
  pin?: string;
}

// Declaração global para APIs do Electron
declare global {
  interface Window {
    electronAPI?: {
      cancelBluetoothRequest: () => void;
      bluetoothPairingRequest: (callback: (event: any, details: BluetoothPairingDetails) => void) => void;
      bluetoothPairingResponse: (response: BluetoothPairingResponse) => void;
    };
  }

  interface BluetoothDevice {
    id: string;
    name?: string;
    gatt?: BluetoothRemoteGATTServer;
    addEventListener(type: string, listener: EventListener): void;
    removeEventListener(type: string, listener: EventListener): void;
  }

  interface BluetoothRemoteGATTServer {
    device: BluetoothDevice;
    connected: boolean;
    connect(): Promise<BluetoothRemoteGATTServer>;
    disconnect(): void;
    getPrimaryServices(): Promise<BluetoothRemoteGATTService[]>;
  }

  interface BluetoothRemoteGATTService {
    uuid: string;
    device: BluetoothDevice;
    getCharacteristics(): Promise<BluetoothRemoteGATTCharacteristic[]>;
  }

  interface BluetoothRemoteGATTCharacteristic {
    uuid: string;
    service: BluetoothRemoteGATTService;
    value?: DataView;
    readValue(): Promise<DataView>;
    writeValue(value: BufferSource): Promise<void>;
    startNotifications(): Promise<BluetoothRemoteGATTCharacteristic>;
    stopNotifications(): Promise<BluetoothRemoteGATTCharacteristic>;
    addEventListener(type: string, listener: EventListener): void;
  }

  interface Navigator {
    bluetooth?: {
      requestDevice: (options: {
        acceptAllDevices?: boolean;
        filters?: Array<{ services?: string[] }>;
        optionalServices?: string[];
      }) => Promise<BluetoothDevice>;
    };
  }
}

class BluetoothService {
  private isInitialized = false;
  private connectedDevice: BluetoothDevice | null = null;
  private gattServer: BluetoothRemoteGATTServer | null = null;

  constructor() {
    this.initializeBluetoothHandlers();
  }

  /**
   * Inicializa os handlers de Bluetooth
   */
  private initializeBluetoothHandlers(): void {
    if (typeof window !== 'undefined' && window.electronAPI) {
      window.electronAPI.bluetoothPairingRequest((_event: any, details: BluetoothPairingDetails) => {
        this.handlePairingRequest(details);
      });
      this.isInitialized = true;
    }
  }

  /**
   * Solicita conexão com dispositivo Bluetooth
   */
  async requestDevice(): Promise<{ id: string; name?: string; device: BluetoothDevice } | null> {
    try {
      if (!navigator.bluetooth) {
        console.error('Bluetooth não disponível neste navegador');
        alert('Web Bluetooth API não está disponível. Verifique se o Chromium foi iniciado com as flags corretas.');
        return null;
      }

      console.log('Solicitando dispositivo Bluetooth...');

      // Tenta com filtros básicos primeiro
      const device = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: ['battery_service', 'device_information']
      });

      console.log('Dispositivo selecionado:', device);
      this.connectedDevice = device;

      // Adiciona listener para desconexão
      device.addEventListener('gattserverdisconnected', this.onDisconnected.bind(this));

      return {
        id: device.id,
        name: device.name || 'Dispositivo sem nome',
        device
      };
    } catch (error) {
      console.error('Erro ao solicitar dispositivo Bluetooth:', error);
      if (error instanceof Error) {
        alert(`Erro: ${error.message}`);
      }
      return null;
    }
  }

  /**
   * Conecta ao servidor GATT do dispositivo
   */
  async connectToDevice(): Promise<boolean> {
    try {
      if (!this.connectedDevice || !this.connectedDevice.gatt) {
        console.error('Nenhum dispositivo selecionado');
        return false;
      }

      console.log('Conectando ao servidor GATT...');
      this.gattServer = await this.connectedDevice.gatt.connect();
      console.log('Conectado ao GATT:', this.gattServer.connected);

      return this.gattServer.connected;
    } catch (error) {
      console.error('Erro ao conectar ao dispositivo:', error);
      return false;
    }
  }

  /**
   * Desconecta do dispositivo
   */
  disconnect(): void {
    if (this.gattServer && this.gattServer.connected) {
      this.gattServer.disconnect();
      console.log('Desconectado do dispositivo');
    }
  }

  /**
   * Lista serviços disponíveis no dispositivo
   */
  async getServices(): Promise<string[]> {
    try {
      if (!this.gattServer) {
        console.error('Não conectado a nenhum dispositivo');
        return [];
      }

      const services = await this.gattServer.getPrimaryServices();
      return services.map(service => service.uuid);
    } catch (error) {
      console.error('Erro ao obter serviços:', error);
      return [];
    }
  }

  /**
   * Verifica se está conectado
   */
  isConnected(): boolean {
    return !!(this.gattServer && this.gattServer.connected);
  }

  /**
   * Obtém o dispositivo conectado atual
   */
  getConnectedDevice(): BluetoothDevice | null {
    return this.connectedDevice;
  }

  /**
   * Handler para desconexão
   */
  private onDisconnected(): void {
    console.log('Dispositivo desconectado');
    this.gattServer = null;
  }

  /**
   * Cancela solicitação de Bluetooth
   */
  cancelRequest(): void {
    if (window.electronAPI) {
      window.electronAPI.cancelBluetoothRequest();
    }
  }

  /**
   * Manipula solicitações de pareamento
   */
  private handlePairingRequest(details: BluetoothPairingDetails): void {
    const response: BluetoothPairingResponse = { confirmed: false };

    switch (details.pairingKind) {
      case 'confirm': {
        response.confirmed = window.confirm(
          `Deseja conectar ao dispositivo ${details.deviceId}?`
        );
        break;
      }
      case 'confirmPin': {
        response.confirmed = window.confirm(
          `O PIN ${details.pin} confere com o PIN exibido no dispositivo ${details.deviceId}?`
        );
        break;
      }
      case 'providePin': {
        const pin = window.prompt(`Forneça um PIN para ${details.deviceId}.`);
        if (pin) {
          response.pin = pin;
          response.confirmed = true;
        } else {
          response.confirmed = false;
        }
        break;
      }
    }

    if (window.electronAPI) {
      window.electronAPI.bluetoothPairingResponse(response);
    }
  }

  /**
   * Verifica se o Bluetooth está disponível
   */
  isBluetoothAvailable(): boolean {
    return !!(navigator.bluetooth && this.isInitialized);
  }
}

// Exporta instância singleton
export const bluetoothService = new BluetoothService();
