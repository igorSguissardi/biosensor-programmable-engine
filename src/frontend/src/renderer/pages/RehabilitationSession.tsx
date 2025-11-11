import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardHeader from "@mui/material/CardHeader";
import LinearProgress from "@mui/material/LinearProgress";
import Chip from "@mui/material/Chip";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import PauseIcon from "@mui/icons-material/Pause";
import SkipNextIcon from "@mui/icons-material/SkipNext";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import GestureIcon from "@mui/icons-material/Gesture";
import { sessionsService, Session } from "../services/sessionsService";
import { plansService } from "../services/plansService";
import { patientsService } from "../services/patientsService";
import { bluetoothService, SensorData } from "../services/bluetooth";

interface Exercise {
  id: string;
  name: string;
  icon: string;
  force: number;
  duration: number;
  repetitions: number;
  exerciseDefId: string;
}

// Mapear nomes de exercícios para ícones
const getExerciseIcon = (name: string): string => {
  const iconMap: Record<string, string> = {
    "Pinça Polpa-Polpa": "👌",
    "Pinça Trípode": "🤏",
    "Preensão Palmar": "✊",
    "Preensão Lateral": "👍",
    "Gancho": "🪝",
  };
  return iconMap[name] || "🤲";
};

export default function RehabilitationSession() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [currentRepetition, setCurrentRepetition] = useState(1);
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentForce, setCurrentForce] = useState(0);
  const [sensorData, setSensorData] = useState<{ time: string; value: number; status: string; hand: string; finger: string }[]>([]);

  // Novos estados para integração
  const [session, setSession] = useState<Session | null>(null);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [patientName, setPatientName] = useState<string>("");

  // Estados para armazenamento local de telemetria
  const [telemetryBuffer, setTelemetryBuffer] = useState<Array<{
    timestamp: string;
    payload: Record<string, unknown>;
  }>>([]);
  const [isBluetoothConnected, setIsBluetoothConnected] = useState(false);
  const [latestSensorData, setLatestSensorData] = useState<SensorData | null>(null);

  const currentExercise = exercises[currentExerciseIndex];
  const totalExercises = exercises.length;
  const totalRepetitions = currentExercise?.repetitions || 1;

  const overallProgress = currentExercise
    ? Math.round(
        ((currentExerciseIndex * 100 + (currentRepetition - 1) * (100 / currentExercise.repetitions)) / totalExercises)
      )
    : 0;

  /**
   * HOOK: Inicializar Sessão
   *
   * Ao carregar a página:
   * 1. Busca informações do paciente
   * 2. Busca plano ativo do paciente
   * 3. Cria sessão no backend
   * 4. Carrega exercícios do plano
   */
  useEffect(() => {
    const initializeSession = async () => {
      if (!id) {
        setError("ID do paciente não encontrado");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);

        // 1. Buscar informações do paciente
        const patient = await patientsService.getPatientById(id);
        setPatientName(patient.fullName);

        // 2. Buscar plano ativo do paciente
        const plansData = await plansService.listPlans(1, 10, id, true);

        if (plansData.items.length === 0 || !plansData.items[0].items || plansData.items[0].items.length === 0) {
          setError("Este paciente não possui um plano de exercícios ativo. Por favor, crie um plano antes de iniciar a sessão.");
          setLoading(false);
          return;
        }

        const plan = plansData.items[0];

        // 3. Criar sessão no backend
        const newSession = await sessionsService.createSession({
          patientId: id,
          planId: plan.id,
        });

        setSession(newSession);

        // 4. Carregar exercícios do plano para a interface
        const loadedExercises: Exercise[] = plan.items.map((item) => ({
          id: item.id,
          name: item.exerciseDef?.name || "Exercício",
          icon: getExerciseIcon(item.exerciseDef?.name || ""),
          force: item.targetForcePct,
          duration: item.durationSec,
          repetitions: item.repetitions,
          exerciseDefId: item.exerciseDefId,
        }));

        setExercises(loadedExercises);

        // 5. Adicionar exercícios à sessão no backend
        for (let i = 0; i < plan.items.length; i++) {
          const item = plan.items[i];
          await sessionsService.createExercise(newSession.id, {
            exerciseDefId: item.exerciseDefId,
            order: i + 1,
            targetForcePct: item.targetForcePct,
            durationSec: item.durationSec,
            repetitionsPlanned: item.repetitions,
          });
        }

        setLoading(false);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Erro ao inicializar sessão";
        setError(errorMessage);
        setLoading(false);
      }
    };

    initializeSession();
  }, [id]);

  /**
   * HOOK: Conectar ao Bluetooth e Registrar Callback
   *
   * Registra um callback para receber dados dos sensores da luva em tempo real
   */
  useEffect(() => {
    const handleSensorUpdate = (data: SensorData) => {
      console.log("Dados da luva recebidos:", data);
      setLatestSensorData(data);
      setIsBluetoothConnected(true);

      // Calcula força média de todos os dedos
      const averageForce = (
        data.polegar + data.indicador + data.medio + data.anular + data.mindinho
      ) / 5;

      setCurrentForce(averageForce);

      // Adiciona ao buffer de telemetria (armazenamento local)
      if (session && isRunning) {
        const telemetryEntry = {
          timestamp: new Date().toISOString(),
          payload: {
            polegar: data.polegar,
            indicador: data.indicador,
            medio: data.medio,
            anular: data.anular,
            mindinho: data.mindinho,
            rawPolegar: data.rawValues.polegar,
            rawIndicador: data.rawValues.indicador,
            rawMedio: data.rawValues.medio,
            rawAnular: data.rawValues.anular,
            rawMindinho: data.rawValues.mindinho,
            averageForce,
            exerciseId: currentExercise?.id,
            exerciseDefId: currentExercise?.exerciseDefId,
            exerciseName: currentExercise?.name,
            repetition: currentRepetition,
            targetForce: currentExercise?.force,
            sessionId: session.id,
          } as Record<string, unknown>
        };

        setTelemetryBuffer(prev => [...prev, telemetryEntry]);

        // Atualiza UI com dados da luva
        const now = new Date().toLocaleTimeString("pt-BR");
        const status = averageForce >= (currentExercise?.force * 0.9 || 0) ? "✓ OK" : "↑ Aumentar";

        setSensorData(prev => [
          ...prev.slice(-4),
          {
            time: now,
            value: averageForce,
            status,
            hand: "Luva Conectada",
            finger: "Força Média"
          }
        ]);
      }
    };

    // Registra callback
    bluetoothService.onSensorUpdate(handleSensorUpdate);

    // Cleanup: remove callback ao desmontar
    return () => {
      bluetoothService.offSensorUpdate(handleSensorUpdate);
    };
  }, [session, isRunning, currentExercise, currentRepetition]);

  /**
   * HOOK: Controlar Exercício em Execução
   */
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRunning && progress < 100) {
      interval = setInterval(() => {
        setProgress((prev) => {
          const newProgress = prev + (100 / currentExercise.duration);
          if (newProgress >= 100) {
            setIsRunning(false);
            handleRepetitionComplete();
            return 100;
          }
          return newProgress;
        });

        // Se não há conexão Bluetooth, simula dados (modo fallback)
        if (!isBluetoothConnected) {
          const simulatedForce = Math.random() * currentExercise.force * 1.2;
          setCurrentForce(simulatedForce);

          const now = new Date().toLocaleTimeString("pt-BR");
          const status = simulatedForce >= currentExercise.force * 0.9 ? "✓ OK" : "↑ Aumentar";

          setSensorData(prev => [
            ...prev.slice(-4),
            {
              time: now,
              value: simulatedForce,
              status,
              hand: "Modo Simulado",
              finger: "Sem Luva"
            }
          ]);

          // Armazena telemetria simulada localmente
          const telemetryEntry = {
            timestamp: new Date().toISOString(),
            payload: {
              force: simulatedForce,
              targetForce: currentExercise.force,
              exerciseId: currentExercise.id,
              exerciseDefId: currentExercise.exerciseDefId,
              exerciseName: currentExercise.name,
              repetition: currentRepetition,
              sessionId: session?.id,
              mode: "simulated",
            } as Record<string, unknown>
          };

          setTelemetryBuffer(prev => [...prev, telemetryEntry]);
        }
        // Nota: Dados reais da luva são capturados no useEffect do bluetooth
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning, progress, currentExercise]);

  const handleRepetitionComplete = () => {
    if (currentRepetition < currentExercise.repetitions) {
      setCurrentRepetition(prev => prev + 1);
      setProgress(0);
    } else {
      handleNextExercise();
    }
  };

  const handleNextExercise = () => {
    if (currentExerciseIndex < totalExercises - 1) {
      setCurrentExerciseIndex(prev => prev + 1);
      setCurrentRepetition(1);
      setProgress(0);
      setCurrentForce(0);
    }
  };

  const handlePlayPause = async () => {
    // Iniciar sessão no backend na primeira vez
    if (!isRunning && session && session.status === "CREATED") {
      try {
        await sessionsService.startSession(session.id);
        setSession({ ...session, status: "RUNNING" });
      } catch (err) {
        console.error("Erro ao iniciar sessão:", err);
      }
    }

    setIsRunning(!isRunning);
    if (!isRunning && progress === 100) {
      setProgress(0);
    }
  };

  const handleFinishSession = async () => {
    if (!session) return;

    try {
      console.log(`Finalizando sessão... ${telemetryBuffer.length} leituras armazenadas localmente`);

      // 1. Enviar todas as leituras armazenadas localmente em lote
      if (telemetryBuffer.length > 0) {
        console.log("Enviando telemetria em lote para o backend...");

        // Envia em chunks de 100 leituras para não sobrecarregar o servidor
        const chunkSize = 100;
        for (let i = 0; i < telemetryBuffer.length; i += chunkSize) {
          const chunk = telemetryBuffer.slice(i, i + chunkSize);

          await sessionsService.sendTelemetry(session.id, {
            readings: chunk
          });

          console.log(`Chunk ${Math.floor(i / chunkSize) + 1} enviado (${chunk.length} leituras)`);
        }

        console.log("Todas as leituras foram enviadas com sucesso!");
      } else {
        console.warn("Nenhuma leitura de telemetria foi coletada durante a sessão");
      }

      // 2. Completar sessão no backend
      await sessionsService.completeSession(session.id);

      // 3. Limpar buffer local
      setTelemetryBuffer([]);

      // 4. Redirecionar para resumo da sessão
      navigate(`/sessoes/${session.id}`);
    } catch (err) {
      console.error("Erro ao finalizar sessão:", err);
      alert("Erro ao finalizar sessão. Por favor, tente novamente.");
    }
  };

  const isSessionComplete = currentExerciseIndex === totalExercises - 1 && currentRepetition === currentExercise?.repetitions;

  // Estados de loading e erro
  if (loading) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#FAFAFA",
        }}
      >
        <Box sx={{ textAlign: "center" }}>
          <LinearProgress sx={{ width: "200px", mb: 2 }} />
          <Typography sx={{ color: "#666", fontFamily: "Roboto, sans-serif" }}>
            Carregando sessão...
          </Typography>
        </Box>
      </Box>
    );
  }

  if (error || !currentExercise) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#FAFAFA",
          p: 3,
        }}
      >
        <Card sx={{ maxWidth: "500px", p: 4, textAlign: "center" }}>
          <Typography
            variant="h5"
            sx={{
              fontFamily: "Montserrat, sans-serif",
              fontWeight: 700,
              color: "#D32F2F",
              mb: 2,
            }}
          >
            Erro ao Carregar Sessão
          </Typography>
          <Typography
            sx={{
              color: "#666",
              fontFamily: "Roboto, sans-serif",
              mb: 3,
            }}
          >
            {error || "Não foi possível carregar os exercícios"}
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate(`/pacientes/${id}`)}
            sx={{
              backgroundColor: "#1A535C",
              "&:hover": { backgroundColor: "#0D2D33" },
            }}
          >
            Voltar para Detalhes do Paciente
          </Button>
        </Card>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: "100vh", backgroundColor: "#FAFAFA", p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 3, pb: 2, borderBottom: "2px solid #E8E8E8" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
          <Button
            variant="text"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate(`/pacientes/${id}`)}
            sx={{ color: "#1A535C" }}
          >
            Voltar
          </Button>
        </Box>

        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Box>
            <Typography
              variant="h5"
              sx={{
                fontFamily: "Montserrat, sans-serif",
                fontWeight: 700,
                color: "#1A1A1A",
                mb: 0.5,
              }}
            >
              Sessão de Reabilitação Manual
            </Typography>
            <Typography
              sx={{
                color: "#666",
                fontFamily: "Roboto, sans-serif",
                fontSize: "14px",
              }}
            >
              Exercício {currentExerciseIndex + 1}/{totalExercises} • Repetição {currentRepetition}/{totalRepetitions}
            </Typography>
          </Box>

          <Box sx={{ display: "flex", gap: 1 }}>
            <Chip
              label={isBluetoothConnected ? "🔗 Luva Conectada" : "📱 Modo Simulado"}
              sx={{
                backgroundColor: isBluetoothConnected ? "#4ECDC4" : "#FFB515",
                color: "#FFF",
                fontFamily: "Roboto, sans-serif",
                fontWeight: 600,
                fontSize: "12px",
                height: "auto",
              }}
            />
            <Chip
              label={`📊 ${telemetryBuffer.length} leituras`}
              sx={{
                backgroundColor: "#7F8C8D",
                color: "#FFF",
                fontFamily: "Roboto, sans-serif",
                fontWeight: 600,
                fontSize: "12px",
                height: "auto",
              }}
            />
            <Chip
              label={`${overallProgress}% CONCLUÍDO`}
              sx={{
                backgroundColor: "#1A535C",
                color: "#FFF",
                fontFamily: "Roboto, sans-serif",
                fontWeight: 600,
                fontSize: "14px",
                padding: "8px 16px",
                height: "auto",
              }}
            />
          </Box>
        </Box>
      </Box>

      {/* Main Content - 3 Column Layout */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "1fr 1fr" },
          gap: 3,
          height: "calc(100vh - 200px)",
        }}
      >

        {/* Left Column - Exercise Visualization */}
        <Box>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, height: "100%" }}>
            {/* Main Exercise Card */}
            <Card
              sx={{
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
                border: "2px solid #1A535C",
                borderRadius: "12px",
                flex: 1,
                display: "flex",
                flexDirection: "column",
              }}
            >
              <CardContent
                sx={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 2,
                  p: 4,
                }}
              >
                <Typography sx={{ fontSize: "80px", mb: 2 }}>
                  {currentExercise.icon}
                </Typography>
                <Typography
                  sx={{
                    fontFamily: "Inter, sans-serif",
                    fontSize: "24px",
                    fontWeight: 600,
                    color: "#1A1A1A",
                  }}
                >
                  {currentExercise.name}
                </Typography>
                <Typography
                  sx={{
                    color: "#666",
                    fontFamily: "Roboto, sans-serif",
                    fontSize: "14px",
                  }}
                >
                  {currentExercise.force}% - {currentExercise.duration}s
                </Typography>
              </CardContent>
            </Card>

            {/* Progress Section */}
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <Box>
                <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                  <Typography
                    sx={{
                      fontFamily: "Roboto, sans-serif",
                      fontSize: "14px",
                      fontWeight: 500,
                      color: "#1A1A1A",
                    }}
                  >
                    Progresso da repetição
                  </Typography>
                  <Typography
                    sx={{
                      fontFamily: "Roboto, sans-serif",
                      fontSize: "14px",
                      fontWeight: 600,
                      color: "#1A535C",
                    }}
                  >
                    {Math.round(progress)}%
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={progress}
                  sx={{
                    height: "12px",
                    borderRadius: "6px",
                    backgroundColor: "#E8E8E8",
                    "& .MuiLinearProgress-bar": {
                      backgroundColor: "#1A535C",
                      borderRadius: "6px",
                    },
                  }}
                />
              </Box>

              {/* Force Display */}
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
                <Box>
                  <Card
                    sx={{
                      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
                      border: "1px solid #E8E8E8",
                      borderRadius: "12px",
                    }}
                  >
                    <CardContent sx={{ textAlign: "center", p: 2 }}>
                      <Typography
                        sx={{
                          fontFamily: "Roboto, sans-serif",
                          fontSize: "12px",
                          color: "#666",
                          mb: 1,
                        }}
                      >
                        Força Alvo
                      </Typography>
                      <Typography
                        sx={{
                          fontFamily: "Inter, sans-serif",
                          fontSize: "32px",
                          fontWeight: 600,
                          color: "#1A1A1A",
                        }}
                      >
                        {currentExercise.force}%
                      </Typography>
                    </CardContent>
                  </Card>
                </Box>
                <Box>
                  <Card
                    sx={{
                      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
                      border: "1px solid #E8E8E8",
                      borderRadius: "12px",
                    }}
                  >
                    <CardContent sx={{ textAlign: "center", p: 2 }}>
                      <Typography
                        sx={{
                          fontFamily: "Roboto, sans-serif",
                          fontSize: "12px",
                          color: "#666",
                          mb: 1,
                        }}
                      >
                        Força Atual
                      </Typography>
                      <Typography
                        sx={{
                          fontFamily: "Inter, sans-serif",
                          fontSize: "32px",
                          fontWeight: 600,
                          color: currentForce >= currentExercise.force * 0.9 ? "#4ECDC4" : "#C23400",
                        }}
                      >
                        {Math.round(currentForce)}%
                      </Typography>
                    </CardContent>
                  </Card>
                </Box>
              </Box>
            </Box>

            {/* Exercise Sequence */}
            <Card
              sx={{
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
                border: "1px solid #E8E8E8",
                borderRadius: "12px",
              }}
            >
              <CardContent sx={{ p: 2 }}>
                <Typography
                  sx={{
                    fontFamily: "Roboto, sans-serif",
                    fontSize: "12px",
                    fontWeight: 600,
                    color: "#666",
                    mb: 2,
                    textTransform: "uppercase",
                  }}
                >
                  Sequência da sessão
                </Typography>
                <Box
                  sx={{
                    display: "flex",
                    gap: 2,
                    overflowX: "auto",
                    pb: 1,
                    "&::-webkit-scrollbar": {
                      height: "4px",
                    },
                    "&::-webkit-scrollbar-track": {
                      background: "#E8E8E8",
                      borderRadius: "2px",
                    },
                    "&::-webkit-scrollbar-thumb": {
                      background: "#1A535C",
                      borderRadius: "2px",
                    },
                  }}
                >
                  {exercises.map((ex, idx) => (
                    <Box
                      key={`${ex.id}-${idx}`}
                      sx={{
                        minWidth: "100px",
                        p: 2,
                        borderRadius: "10px",
                        border: "2px solid",
                        borderColor: idx === currentExerciseIndex ? "#1A535C" : idx < currentExerciseIndex ? "#4ECDC4" : "#E8E8E8",
                        backgroundColor: idx === currentExerciseIndex ? "#E8F4F5" : idx < currentExerciseIndex ? "#E8F5F4" : "#FFF",
                        textAlign: "center",
                        transition: "all 0.2s",
                        position: "relative",
                      }}
                    >
                      <Typography sx={{ fontSize: "28px", mb: 1 }}>
                        {ex.icon}
                      </Typography>
                      <Typography
                        sx={{
                          fontFamily: "Inter, sans-serif",
                          fontSize: "11px",
                          fontWeight: 600,
                          color: "#1A1A1A",
                          mb: 0.5,
                        }}
                      >
                        {ex.name}
                      </Typography>
                      <Typography
                        sx={{
                          fontFamily: "Roboto, sans-serif",
                          fontSize: "10px",
                          color: "#999",
                        }}
                      >
                        {ex.force}% • {ex.duration}s
                      </Typography>
                      {idx < currentExerciseIndex && (
                        <CheckCircleIcon
                          sx={{
                            position: "absolute",
                            top: -8,
                            right: -8,
                            color: "#4ECDC4",
                            fontSize: "24px",
                            backgroundColor: "#FFF",
                            borderRadius: "50%",
                            border: "2px solid #FFF",
                          }}
                        />
                      )}
                    </Box>
                  ))}
                </Box>
              </CardContent>
            </Card>

            {/* Control Buttons */}
            <Box sx={{ display: "flex", gap: 2 }}>
              <Button
                variant="contained"
                startIcon={isRunning ? <PauseIcon /> : <PlayArrowIcon />}
                onClick={handlePlayPause}
                fullWidth
                sx={{
                  backgroundColor: "#1A535C",
                  color: "#FFF",
                  fontFamily: "Roboto, sans-serif",
                  fontWeight: 600,
                  textTransform: "none",
                  fontSize: "16px",
                  padding: "12px 24px",
                  borderRadius: "8px",
                  "&:hover": {
                    backgroundColor: "#215761",
                  },
                }}
              >
                {isRunning ? "Pausar" : progress === 0 ? "Iniciar" : "Continuar"}
              </Button>
              <Button
                variant="outlined"
                startIcon={<SkipNextIcon />}
                onClick={handleNextExercise}
                disabled={isSessionComplete}
                sx={{
                  borderColor: "#1A535C",
                  color: "#1A535C",
                  fontFamily: "Roboto, sans-serif",
                  fontWeight: 600,
                  textTransform: "none",
                  fontSize: "16px",
                  padding: "12px 24px",
                  borderRadius: "8px",
                  "&:hover": {
                    borderColor: "#1A535C",
                    backgroundColor: "rgba(26, 83, 92, 0.08)",
                  },
                }}
              >
                Próximo
              </Button>
            </Box>

            {/* Finalize Button */}
            {isSessionComplete && (
              <Button
                variant="contained"
                fullWidth
                startIcon={<CheckCircleIcon />}
                onClick={handleFinishSession}
                sx={{
                  backgroundColor: "#4ECDC4",
                  color: "#FFF",
                  fontFamily: "Roboto, sans-serif",
                  fontWeight: 600,
                  textTransform: "none",
                  fontSize: "16px",
                  padding: "12px 24px",
                  borderRadius: "8px",
                  "&:hover": {
                    backgroundColor: "#3EBCB4",
                  },
                }}
              >
                Finalizar Sessão
              </Button>
            )}
          </Box>
        </Box>

        {/* Right Column - Sensor Readings */}
        <Box>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, height: "100%" }}>
            {/* Sensor Data Card */}
            <Card
              sx={{
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
                border: "1px solid #E8E8E8",
                borderRadius: "12px",
                flex: 1,
                display: "flex",
                flexDirection: "column",
              }}
            >
              <CardHeader
                avatar={
                  <GestureIcon sx={{ color: "#1A535C", fontSize: "24px" }} />
                }
                title={
                  <Typography
                    sx={{
                      fontFamily: "Inter, sans-serif",
                      fontSize: "16px",
                      fontWeight: 600,
                      color: "#1A1A1A",
                    }}
                  >
                    Leituras em tempo real
                  </Typography>
                }
              />
              <CardContent
                sx={{
                  flex: 1,
                  overflowY: "auto",
                  display: "flex",
                  flexDirection: "column",
                  gap: 2,
                  "&::-webkit-scrollbar": {
                    width: "6px",
                  },
                  "&::-webkit-scrollbar-track": {
                    background: "#E8E8E8",
                    borderRadius: "3px",
                  },
                  "&::-webkit-scrollbar-thumb": {
                    background: "#1A535C",
                    borderRadius: "3px",
                  },
                }}
              >
                {sensorData.length === 0 ? (
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      flex: 1,
                      color: "#999",
                    }}
                  >
                    <GestureIcon sx={{ fontSize: "48px", mb: 1, opacity: 0.4 }} />
                    <Typography sx={{ fontSize: "14px" }}>
                      Aguardando dados...
                    </Typography>
                  </Box>
                ) : (
                  sensorData.map((data, idx) => (
                    <Box
                      key={idx}
                      sx={{
                        p: 2.5,
                        backgroundColor: "#FAFAFA",
                        border: "1px solid #E8E8E8",
                        borderRadius: "10px",
                        animation: "fadeIn 0.3s ease-in",
                        "@keyframes fadeIn": {
                          from: { opacity: 0, transform: "translateY(-10px)" },
                          to: { opacity: 1, transform: "translateY(0)" },
                        },
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          mb: 1.5,
                        }}
                      >
                        <Box>
                          <Typography
                            sx={{
                              fontFamily: "Roboto, sans-serif",
                              fontSize: "12px",
                              fontWeight: 600,
                              color: "#1A1A1A",
                            }}
                          >
                            {data.hand}
                          </Typography>
                          <Typography
                            sx={{
                              fontFamily: "Roboto, sans-serif",
                              fontSize: "11px",
                              color: "#666",
                              mt: 0.25,
                            }}
                          >
                            {data.finger}
                          </Typography>
                        </Box>
                        <Chip
                          label={data.status}
                          size="small"
                          sx={{
                            backgroundColor: data.status.includes("OK") ? "#E8F4F5" : "#FFE8E8",
                            color: data.status.includes("OK") ? "#1A535C" : "#C23400",
                            fontFamily: "Roboto, sans-serif",
                            fontWeight: 600,
                            fontSize: "11px",
                            height: "24px",
                          }}
                        />
                      </Box>
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <Typography
                          sx={{
                            fontFamily: "Inter, sans-serif",
                            fontSize: "20px",
                            fontWeight: 600,
                            color: "#1A1A1A",
                          }}
                        >
                          {Math.round(data.value)}%
                        </Typography>
                        <Typography
                          sx={{
                            fontFamily: "Roboto, sans-serif",
                            fontSize: "11px",
                            color: "#999",
                          }}
                        >
                          {data.time}
                        </Typography>
                      </Box>
                    </Box>
                  ))
                )}
              </CardContent>
            </Card>

            {/* Sensor Details Card - Só aparece quando a luva está conectada */}
            {isBluetoothConnected && latestSensorData && (
              <Card
                sx={{
                  boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
                  border: "2px solid #4ECDC4",
                  borderRadius: "12px",
                }}
              >
                <CardHeader
                  avatar={
                    <Box
                      sx={{
                        width: "40px",
                        height: "40px",
                        borderRadius: "50%",
                        backgroundColor: "#E8F5F4",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "20px",
                      }}
                    >
                      🤚
                    </Box>
                  }
                  title={
                    <Typography
                      sx={{
                        fontFamily: "Inter, sans-serif",
                        fontSize: "16px",
                        fontWeight: 600,
                        color: "#1A1A1A",
                      }}
                    >
                      Sensores da Luva
                    </Typography>
                  }
                  subheader={
                    <Typography
                      sx={{
                        fontFamily: "Roboto, sans-serif",
                        fontSize: "12px",
                        color: "#4ECDC4",
                        fontWeight: 600,
                      }}
                    >
                      Conectada via Bluetooth
                    </Typography>
                  }
                />
                <CardContent sx={{ pt: 0 }}>
                  <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                    {[
                      { name: "Polegar", value: latestSensorData.polegar, raw: latestSensorData.rawValues.polegar },
                      { name: "Indicador", value: latestSensorData.indicador, raw: latestSensorData.rawValues.indicador },
                      { name: "Médio", value: latestSensorData.medio, raw: latestSensorData.rawValues.medio },
                      { name: "Anular", value: latestSensorData.anular, raw: latestSensorData.rawValues.anular },
                      { name: "Mindinho", value: latestSensorData.mindinho, raw: latestSensorData.rawValues.mindinho },
                    ].map((sensor) => (
                      <Box
                        key={sensor.name}
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          p: 1.5,
                          backgroundColor: "#FAFAFA",
                          borderRadius: "8px",
                          border: "1px solid #E8E8E8",
                        }}
                      >
                        <Typography
                          sx={{
                            fontFamily: "Roboto, sans-serif",
                            fontSize: "13px",
                            fontWeight: 500,
                            color: "#1A1A1A",
                          }}
                        >
                          {sensor.name}
                        </Typography>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                          <Box sx={{ width: "100px" }}>
                            <LinearProgress
                              variant="determinate"
                              value={sensor.value}
                              sx={{
                                height: "8px",
                                borderRadius: "4px",
                                backgroundColor: "#E8E8E8",
                                "& .MuiLinearProgress-bar": {
                                  backgroundColor:
                                    sensor.value >= 80
                                      ? "#4ECDC4"
                                      : sensor.value >= 60
                                      ? "#FFB515"
                                      : "#EE3F00",
                                  borderRadius: "4px",
                                },
                              }}
                            />
                          </Box>
                          <Typography
                            sx={{
                              fontFamily: "Roboto, sans-serif",
                              fontSize: "14px",
                              fontWeight: 600,
                              color: "#1A535C",
                              minWidth: "40px",
                              textAlign: "right",
                            }}
                          >
                            {sensor.value}%
                          </Typography>
                          <Typography
                            sx={{
                              fontFamily: "Roboto, sans-serif",
                              fontSize: "11px",
                              color: "#999",
                              minWidth: "60px",
                              textAlign: "right",
                            }}
                          >
                            ADC: {sensor.raw}
                          </Typography>
                        </Box>
                      </Box>
                    ))}
                  </Box>
                </CardContent>
              </Card>
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
