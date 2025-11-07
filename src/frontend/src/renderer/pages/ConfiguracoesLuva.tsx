import { useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import LinearProgress from "@mui/material/LinearProgress";
import BluetoothConnection from "../components/BluetoothComponent";
import { SensorData } from "../services/bluetooth";

// Ícone de Servidor
const ServerIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <rect x="2" y="3" width="20" height="5" rx="1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <rect x="2" y="10" width="20" height="5" rx="1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <rect x="2" y="17" width="20" height="4" rx="1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="6" cy="5.5" r="0.5" fill="currentColor"/>
    <circle cx="6" cy="12.5" r="0.5" fill="currentColor"/>
    <circle cx="6" cy="19" r="0.5" fill="currentColor"/>
  </svg>
);

// Ícone de Sensor
const SensorIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M12 1V5M12 19V23M23 12H19M5 12H1M20.485 3.515L17.657 6.343M6.343 17.657L3.515 20.485M3.515 3.515L6.343 6.343M17.657 17.657L20.485 20.485" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

interface Sensor {
  id: number;
  name: string;
  status: "Ótimo" | "Bom" | "Aviso" | "Erro";
  value: number;
  rawValue?: number;
}

export default function ConfiguracoesLuva() {
  const [serverStatus, setServerStatus] = useState<"Conectado" | "Desconectado">("Desconectado");
  const [serverLatency, setServerLatency] = useState<number>(0);
  const [lastSync, setLastSync] = useState<string>("--/--/---- - --:--");

  const [sensors, setSensors] = useState<Sensor[]>([
    { id: 1, name: "Polegar", status: "Ótimo", value: 0 },
    { id: 2, name: "Indicador", status: "Ótimo", value: 0 },
    { id: 3, name: "Médio", status: "Ótimo", value: 0 },
    { id: 4, name: "Anular", status: "Ótimo", value: 0 },
    { id: 5, name: "Mindinho", status: "Ótimo", value: 0 },
  ]);

  const handleTestServer = () => {
    setServerStatus("Conectado");
    setServerLatency(Math.floor(Math.random() * 50) + 10);
    const now = new Date();
    setLastSync(
      `${now.getDate().toString().padStart(2, "0")}/${(now.getMonth() + 1).toString().padStart(2, "0")}/${now.getFullYear()} - ${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`
    );
  };

  const handleTestAllSensors = () => {
    const newSensors = sensors.map((sensor) => ({
      ...sensor,
      value: Math.floor(Math.random() * 100) + 20,
      status: ["Ótimo", "Bom", "Aviso", "Erro"][Math.floor(Math.random() * 4)] as "Ótimo" | "Bom" | "Aviso" | "Erro",
    }));
    setSensors(newSensors);
  };

  const getSensorStatusColor = (status: string) => {
    switch (status) {
      case "Ótimo":
        return "#4ECDC4";
      case "Bom":
        return "#FFB515";
      case "Aviso":
        return "#FFB515";
      case "Erro":
        return "#EE3F00";
      default:
        return "#7F8C8D";
    }
  };

  const getSensorProgressColor = (value: number) => {
    if (value >= 80) return "#4ECDC4";
    if (value >= 60) return "#FFB515";
    return "#EE3F00";
  };

  const getSensorStatus = (value: number): "Ótimo" | "Bom" | "Aviso" | "Erro" => {
    if (value >= 80) return "Ótimo";
    if (value >= 60) return "Bom";
    if (value >= 40) return "Aviso";
    return "Erro";
  };

  const handleSensorUpdate = (data: SensorData) => {
    console.log("Atualizando sensores com dados reais:", data);

    // Atualiza os sensores com os valores reais do ESP32
    const updatedSensors: Sensor[] = [
      { id: 1, name: "Polegar", value: data.polegar, rawValue: data.rawValues.polegar, status: getSensorStatus(data.polegar) },
      { id: 2, name: "Indicador", value: data.indicador, rawValue: data.rawValues.indicador, status: getSensorStatus(data.indicador) },
      { id: 3, name: "Médio", value: data.medio, rawValue: data.rawValues.medio, status: getSensorStatus(data.medio) },
      { id: 4, name: "Anular", value: data.anular, rawValue: data.rawValues.anular, status: getSensorStatus(data.anular) },
      { id: 5, name: "Mindinho", value: data.mindinho, rawValue: data.rawValues.mindinho, status: getSensorStatus(data.mindinho) },
    ];

    setSensors(updatedSensors);
  };

  return (
    <Box sx={{ padding: "32px", backgroundColor: "#F7F7F7", minHeight: "100vh" }}>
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
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "24px" }}>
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
                backgroundColor: serverStatus === "Conectado" ? "#4ECDC4" : "#D3D3D3",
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

        {/* Seção 3: Status dos Sensores */}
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
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "24px" }}>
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
                  Status dos Sensores
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    fontFamily: "Roboto, sans-serif",
                    color: "#7F8C8D",
                    fontSize: "12px",
                  }}
                >
                  Saúde e integridade dos Sensores da Luva
                </Typography>
              </Box>
            </Box>

            <Button
              variant="contained"
              onClick={handleTestAllSensors}
              sx={{
                backgroundColor: "#7F8C8D",
                color: "#FFFFFF",
                fontFamily: "Roboto, sans-serif",
                fontWeight: 500,
                textTransform: "none",
                padding: "10px 24px",
                fontSize: "14px",
                borderRadius: "8px",
                boxShadow: "0 2px 4px rgba(127, 140, 141, 0.2)",
                "&:hover": {
                  backgroundColor: "#6C7A7B",
                  boxShadow: "0 4px 8px rgba(127, 140, 141, 0.3)",
                },
              }}
            >
              Testar Todos
            </Button>
          </Box>

          {/* Lista de Sensores */}
          <Box sx={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {sensors.map((sensor) => (
              <Box
                key={sensor.id}
                sx={{
                  padding: "20px",
                  backgroundColor: "#F7F7F7",
                  borderRadius: "8px",
                  border: "1px solid #E8E8E8",
                }}
              >
                {/* Header do Sensor */}
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                  <Box>
                    <Typography
                      variant="body1"
                      sx={{
                        fontFamily: "Montserrat, sans-serif",
                        color: "#2C3E50",
                        fontWeight: 600,
                        fontSize: "16px",
                      }}
                    >
                      {sensor.name}
                    </Typography>
                    {sensor.rawValue !== undefined && (
                      <Typography
                        variant="body2"
                        sx={{
                          fontFamily: "Roboto, sans-serif",
                          color: "#7F8C8D",
                          fontSize: "12px",
                          marginTop: "2px",
                        }}
                      >
                        Valor ADC: {sensor.rawValue}
                      </Typography>
                    )}
                  </Box>
                  <Chip
                    label={sensor.status}
                    sx={{
                      backgroundColor: getSensorStatusColor(sensor.status),
                      color: "#FFFFFF",
                      fontFamily: "Roboto, sans-serif",
                      fontWeight: 500,
                      fontSize: "12px",
                      minWidth: "80px",
                    }}
                  />
                </Box>

                {/* Barra de Progresso */}
                <Box sx={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <Box sx={{ flex: 1 }}>
                    <LinearProgress
                      variant="determinate"
                      value={sensor.value}
                      sx={{
                        height: "12px",
                        borderRadius: "6px",
                        backgroundColor: "#E8E8E8",
                        "& .MuiLinearProgress-bar": {
                          backgroundColor: getSensorProgressColor(sensor.value),
                          borderRadius: "6px",
                        },
                      }}
                    />
                  </Box>
                  <Typography
                    variant="body2"
                    sx={{
                      fontFamily: "Montserrat, sans-serif",
                      color: "#2C3E50",
                      fontWeight: 600,
                      fontSize: "14px",
                      minWidth: "40px",
                      textAlign: "right",
                    }}
                  >
                    {sensor.value}%
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>
        </Paper>
      </Box>
    </Box>
  );
}
