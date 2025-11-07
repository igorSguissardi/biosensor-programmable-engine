import React, { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import CircularProgress from '@mui/material/CircularProgress';
import { bluetoothService, SensorData } from '../services/bluetooth';

interface BluetoothDeviceInfo {
  id: string;
  name?: string;
  device: BluetoothDevice;
}

interface BluetoothConnectionProps {
  onSensorUpdate?: (data: SensorData) => void;
}

// Ícone de Bluetooth
const BluetoothIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path
      d="M17.71 7.71L12 2h-1v7.59L6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 11 14.41V22h1l5.71-5.71-4.3-4.29 4.3-4.29zM13 5.83l1.88 1.88L13 9.59V5.83zm1.88 10.46L13 18.17v-3.76l1.88 1.88z"
      fill="currentColor"
    />
  </svg>
);

// Ícone de busca/escanear
const ScanIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path d="M11 5H6a1 1 0 0 0-1 1v5m18 0v-5a1 1 0 0 0-1-1h-5m0 18h5a1 1 0 0 0 1-1v-5M5 19H6a1 1 0 0 0 1-1v-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="12" cy="12" r="2" fill="currentColor"/>
  </svg>
);

const BluetoothConnection: React.FC<BluetoothConnectionProps> = ({ onSensorUpdate }) => {
  const [deviceName, setDeviceName] = useState<string>('Nenhum dispositivo selecionado');
  const [battery, setBattery] = useState<number>(0);
  const [signalQuality, setSignalQuality] = useState<string>('Excelente');
  const [isConnecting, setIsConnecting] = useState<boolean>(false);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [isAvailable, setIsAvailable] = useState<boolean>(false);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [availableDevices, setAvailableDevices] = useState<BluetoothDeviceInfo[]>([]);
  const [showDeviceList, setShowDeviceList] = useState<boolean>(false);
  const [lastSensorUpdate, setLastSensorUpdate] = useState<string>('--/--/---- - --:--');

  useEffect(() => {
    const checkBluetooth = async () => {
      const available = bluetoothService.isBluetoothAvailable();
      setIsAvailable(available);
    };

    checkBluetooth();
  }, []);

  useEffect(() => {
    // Registra callback para receber atualizações dos sensores
    const handleSensorUpdate = (data: SensorData) => {
      console.log('Dados dos sensores atualizados:', data);
      setLastSensorUpdate(data.timestamp);

      // Passa os dados para o componente pai se o callback foi fornecido
      if (onSensorUpdate) {
        onSensorUpdate(data);
      }
    };

    bluetoothService.onSensorUpdate(handleSensorUpdate);

    // Cleanup: remove o callback quando o componente desmontar
    return () => {
      bluetoothService.offSensorUpdate(handleSensorUpdate);
    };
  }, [onSensorUpdate]);

  const handleScanDevices = async () => {
    setIsScanning(true);
    try {
      const device = await bluetoothService.requestDevice();
      if (device) {
        setAvailableDevices([device]);
        setShowDeviceList(true);
      }
    } catch (error) {
      console.error('Erro ao escanear dispositivos:', error);
    } finally {
      setIsScanning(false);
    }
  };

  const handleSelectDevice = async (device: BluetoothDeviceInfo) => {
    setIsConnecting(true);
    try {
      const connected = await bluetoothService.connectToDevice();
      if (connected) {
        setDeviceName(device.name || `ID: ${device.id}`);
        setIsConnected(true);
        setShowDeviceList(false);

        // Simular dados de bateria e sinal (em produção, viriam do dispositivo)
        setBattery(Math.floor(Math.random() * 100) + 20);
        setSignalQuality(['Excelente', 'Bom', 'Razoável'][Math.floor(Math.random() * 3)]);
      } else {
        alert('Falha ao conectar ao dispositivo');
      }
    } catch (error) {
      console.error('Erro ao conectar:', error);
      alert('Erro ao conectar ao dispositivo');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = () => {
    bluetoothService.disconnect();
    setIsConnected(false);
    setDeviceName('Nenhum dispositivo selecionado');
    setBattery(0);
    setSignalQuality('Excelente');
    setShowDeviceList(false);
    setAvailableDevices([]);
  };

  if (!isAvailable) {
    return (
      <Paper
        elevation={0}
        sx={{
          padding: '32px',
          backgroundColor: '#FFFFFF',
          borderRadius: '12px',
          border: '1px solid #E8E8E8',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
          textAlign: 'center',
        }}
      >
        <Typography
          variant="h6"
          sx={{
            fontFamily: 'Montserrat, sans-serif',
            color: '#EE3F00',
            fontWeight: 600,
            fontSize: '18px',
            marginBottom: '8px',
          }}
        >
          Bluetooth Indisponível
        </Typography>
        <Typography
          variant="body2"
          sx={{
            fontFamily: 'Roboto, sans-serif',
            color: '#7F8C8D',
            fontSize: '14px',
          }}
        >
          Bluetooth não está disponível neste ambiente
        </Typography>
      </Paper>
    );
  }

  return (
    <Paper
      elevation={0}
      sx={{
        padding: '32px',
        backgroundColor: '#FFFFFF',
        borderRadius: '12px',
        border: '1px solid #E8E8E8',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
      }}
    >
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Box
            sx={{
              width: '48px',
              height: '48px',
              backgroundColor: '#E8F5F4',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#1A535C',
            }}
          >
            <BluetoothIcon />
          </Box>
          <Box>
            <Typography
              variant="h6"
              sx={{
                fontFamily: 'Montserrat, sans-serif',
                color: '#2C3E50',
                fontWeight: 600,
                fontSize: '18px',
                marginBottom: '2px',
              }}
            >
              Conexão Bluetooth
            </Typography>
            <Typography
              variant="body2"
              sx={{
                fontFamily: 'Roboto, sans-serif',
                color: '#7F8C8D',
                fontSize: '12px',
              }}
            >
              Parear com ESP32C3 MiniPlus
            </Typography>
          </Box>
        </Box>

        <Chip
          label={isConnected ? 'Conectado' : 'Desconectado'}
          sx={{
            backgroundColor: isConnected ? '#4ECDC4' : '#D3D3D3',
            color: '#FFFFFF',
            fontFamily: 'Roboto, sans-serif',
            fontWeight: 600,
            fontSize: '12px',
            height: '32px',
            minWidth: '120px',
          }}
        />
      </Box>

      {/* Lista de Dispositivos Disponíveis */}
      {showDeviceList && !isConnected && (
        <Box sx={{ marginBottom: '24px' }}>
          <Typography
            variant="body2"
            sx={{
              fontFamily: 'Montserrat, sans-serif',
              color: '#2C3E50',
              fontWeight: 600,
              fontSize: '14px',
              marginBottom: '12px',
            }}
          >
            Dispositivos Encontrados
          </Typography>

          <Paper
            elevation={0}
            sx={{
              backgroundColor: '#F7F7F7',
              border: '1px solid #E8E8E8',
              borderRadius: '8px',
              overflow: 'hidden',
            }}
          >
            {availableDevices.length > 0 ? (
              <List sx={{ padding: 0 }}>
                {availableDevices.map((device, index) => (
                  <ListItemButton
                    key={device.id}
                    onClick={() => handleSelectDevice(device)}
                    disabled={isConnecting}
                    sx={{
                      padding: '16px',
                      borderBottom: index < availableDevices.length - 1 ? '1px solid #E8E8E8' : 'none',
                      '&:hover': {
                        backgroundColor: '#E8F5F4',
                      },
                      '&:disabled': {
                        opacity: 0.6,
                      },
                    }}
                  >
                    <ListItemText
                      primary={device.name || `Dispositivo ${device.id.substring(0, 8)}`}
                      secondary={`ID: ${device.id}`}
                      primaryTypographyProps={{
                        sx: {
                          fontFamily: 'Montserrat, sans-serif',
                          fontWeight: 600,
                          color: '#2C3E50',
                          fontSize: '14px',
                        },
                      }}
                      secondaryTypographyProps={{
                        sx: {
                          fontFamily: 'Roboto, sans-serif',
                          color: '#7F8C8D',
                          fontSize: '12px',
                        },
                      }}
                    />
                  </ListItemButton>
                ))}
              </List>
            ) : (
              <Box sx={{ padding: '16px', textAlign: 'center' }}>
                <Typography
                  variant="body2"
                  sx={{
                    fontFamily: 'Roboto, sans-serif',
                    color: '#7F8C8D',
                    fontSize: '12px',
                  }}
                >
                  Nenhum dispositivo encontrado
                </Typography>
              </Box>
            )}
          </Paper>
        </Box>
      )}

      {/* Informações do Dispositivo Conectado */}
      {isConnected && (
        <Box sx={{ marginBottom: '24px' }}>
          <Box sx={{ marginBottom: '16px' }}>
            <Typography
              variant="body2"
              sx={{
                fontFamily: 'Roboto, sans-serif',
                color: '#7F8C8D',
                fontSize: '12px',
                marginBottom: '6px',
              }}
            >
              Dispositivo Conectado
            </Typography>
            <Typography
              variant="body1"
              sx={{
                fontFamily: 'Roboto, sans-serif',
                color: '#2C3E50',
                fontSize: '16px',
                fontWeight: 500,
              }}
            >
              {deviceName}
            </Typography>
          </Box>

          <Box sx={{ marginBottom: '16px' }}>
            <Typography
              variant="body2"
              sx={{
                fontFamily: 'Roboto, sans-serif',
                color: '#7F8C8D',
                fontSize: '12px',
                marginBottom: '6px',
              }}
            >
              Bateria: {battery}%
            </Typography>
            <LinearProgress
              variant="determinate"
              value={battery}
              sx={{
                height: '8px',
                borderRadius: '4px',
                backgroundColor: '#E8F5F4',
                '& .MuiLinearProgress-bar': {
                  backgroundColor: battery > 50 ? '#4ECDC4' : battery > 20 ? '#FFB515' : '#EE3F00',
                  borderRadius: '4px',
                },
              }}
            />
          </Box>

          <Box sx={{ marginBottom: '16px' }}>
            <Typography
              variant="body2"
              sx={{
                fontFamily: 'Roboto, sans-serif',
                color: '#7F8C8D',
                fontSize: '12px',
                marginBottom: '6px',
              }}
            >
              Qualidade do Sinal
            </Typography>
            <Typography
              variant="body1"
              sx={{
                fontFamily: 'Roboto, sans-serif',
                color: '#2C3E50',
                fontSize: '16px',
                fontWeight: 500,
              }}
            >
              {signalQuality}
            </Typography>
          </Box>

          <Box>
            <Typography
              variant="body2"
              sx={{
                fontFamily: 'Roboto, sans-serif',
                color: '#7F8C8D',
                fontSize: '12px',
                marginBottom: '6px',
              }}
            >
              Última Leitura dos Sensores
            </Typography>
            <Typography
              variant="body1"
              sx={{
                fontFamily: 'Roboto, sans-serif',
                color: '#2C3E50',
                fontSize: '16px',
                fontWeight: 500,
              }}
            >
              {lastSensorUpdate}
            </Typography>
          </Box>
        </Box>
      )}

      {/* Botões de Ação */}
      <Box sx={{ display: 'flex', gap: '12px' }}>
        {!isConnected && (
          <Button
            fullWidth
            variant="contained"
            onClick={handleScanDevices}
            disabled={isScanning || isConnecting}
            sx={{
              backgroundColor: '#1A535C',
              color: '#FFFFFF',
              fontFamily: 'Roboto, sans-serif',
              fontWeight: 500,
              textTransform: 'none',
              padding: '12px 24px',
              fontSize: '16px',
              borderRadius: '8px',
              boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              '&:hover': {
                backgroundColor: '#215761',
                boxShadow: '0 4px 8px rgba(0, 0, 0, 0.15)',
              },
              '&:disabled': {
                backgroundColor: '#D3D3D3',
                color: '#7F8C8D',
              },
            }}
          >
            {isScanning ? (
              <>
                <CircularProgress size={20} sx={{ color: '#FFFFFF' }} />
                Procurando...
              </>
            ) : (
              <>
                <ScanIcon />
                Escanear Dispositivos
              </>
            )}
          </Button>
        )}

        {isConnected && (
          <Button
            fullWidth
            variant="contained"
            onClick={handleDisconnect}
            disabled={isConnecting}
            sx={{
              backgroundColor: '#EE3F00',
              color: '#FFFFFF',
              fontFamily: 'Roboto, sans-serif',
              fontWeight: 500,
              textTransform: 'none',
              padding: '12px 24px',
              fontSize: '16px',
              borderRadius: '8px',
              boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
              '&:hover': {
                backgroundColor: '#C23400',
                boxShadow: '0 4px 8px rgba(0, 0, 0, 0.15)',
              },
              '&:disabled': {
                backgroundColor: '#D3D3D3',
                color: '#7F8C8D',
              },
            }}
          >
            {isConnecting ? 'Desconectando...' : 'Desconectar'}
          </Button>
        )}
      </Box>
    </Paper>
  );
};

export default BluetoothConnection;
