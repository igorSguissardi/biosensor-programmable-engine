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
import CircularProgress from "@mui/material/CircularProgress";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import PauseIcon from "@mui/icons-material/Pause";
import SkipNextIcon from "@mui/icons-material/SkipNext";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import GestureIcon from "@mui/icons-material/Gesture";
import { sessionsService, Session, SessionExercise } from "../services/sessionsService";

interface Exercise {
  id: number;
  name: string;
  icon: string;
  force: number;
  duration: number;
  repetitions: number;
}

const mockExercises: Exercise[] = [
  { id: 1, name: "Pinça Polpa-Polpa", icon: "👌", force: 50, duration: 10, repetitions: 3 },
  { id: 2, name: "Preensão Palmar", icon: "✊", force: 60, duration: 8, repetitions: 4 },
  { id: 3, name: "Pinça Trípode", icon: "🤏", force: 45, duration: 12, repetitions: 3 },
  { id: 4, name: "Preensão Lateral", icon: "👍", force: 55, duration: 9, repetitions: 3 },
];

export default function RehabilitationSession() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [currentRepetition, setCurrentRepetition] = useState(1);
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentForce, setCurrentForce] = useState(0);
  const [sensorData, setSensorData] = useState<{ time: string; value: number; status: string; hand: string; finger: string }[]>([]);

  const currentExercise = mockExercises[currentExerciseIndex];
  const totalExercises = mockExercises.length;
  const totalRepetitions = currentExercise.repetitions;

  const overallProgress = Math.round(
    ((currentExerciseIndex * 100 + (currentRepetition - 1) * (100 / currentExercise.repetitions)) / totalExercises)
  );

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

        const simulatedForce = Math.random() * currentExercise.force * 1.2;
        setCurrentForce(simulatedForce);

        const now = new Date().toLocaleTimeString("pt-BR");
        const status = simulatedForce >= currentExercise.force * 0.9 ? "✓ OK" : "↑ Aumentar";
        const hands = ["Mão Esquerda", "Mão Direita"];
        const fingers = ["Polegar", "Indicador", "Médio", "Anelar", "Mínimo"];
        const hand = hands[Math.floor(Math.random() * hands.length)];
        const finger = fingers[Math.floor(Math.random() * fingers.length)];

        setSensorData(prev => [...prev.slice(-4), { time: now, value: simulatedForce, status, hand, finger }]);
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

  const handlePlayPause = () => {
    setIsRunning(!isRunning);
    if (!isRunning && progress === 100) {
      setProgress(0);
    }
  };

  const isSessionComplete = currentExerciseIndex === totalExercises - 1 && currentRepetition === currentExercise.repetitions;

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
                  {mockExercises.map((ex, idx) => (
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
                onClick={() => navigate(`/pacientes/${id}`)}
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
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
