import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Checkbox from "@mui/material/Checkbox";
import CircularProgress from "@mui/material/CircularProgress";
import { CheckCircle, Clock, Target, TrendingUp } from "lucide-react";
import {
  sessionsService,
  SessionSummary,
  TelemetryReading,
} from "../services/sessionsService";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  Legend,
} from "recharts";

// Ícone de voltar
const ArrowBackIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path
      d="M19 12H5M5 12L12 19M5 12L12 5"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// Componente de Gráfico de Barras para Performance por Exercício
interface ExercisePerformanceChartProps {
  exercises: SessionSummary["exercises"];
}

const ExercisePerformanceChart = ({
  exercises,
}: ExercisePerformanceChartProps) => {
  if (!exercises || exercises.length === 0) {
    return (
      <Typography sx={{ textAlign: "center", color: "#7F8C8D", py: 4 }}>
        Nenhum exercício para exibir
      </Typography>
    );
  }

  // Preparar dados para o gráfico
  const chartData = exercises.map((exercise, index) => ({
    name:
      exercise.therapyPlanItem?.exerciseDef?.name?.substring(0, 12) ||
      exercise.notes?.substring(0, 12) ||
      `Ex ${index + 1}`,
    fullName:
      exercise.therapyPlanItem?.exerciseDef?.name ||
      exercise.notes ||
      `Exercício ${index + 1}`,
    successRate: exercise.successRatePct || 0,
    repetitions: `${exercise.repetitionsDone}/${exercise.repetitionsPlanned}`,
    completionRate:
      exercise.repetitionsPlanned > 0
        ? (
            (exercise.repetitionsDone / exercise.repetitionsPlanned) *
            100
          ).toFixed(0)
        : 0,
  }));

  // Função para determinar cor da barra
  const getBarColor = (successRate: number) => {
    if (successRate >= 70) return "#4ECDC4";
    if (successRate >= 40) return "#FFB515";
    return "#EE3F00";
  };

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart
        data={chartData}
        margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#E8E8E8" />
        <XAxis
          dataKey="name"
          stroke="#7F8C8D"
          angle={-45}
          textAnchor="end"
          height={80}
          style={{ fontFamily: "Roboto, sans-serif", fontSize: "11px" }}
        />
        <YAxis
          stroke="#7F8C8D"
          domain={[0, 100]}
          label={{
            value: "Taxa de Sucesso (%)",
            angle: -90,
            position: "insideLeft",
            style: { fontFamily: "Roboto, sans-serif", fontSize: "12px" },
          }}
          style={{ fontFamily: "Roboto, sans-serif", fontSize: "12px" }}
        />
        <Tooltip
          contentStyle={{
            fontFamily: "Roboto, sans-serif",
            fontSize: "12px",
            borderRadius: "8px",
            border: "1px solid #E8E8E8",
          }}
          formatter={(value: number, name: string) => {
            if (name === "successRate") {
              return [`${value.toFixed(0)}%`, "Taxa de Sucesso"];
            }
            return [value, name];
          }}
          labelFormatter={(label, payload) => {
            if (payload && payload[0]) {
              const data = payload[0].payload;
              return `${data.fullName}\nRepetições: ${data.repetitions} (${data.completionRate}%)`;
            }
            return label;
          }}
        />
        <Bar dataKey="successRate" radius={[8, 8, 0, 0]}>
          {chartData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={getBarColor(entry.successRate)} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
};

// Componente de Gráfico de Série Temporal por Dedo
interface TelemetryTimeSeriesProps {
  telemetryData: TelemetryReading[];
}

const TelemetryTimeSeries = ({ telemetryData }: TelemetryTimeSeriesProps) => {
  if (!telemetryData || telemetryData.length === 0) {
    return (
      <Typography sx={{ textAlign: "center", color: "#7F8C8D", py: 4 }}>
        Nenhum dado de telemetria disponível
      </Typography>
    );
  }

  // Processar dados de telemetria para o gráfico
  // Agrupar dados por intervalo de tempo para evitar sobrecarga
  const samplingInterval = Math.max(1, Math.floor(telemetryData.length / 100)); // Máximo 100 pontos
  const chartData = telemetryData
    .filter((_, index) => index % samplingInterval === 0)
    .map((reading, index) => {
      const timestamp = new Date(reading.timestamp);
      const timeLabel = timestamp.toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });

      return {
        time: timeLabel,
        timeIndex: index,
        polegar: reading.payload.polegar || 0,
        indicador: reading.payload.indicador || 0,
        medio: reading.payload.medio || 0,
        anular: reading.payload.anular || 0,
        mindinho: reading.payload.mindinho || 0,
      };
    });

  const fingerColors = {
    polegar: "#FF6B6B",
    indicador: "#4ECDC4",
    medio: "#45B7D1",
    anular: "#96CEB4",
    mindinho: "#FFEAA7",
  };

  return (
    <ResponsiveContainer width="100%" height={400}>
      <LineChart
        data={chartData}
        margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#E8E8E8" />
        <XAxis
          dataKey="time"
          stroke="#7F8C8D"
          angle={-45}
          textAnchor="end"
          height={80}
          style={{ fontFamily: "Roboto, sans-serif", fontSize: "10px" }}
          interval="preserveStartEnd"
        />
        <YAxis
          stroke="#7F8C8D"
          domain={[0, 4095]}
          label={{
            value: "Força (0-4095)",
            angle: -90,
            position: "insideLeft",
            style: { fontFamily: "Roboto, sans-serif", fontSize: "12px" },
          }}
          style={{ fontFamily: "Roboto, sans-serif", fontSize: "12px" }}
        />
        <Tooltip
          contentStyle={{
            fontFamily: "Roboto, sans-serif",
            fontSize: "12px",
            borderRadius: "8px",
            border: "1px solid #E8E8E8",
          }}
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
          stroke={fingerColors.polegar}
          strokeWidth={2}
          dot={false}
          name="Polegar"
        />
        <Line
          type="monotone"
          dataKey="indicador"
          stroke={fingerColors.indicador}
          strokeWidth={2}
          dot={false}
          name="Indicador"
        />
        <Line
          type="monotone"
          dataKey="medio"
          stroke={fingerColors.medio}
          strokeWidth={2}
          dot={false}
          name="Médio"
        />
        <Line
          type="monotone"
          dataKey="anular"
          stroke={fingerColors.anular}
          strokeWidth={2}
          dot={false}
          name="Anular"
        />
        <Line
          type="monotone"
          dataKey="mindinho"
          stroke={fingerColors.mindinho}
          strokeWidth={2}
          dot={false}
          name="Mindinho"
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

// Componente Timeline da Sessão
interface TimelineProps {
  startedAt?: string;
  endedAt?: string;
  exercises: SessionSummary["exercises"];
}

const SessionTimeline = ({ startedAt, endedAt, exercises }: TimelineProps) => {
  if (!startedAt || !endedAt) {
    return (
      <Typography sx={{ textAlign: "center", color: "#7F8C8D", py: 2 }}>
        Dados de tempo indisponíveis
      </Typography>
    );
  }

  // const start = new Date(startedAt).getTime();
  // const end = new Date(endedAt).getTime();
  // const totalDuration = end - start;

  return (
    <Box sx={{ position: "relative", pt: 3, pb: 2 }}>
      {/* Timeline line */}
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: 0,
          right: 0,
          height: "4px",
          backgroundColor: "#E8E8E8",
          borderRadius: "2px",
        }}
      />

      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          position: "relative",
        }}
      >
        {/* Start marker */}
        <Box sx={{ textAlign: "center", zIndex: 1 }}>
          <Box
            sx={{
              width: "16px",
              height: "16px",
              borderRadius: "50%",
              backgroundColor: "#4ECDC4",
              margin: "0 auto",
              mb: 1,
            }}
          />
          <Typography
            variant="caption"
            sx={{ color: "#7F8C8D", display: "block" }}
          >
            Início
          </Typography>
          <Typography
            variant="caption"
            sx={{ color: "#2C3E50", fontWeight: 600 }}
          >
            {new Date(startedAt).toLocaleTimeString("pt-BR", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </Typography>
        </Box>

        {/* Exercise markers */}
        {exercises.slice(0, 3).map((exercise, index) => (
          <Box key={exercise.id} sx={{ textAlign: "center", zIndex: 1 }}>
            <Box
              sx={{
                width: "12px",
                height: "12px",
                borderRadius: "50%",
                backgroundColor:
                  exercise.successRatePct && exercise.successRatePct >= 70
                    ? "#4ECDC4"
                    : "#FFB515",
                margin: "0 auto",
                mb: 1,
              }}
            />
            <Typography
              variant="caption"
              sx={{ color: "#7F8C8D", display: "block", fontSize: "10px" }}
            >
              Ex {index + 1}
            </Typography>
          </Box>
        ))}

        {/* End marker */}
        <Box sx={{ textAlign: "center", zIndex: 1 }}>
          <Box
            sx={{
              width: "16px",
              height: "16px",
              borderRadius: "50%",
              backgroundColor: "#1A535C",
              margin: "0 auto",
              mb: 1,
            }}
          />
          <Typography
            variant="caption"
            sx={{ color: "#7F8C8D", display: "block" }}
          >
            Fim
          </Typography>
          <Typography
            variant="caption"
            sx={{ color: "#2C3E50", fontWeight: 600 }}
          >
            {new Date(endedAt).toLocaleTimeString("pt-BR", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default function ResumoSessao() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [summary, setSummary] = useState<SessionSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [observations, setObservations] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadSessionSummary();
  }, [id]);

  const loadSessionSummary = async () => {
    if (!id) return;

    try {
      setLoading(true);
      setError(null);
      const data = await sessionsService.getSessionSummary(id);
      setSummary(data);

      // Carregar observações existentes
      if (data.observations && data.observations.length > 0) {
        setObservations(data.observations.map((obs) => obs.text).join("\n\n"));
      }

      // Log de dados carregados
      console.log("✓ Resumo da sessão carregado:", {
        exercises: data.exercises?.length || 0,
        telemetry: data.telemetry?.length || 0,
        status: data.status,
        duration: data.totalDurationSec,
        successRate: data.successRatePct,
      });

      if (data.telemetry && data.telemetry.length > 0) {
        console.log(
          `✓ Carregados ${data.telemetry.length} pontos de telemetria`
        );
      }

      if (data.exercises && data.exercises.length > 0) {
        console.log(
          `✓ Carregados ${data.exercises.length} exercícios:`,
          data.exercises.map((ex) => ({
            name: ex.therapyPlanItem?.exerciseDef?.name,
            reps: `${ex.repetitionsDone}/${ex.repetitionsPlanned}`,
            success: `${ex.successRatePct}%`,
            avgForce: `${ex.avgForcePct}%`,
          }))
        );
      } else {
        console.warn("⚠️ Nenhum exercício encontrado no resumo da sessão");
      }
    } catch (err) {
      console.error("Erro ao carregar resumo da sessão:", err);
      setError(
        err instanceof Error ? err.message : "Erro ao carregar resumo da sessão"
      );
    } finally {
      setLoading(false);
    }
  };

  const formatDuration = (seconds?: number) => {
    if (!seconds) return "0 min";
    const minutes = Math.floor(seconds / 60);
    return `${minutes} min`;
  };

  const handleSave = async () => {
    if (!id || !observations.trim()) {
      alert("Por favor, adicione uma observação antes de salvar.");
      return;
    }

    try {
      setSaving(true);
      await sessionsService.addObservation(id, { text: observations });
      alert("Resumo salvo com sucesso!");
      navigate("/sessoes");
    } catch (err) {
      console.error("Erro ao salvar observação:", err);
      alert(err instanceof Error ? err.message : "Erro ao salvar observação");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    navigate("/sessoes");
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
        }}
      >
        <CircularProgress sx={{ color: "#1A535C" }} />
      </Box>
    );
  }

  if (error || !summary) {
    return (
      <Box
        sx={{ padding: "32px", backgroundColor: "#F7F7F7", minHeight: "100vh" }}
      >
        <Typography variant="h6" sx={{ color: "#EE3F00", textAlign: "center" }}>
          {error || "Sessão não encontrada"}
        </Typography>
        <Box sx={{ textAlign: "center", mt: 2 }}>
          <Button onClick={() => navigate("/sessoes")} variant="outlined">
            Voltar
          </Button>
        </Box>
      </Box>
    );
  }

  return (
    <Box
      sx={{ padding: "32px", backgroundColor: "#F7F7F7", minHeight: "100vh" }}
    >
      {/* Botão Voltar */}
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate("/sessoes")}
        sx={{
          color: "#7F8C8D",
          fontFamily: "Roboto, sans-serif",
          textTransform: "none",
          marginBottom: "16px",
          padding: "8px 16px",
          "&:hover": {
            backgroundColor: "rgba(127, 140, 141, 0.1)",
          },
        }}
      >
        Voltar
      </Button>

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
          Resumo da Sessão
        </Typography>
        <Typography
          variant="body2"
          sx={{
            fontFamily: "Roboto, sans-serif",
            color: "#7F8C8D",
            fontSize: "14px",
          }}
        >
          {summary.status === "COMPLETED"
            ? "Sessão Finalizada com Sucesso"
            : "Sessão em andamento"}
        </Typography>
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", gap: "24px" }}>
        {/* Cards de Resumo */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
            gap: "24px",
          }}
        >
          {/* Card 1 - Duração Total */}
          <Paper
            elevation={0}
            sx={{
              padding: "24px",
              backgroundColor: "#FFFFFF",
              borderRadius: "12px",
              border: "1px solid #E8E8E8",
              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <Clock size={48} color="#4ECDC4" />
              <Box>
                <Typography
                  variant="body2"
                  sx={{
                    fontFamily: "Roboto, sans-serif",
                    color: "#7F8C8D",
                    fontSize: "14px",
                    marginBottom: "4px",
                  }}
                >
                  Duração Total
                </Typography>
                <Typography
                  variant="h5"
                  sx={{
                    fontFamily: "Montserrat, sans-serif",
                    color: "#2C3E50",
                    fontWeight: 600,
                    fontSize: "24px",
                  }}
                >
                  {formatDuration(summary.totalDurationSec)}
                </Typography>
              </Box>
            </Box>
          </Paper>

          {/* Card 2 - Exercícios */}
          <Paper
            elevation={0}
            sx={{
              padding: "24px",
              backgroundColor: "#FFFFFF",
              borderRadius: "12px",
              border: "1px solid #E8E8E8",
              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <Target size={48} color="#4ECDC4" />
              <Box>
                <Typography
                  variant="body2"
                  sx={{
                    fontFamily: "Roboto, sans-serif",
                    color: "#7F8C8D",
                    fontSize: "14px",
                    marginBottom: "4px",
                  }}
                >
                  Exercícios
                </Typography>
                <Typography
                  variant="h5"
                  sx={{
                    fontFamily: "Montserrat, sans-serif",
                    color: "#2C3E50",
                    fontWeight: 600,
                    fontSize: "24px",
                  }}
                >
                  {summary.exercises?.filter(
                    (ex) => ex.repetitionsDone >= ex.repetitionsPlanned
                  ).length || 0}
                  /{summary.exercises?.length || 0}
                </Typography>
              </Box>
            </Box>
          </Paper>

          {/* Card 3 - Taxa de Sucesso */}
          <Paper
            elevation={0}
            sx={{
              padding: "24px",
              backgroundColor: "#FFFFFF",
              borderRadius: "12px",
              border: "1px solid #E8E8E8",
              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <TrendingUp size={48} color="#4ECDC4" />
              <Box>
                <Typography
                  variant="body2"
                  sx={{
                    fontFamily: "Roboto, sans-serif",
                    color: "#7F8C8D",
                    fontSize: "14px",
                    marginBottom: "4px",
                  }}
                >
                  Taxa de Sucesso
                </Typography>
                <Typography
                  variant="h5"
                  sx={{
                    fontFamily: "Montserrat, sans-serif",
                    color: "#2C3E50",
                    fontWeight: 600,
                    fontSize: "24px",
                  }}
                >
                  {summary.successRatePct || 0}%
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Box>

        {/* Timeline da Sessão */}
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
          <Typography
            variant="h6"
            sx={{
              fontFamily: "Montserrat, sans-serif",
              color: "#2C3E50",
              fontWeight: 600,
              fontSize: "18px",
              marginBottom: "24px",
            }}
          >
            Timeline da Sessão
          </Typography>
          <SessionTimeline
            startedAt={summary.startedAt}
            endedAt={summary.endedAt}
            exercises={summary.exercises || []}
          />
        </Paper>

        {/* Gráfico de Série Temporal por Dedo */}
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
          <Typography
            variant="h6"
            sx={{
              fontFamily: "Montserrat, sans-serif",
              color: "#2C3E50",
              fontWeight: 600,
              fontSize: "18px",
              marginBottom: "8px",
            }}
          >
            Força por Dedo ao Longo do Tempo
          </Typography>
          <Typography
            variant="body2"
            sx={{
              fontFamily: "Roboto, sans-serif",
              color: "#7F8C8D",
              fontSize: "14px",
              marginBottom: "24px",
            }}
          >
            Série temporal das leituras de força de cada dedo durante a sessão
          </Typography>
          <TelemetryTimeSeries telemetryData={summary.telemetry || []} />
        </Paper>

        {/* Gráfico de Performance por Exercício */}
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
          <Typography
            variant="h6"
            sx={{
              fontFamily: "Montserrat, sans-serif",
              color: "#2C3E50",
              fontWeight: 600,
              fontSize: "18px",
              marginBottom: "8px",
            }}
          >
            Performance por Exercício
          </Typography>
          <Typography
            variant="body2"
            sx={{
              fontFamily: "Roboto, sans-serif",
              color: "#7F8C8D",
              fontSize: "14px",
              marginBottom: "24px",
            }}
          >
            Taxa de sucesso e progresso em cada exercício
          </Typography>
          <ExercisePerformanceChart exercises={summary.exercises || []} />
        </Paper>

        {/* Seção Exercícios Realizados */}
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
          <Typography
            variant="h6"
            sx={{
              fontFamily: "Montserrat, sans-serif",
              color: "#2C3E50",
              fontWeight: 600,
              fontSize: "18px",
              marginBottom: "24px",
            }}
          >
            Exercícios Realizados
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {summary.exercises && summary.exercises.length > 0 ? (
              summary.exercises.map((exercise) => (
                <Paper
                  key={exercise.id}
                  elevation={0}
                  sx={{
                    padding: "20px",
                    backgroundColor: "#F7F7F7",
                    borderRadius: "8px",
                    border: "1px solid #E8E8E8",
                  }}
                >
                  <Box
                    sx={{ display: "flex", alignItems: "center", gap: "12px" }}
                  >
                    <Checkbox
                      checked={
                        exercise.repetitionsDone >= exercise.repetitionsPlanned
                      }
                      disabled
                      sx={{
                        color: "#E8E8E8",
                        "&.Mui-checked": {
                          color: "#4ECDC4",
                        },
                        "&.Mui-disabled": {
                          color:
                            exercise.repetitionsDone >=
                            exercise.repetitionsPlanned
                              ? "#4ECDC4"
                              : "#E8E8E8",
                        },
                      }}
                    />
                    <CheckCircle size={32} color="#4ECDC4" />
                    <Box sx={{ flex: 1 }}>
                      <Typography
                        variant="body1"
                        sx={{
                          fontFamily: "Roboto, sans-serif",
                          color: "#2C3E50",
                          fontWeight: 500,
                          fontSize: "16px",
                          marginBottom: "4px",
                        }}
                      >
                        {exercise.therapyPlanItem?.exerciseDef?.name ||
                          exercise.notes ||
                          `Exercício ${exercise.order}`}
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          fontFamily: "Roboto, sans-serif",
                          color: "#7F8C8D",
                          fontSize: "14px",
                        }}
                      >
                        Força: {exercise.targetForcePct}% • Repetições:{" "}
                        {exercise.repetitionsDone}/{exercise.repetitionsPlanned}
                      </Typography>
                    </Box>
                  </Box>
                </Paper>
              ))
            ) : (
              <Typography sx={{ textAlign: "center", color: "#7F8C8D", py: 2 }}>
                Nenhum exercício registrado
              </Typography>
            )}
          </Box>
        </Paper>

        {/* Seção Observações do Terapeuta */}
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
          <Typography
            variant="h6"
            sx={{
              fontFamily: "Montserrat, sans-serif",
              color: "#2C3E50",
              fontWeight: 600,
              fontSize: "18px",
              marginBottom: "8px",
            }}
          >
            Observações do Terapeuta
          </Typography>
          <Typography
            variant="body2"
            sx={{
              fontFamily: "Roboto, sans-serif",
              color: "#7F8C8D",
              fontSize: "14px",
              marginBottom: "16px",
            }}
          >
            Registre suas observações sobre o paciente...
          </Typography>

          <TextField
            fullWidth
            multiline
            rows={6}
            placeholder="Digite suas observações aqui..."
            value={observations}
            onChange={(e) => setObservations(e.target.value)}
            sx={{
              "& .MuiOutlinedInput-root": {
                fontFamily: "Roboto, sans-serif",
                fontSize: "14px",
                "& fieldset": {
                  borderColor: "#E8E8E8",
                },
                "&:hover fieldset": {
                  borderColor: "#1A535C",
                },
                "&.Mui-focused fieldset": {
                  borderColor: "#1A535C",
                },
              },
            }}
          />
        </Paper>

        {/* Botões de Ação */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "16px",
            marginTop: "8px",
          }}
        >
          <Button
            variant="outlined"
            onClick={handleCancel}
            sx={{
              color: "#7F8C8D",
              borderColor: "#E8E8E8",
              fontFamily: "Roboto, sans-serif",
              fontWeight: 500,
              textTransform: "none",
              padding: "10px 32px",
              fontSize: "14px",
              borderRadius: "8px",
              "&:hover": {
                borderColor: "#7F8C8D",
                backgroundColor: "rgba(127, 140, 141, 0.05)",
              },
            }}
          >
            Cancelar
          </Button>

          <Button
            variant="contained"
            onClick={handleSave}
            disabled={saving}
            sx={{
              backgroundColor: "#1A535C",
              color: "#FFFFFF",
              fontFamily: "Roboto, sans-serif",
              fontWeight: 500,
              textTransform: "none",
              padding: "10px 32px",
              fontSize: "14px",
              borderRadius: "8px",
              boxShadow: "0 2px 4px rgba(127, 140, 141, 0.2)",
              "&:hover": {
                backgroundColor: "#083d45ff",
                boxShadow: "0 4px 8px rgba(127, 140, 141, 0.3)",
              },
            }}
          >
            {saving ? "Salvando..." : "Salvar Resumo"}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
