import { useState, useEffect, useRef } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import BluetoothConnection from "../components/BluetoothComponent";
import { SensorData } from "../services/bluetooth";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

// Ícone de Servidor
const ServerIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <rect
      x="2"
      y="3"
      width="20"
      height="5"
      rx="1"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect
      x="2"
      y="10"
      width="20"
      height="5"
      rx="1"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect
      x="2"
      y="17"
      width="20"
      height="4"
      rx="1"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="6" cy="5.5" r="0.5" fill="currentColor" />
    <circle cx="6" cy="12.5" r="0.5" fill="currentColor" />
    <circle cx="6" cy="19" r="0.5" fill="currentColor" />
  </svg>
);

// Ícone de Sensor
const SensorIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <circle
      cx="12"
      cy="12"
      r="3"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12 1V5M12 19V23M23 12H19M5 12H1M20.485 3.515L17.657 6.343M6.343 17.657L3.515 20.485M3.515 3.515L6.343 6.343M17.657 17.657L20.485 20.485"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

interface TimeSeriesData {
  time: number;
  polegar: number;
  indicador: number;
  medio: number;
  anular: number;
  mindinho: number;
}

export default function ConfiguracoesLuva() {
  const [serverStatus, setServerStatus] = useState<
    "Conectado" | "Desconectado"
  >("Desconectado");
  const [serverLatency, setServerLatency] = useState<number>(0);
  const [lastSync, setLastSync] = useState<string>("--/--/---- - --:--");

  const [sensorHistory, setSensorHistory] = useState<TimeSeriesData[]>([]);
  const maxDataPoints = 30; // Número máximo de pontos no gráfico (reduzido para melhor performance)
  const timeCounterRef = useRef(0);
  const updateCounterRef = useRef(0);

  const handleTestServer = () => {
    setServerStatus("Conectado");
    setServerLatency(Math.floor(Math.random() * 50) + 10);
    const now = new Date();
    setLastSync(
      `${now.getDate().toString().padStart(2, "0")}/${(now.getMonth() + 1).toString().padStart(2, "0")}/${now.getFullYear()} - ${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`
    );
  };

  const handleSensorUpdate = (data: SensorData) => {
    // Atualiza apenas a cada 5 leituras para reduzir flickering
    updateCounterRef.current += 1;
    if (updateCounterRef.current % 5 !== 0) {
      return;
    }

    // Cria novo ponto de dados para o gráfico
    const newDataPoint: TimeSeriesData = {
      time: timeCounterRef.current,
      polegar: data.rawValues.polegar,
      indicador: data.rawValues.indicador,
      medio: data.rawValues.medio,
      anular: data.rawValues.anular,
      mindinho: data.rawValues.mindinho,
    };

    timeCounterRef.current += 1; // Incrementa em unidades inteiras

    setSensorHistory((prev) => {
      const updated = [...prev, newDataPoint];
      // Mantém apenas os últimos N pontos
      if (updated.length > maxDataPoints) {
        return updated.slice(updated.length - maxDataPoints);
      }
      return updated;
    });
  };

  return (
    <Box
      sx={{ padding: "32px", backgroundColor: "#F7F7F7", minHeight: "100vh" }}
    >
      {/* Header */}
      <Box sx={{ marginBottom: "32px" }}>
        <Typography
          variant="h4"
          sx={{
            fontFamily: "Montserrat, sans-serif",
            color: "#2C3E50",
            fontWeight: 600,
            marginBottom: "4px",
          }}
        >
          Configurações da Luva
        </Typography>
        <Typography
          variant="body2"
          sx={{
            fontFamily: "Roboto, sans-serif",
            color: "#7F8C8D",
            fontSize: "14px",
          }}
        >
          Gerencie a conexão e verifique o status dos sensores
        </Typography>
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", gap: "24px" }}>
        {/* Seção 1 e 2: Bluetooth e Servidor lado a lado */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
            gap: "24px",
          }}
        >
          {/* Conexão Bluetooth */}
          <BluetoothConnection onSensorUpdate={handleSensorUpdate} />

          {/* Seção 2: Servidor */}
          <Paper
            elevation={0}
            sx={{
              padding: "32px",
              backgroundColor: "#FFFFFF",
              borderRadius: "12px",
              border: "1px solid #E8E8E8",
              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
            }}
          >
            {/* Header */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "24px",
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <Box
                  sx={{
                    width: "48px",
                    height: "48px",
                    backgroundColor: "#E8F5F4",
                    borderRadius: "8px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#1A535C",
                  }}
                >
                  <ServerIcon />
                </Box>
                <Box>
                  <Typography
                    variant="h6"
                    sx={{
                      fontFamily: "Montserrat, sans-serif",
                      color: "#2C3E50",
                      fontWeight: 600,
                      fontSize: "18px",
                      marginBottom: "2px",
                    }}
                  >
                    Servidor
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      fontFamily: "Roboto, sans-serif",
                      color: "#7F8C8D",
                      fontSize: "12px",
                    }}
                  >
                    Conexão com o Servidor
                  </Typography>
                </Box>
              </Box>

              <Chip
                label={serverStatus}
                sx={{
                  backgroundColor:
                    serverStatus === "Conectado" ? "#4ECDC4" : "#D3D3D3",
                  color: "#FFFFFF",
                  fontFamily: "Roboto, sans-serif",
                  fontWeight: 600,
                  fontSize: "12px",
                  height: "32px",
                  minWidth: "120px",
                }}
              />
            </Box>

            {/* Informações do Servidor */}
            <Box sx={{ marginBottom: "24px" }}>
              <Box sx={{ marginBottom: "16px" }}>
                <Typography
                  variant="body2"
                  sx={{
                    fontFamily: "Roboto, sans-serif",
                    color: "#7F8C8D",
                    fontSize: "12px",
                    marginBottom: "4px",
                  }}
                >
                  Servidor: Nome do Servidor
                </Typography>
                <Typography
                  variant="body1"
                  sx={{
                    fontFamily: "Roboto, sans-serif",
                    color: "#2C3E50",
                    fontSize: "16px",
                    fontWeight: 500,
                  }}
                >
                  api.rehabsense.com
                </Typography>
              </Box>

              <Box sx={{ marginBottom: "16px" }}>
                <Typography
                  variant="body2"
                  sx={{
                    fontFamily: "Roboto, sans-serif",
                    color: "#7F8C8D",
                    fontSize: "12px",
                    marginBottom: "4px",
                  }}
                >
                  Latência: {serverLatency} ms
                </Typography>
                <Typography
                  variant="body1"
                  sx={{
                    fontFamily: "Roboto, sans-serif",
                    color: "#2C3E50",
                    fontSize: "16px",
                    fontWeight: 500,
                  }}
                >
                  {serverLatency > 0 ? "Ótima" : "Desconectado"}
                </Typography>
              </Box>

              <Box>
                <Typography
                  variant="body2"
                  sx={{
                    fontFamily: "Roboto, sans-serif",
                    color: "#7F8C8D",
                    fontSize: "12px",
                    marginBottom: "4px",
                  }}
                >
                  Última Sincronização: xx/xx/xxxx - xx:xx
                </Typography>
                <Typography
                  variant="body1"
                  sx={{
                    fontFamily: "Roboto, sans-serif",
                    color: "#2C3E50",
                    fontSize: "16px",
                    fontWeight: 500,
                  }}
                >
                  {lastSync}
                </Typography>
              </Box>
            </Box>

            {/* Botão */}
            <Button
              fullWidth
              variant="contained"
              onClick={handleTestServer}
              sx={{
                backgroundColor: "#1A535C",
                color: "#FFFFFF",
                fontFamily: "Roboto, sans-serif",
                fontWeight: 500,
                textTransform: "none",
                padding: "12px 24px",
                fontSize: "16px",
                borderRadius: "8px",
                boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
                "&:hover": {
                  backgroundColor: "#215761",
                  boxShadow: "0 4px 8px rgba(0, 0, 0, 0.15)",
                },
              }}
            >
              Testar Conexão
            </Button>
          </Paper>
        </Box>

        {/* Seção 3: Gráfico de Sensores em Tempo Real */}
        <Paper
          elevation={0}
          sx={{
            padding: "32px",
            backgroundColor: "#FFFFFF",
            borderRadius: "12px",
            border: "1px solid #E8E8E8",
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
          }}
        >
          {/* Header */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "24px",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <Box
                sx={{
                  width: "48px",
                  height: "48px",
                  backgroundColor: "#E8F5F4",
                  borderRadius: "8px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#1A535C",
                }}
              >
                <SensorIcon />
              </Box>
              <Box>
                <Typography
                  variant="h6"
                  sx={{
                    fontFamily: "Montserrat, sans-serif",
                    color: "#2C3E50",
                    fontWeight: 600,
                    fontSize: "18px",
                    marginBottom: "2px",
                  }}
                >
                  Dados dos Sensores em Tempo Real
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    fontFamily: "Roboto, sans-serif",
                    color: "#7F8C8D",
                    fontSize: "12px",
                  }}
                >
                  Monitoramento contínuo dos valores dos sensores (0-4095)
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* Gráfico */}
          <Box sx={{ width: "100%", height: "400px" }}>
            {sensorHistory.length > 0 ? (
              <ResponsiveContainer
                width="100%"
                height="100%"
                key="sensor-chart"
              >
                <LineChart
                  data={sensorHistory}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8E8E8" />
                  <XAxis
                    dataKey="time"
                    stroke="#7F8C8D"
                    style={{
                      fontFamily: "Roboto, sans-serif",
                      fontSize: "12px",
                    }}
                    label={{
                      value: "Tempo",
                      position: "insideBottom",
                      offset: -5,
                    }}
                    tickFormatter={(value) => `${value}`}
                  />
                  <YAxis
                    domain={[0, 4095]}
                    stroke="#7F8C8D"
                    style={{
                      fontFamily: "Roboto, sans-serif",
                      fontSize: "12px",
                    }}
                    label={{
                      value: "Valor ADC",
                      angle: -90,
                      position: "insideLeft",
                    }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#FFFFFF",
                      border: "1px solid #E8E8E8",
                      borderRadius: "8px",
                      fontFamily: "Roboto, sans-serif",
                    }}
                    labelFormatter={(value) => `Leitura ${value}`}
                  />
                  <Legend
                    wrapperStyle={{
                      fontFamily: "Roboto, sans-serif",
                      fontSize: "12px",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="polegar"
                    stroke="#FF6B6B"
                    strokeWidth={2}
                    dot={false}
                    name="Polegar"
                    isAnimationActive
                  />
                  <Line
                    type="monotone"
                    dataKey="indicador"
                    stroke="#4ECDC4"
                    strokeWidth={2}
                    dot={false}
                    name="Indicador"
                    isAnimationActive
                  />
                  <Line
                    type="monotone"
                    dataKey="medio"
                    stroke="#FFB515"
                    strokeWidth={2}
                    dot={false}
                    name="Médio"
                    isAnimationActive
                  />
                  <Line
                    type="monotone"
                    dataKey="anular"
                    stroke="#95E1D3"
                    strokeWidth={2}
                    dot={false}
                    name="Anular"
                    isAnimationActive
                  />
                  <Line
                    type="monotone"
                    dataKey="mindinho"
                    stroke="#A569BD"
                    strokeWidth={2}
                    dot={false}
                    name="Mindinho"
                    isAnimationActive
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <Box
                sx={{
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: "#F7F7F7",
                  borderRadius: "8px",
                  border: "1px solid #E8E8E8",
                }}
              >
                <Typography
                  variant="body1"
                  sx={{
                    fontFamily: "Roboto, sans-serif",
                    color: "#7F8C8D",
                    fontSize: "14px",
                  }}
                >
                  Conecte a luva via Bluetooth para visualizar os dados dos
                  sensores
                </Typography>
              </Box>
            )}
          </Box>
        </Paper>
      </Box>
    </Box>
  );
}
