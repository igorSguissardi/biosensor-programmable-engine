import { useState, useEffect } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Chip from "@mui/material/Chip";
import { CircularProgress, Alert } from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { patientsService, Patient } from "../services/patientsService";

// Ícones SVG inline
const ArrowLeftIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path
      d="M15 18L9 12L15 6"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const TrendingUpIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path
      d="M23 6L13.5 15.5L8.5 10.5L1 18"
      stroke="#4ECDC4"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M17 6H23V12"
      stroke="#4ECDC4"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const ActivityIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path
      d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"
      stroke="#1A535C"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12 6V12L16 14"
      stroke="#1A535C"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const CalendarIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path
      d="M19 4H5C3.89543 4 3 4.89543 3 6V20C3 21.1046 3.89543 22 5 22H19C20.1046 22 21 21.1046 21 20V6C21 4.89543 20.1046 4 19 4Z"
      stroke="#FFB515"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M16 2V6M8 2V6M3 10H21"
      stroke="#FFB515"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const PlayIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path
      d="M5 3L19 12L5 21V3Z"
      fill="white"
      stroke="white"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const PlusIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path
      d="M12 5V19M5 12H19"
      stroke="white"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const ClockIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
    <path
      d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"
      stroke="#7F8C8D"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12 6V12L16 14"
      stroke="#7F8C8D"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const progressData = [
  { date: "01/10", força: 45, coordenação: 52 },
  { date: "03/10", força: 52, coordenação: 58 },
  { date: "05/10", força: 61, coordenação: 65 },
  { date: "07/10", força: 68, coordenação: 72 },
  { date: "09/10", força: 75, coordenação: 78 },
  { date: "11/10", força: 82, coordenação: 85 },
  { date: "13/10", força: 87, coordenação: 87 },
];

const sessionHistory = [
  { date: "13/10/2024", exercises: 8, duration: "45 min", performance: 92 },
  { date: "11/10/2024", exercises: 7, duration: "40 min", performance: 88 },
  { date: "09/10/2024", exercises: 8, duration: "42 min", performance: 85 },
  { date: "07/10/2024", exercises: 6, duration: "35 min", performance: 81 },
];

const exercises = [
  "Pinça Polpa-Polpa",
  "Preensão Palmar",
  "Preensão Lateral",
  "Extensão",
];

// Componente de Gráfico de Linhas em SVG
interface LineChartProps {
  data: Array<{ date: string; força: number; coordenação: number }>;
  height?: number;
}

const SimpleLineChart = ({ data, height = 300 }: LineChartProps) => {
  const width = 600;
  const padding = 40;
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;

  // Encontrar min/max para escala
  const allValues = data.flatMap((d) => [d.força, d.coordenação]);
  const minValue = Math.min(...allValues);
  const maxValue = Math.max(...allValues);
  const range = maxValue - minValue || 10;

  // Função para converter valor em coordenada Y
  const getY = (value: number) => {
    const normalized = (value - minValue) / range;
    return padding + chartHeight - normalized * chartHeight;
  };

  // Função para converter índice em coordenada X
  const getX = (index: number) => {
    return padding + (index / (data.length - 1)) * chartWidth;
  };

  // Criar path para força
  const forcaPath = data
    .map((d, i) => `${Math.round(getX(i))},${Math.round(getY(d.força))}`)
    .join(" ");

  // Criar path para coordenação
  const coordenacaoPath = data
    .map((d, i) => `${Math.round(getX(i))},${Math.round(getY(d.coordenação))}`)
    .join(" ");

  return (
    <svg width="100%" height={height} style={{ overflow: "visible" }}>
      {/* Grid de fundo */}
      {Array.from({ length: 5 }).map((_, i) => (
        <line
          key={`grid-${i}`}
          x1={padding}
          y1={padding + (chartHeight / 4) * i}
          x2={width - padding}
          y2={padding + (chartHeight / 4) * i}
          stroke="#E8E8E8"
          strokeDasharray="4,4"
          strokeWidth="1"
        />
      ))}

      {/* Eixos */}
      <line
        x1={padding}
        y1={padding}
        x2={padding}
        y2={height - padding}
        stroke="#7F8C8D"
        strokeWidth="2"
      />
      <line
        x1={padding}
        y1={height - padding}
        x2={width - padding}
        y2={height - padding}
        stroke="#7F8C8D"
        strokeWidth="2"
      />

      {/* Rótulos do eixo Y */}
      {Array.from({ length: 5 }).map((_, i) => {
        const value = minValue + (range / 4) * i;
        const y = padding + chartHeight - (chartHeight / 4) * i;
        return (
          <g key={`label-y-${i}`}>
            <line
              x1={padding - 4}
              y1={y}
              x2={padding}
              y2={y}
              stroke="#7F8C8D"
              strokeWidth="1"
            />
            <text
              x={padding - 12}
              y={y + 4}
              textAnchor="end"
              fontSize="12"
              fill="#7F8C8D"
              fontFamily="Roboto, sans-serif"
            >
              {Math.round(value)}
            </text>
          </g>
        );
      })}

      {/* Rótulos do eixo X */}
      {data.map((d, i) => (
        <g key={`label-x-${i}`}>
          <line
            x1={getX(i)}
            y1={height - padding}
            x2={getX(i)}
            y2={height - padding + 4}
            stroke="#7F8C8D"
            strokeWidth="1"
          />
          <text
            x={getX(i)}
            y={height - padding + 16}
            textAnchor="middle"
            fontSize="12"
            fill="#7F8C8D"
            fontFamily="Roboto, sans-serif"
          >
            {d.date}
          </text>
        </g>
      ))}

      {/* Linhas de dados */}
      <polyline
        points={forcaPath}
        fill="none"
        stroke="#4ECDC4"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polyline
        points={coordenacaoPath}
        fill="none"
        stroke="#A3E7FC"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Pontos de dados para força */}
      {data.map((d, i) => (
        <circle
          key={`point-forca-${i}`}
          cx={getX(i)}
          cy={getY(d.força)}
          r="4"
          fill="#FFFFFF"
          stroke="#4ECDC4"
          strokeWidth="2"
        />
      ))}

      {/* Pontos de dados para coordenação */}
      {data.map((d, i) => (
        <circle
          key={`point-coord-${i}`}
          cx={getX(i)}
          cy={getY(d.coordenação)}
          r="4"
          fill="#FFFFFF"
          stroke="#A3E7FC"
          strokeWidth="2"
        />
      ))}
    </svg>
  );
};

export default function PatientDetail() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Carregar dados do paciente
  useEffect(() => {
    if (id) {
      loadPatient(id);
    }
  }, [id]);

  async function loadPatient(patientId: string) {
    try {
      setLoading(true);
      setError("");
      const data = await patientsService.getPatientById(patientId);
      setPatient(data);
    } catch (err: any) {
      setError(err.message || "Erro ao carregar dados do paciente");
    } finally {
      setLoading(false);
    }
  }

  // Calcular idade se tiver data de nascimento
  const calculateAge = (birthDate?: string) => {
    if (!birthDate) return null;
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !patient) {
    return (
      <Box sx={{ padding: "32px" }}>
        <Alert severity="error" sx={{ marginBottom: "24px" }}>
          {error || "Paciente não encontrado"}
        </Alert>
        <Button onClick={() => navigate("/pacientes")}>
          Voltar para lista de pacientes
        </Button>
      </Box>
    );
  }

  const age = calculateAge(patient.birthDate);

  return (
    <Box sx={{ padding: "32px", backgroundColor: "#F7F7F7", minHeight: "100vh" }}>
      {/* Header com botão voltar */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: "16px",
          marginBottom: "32px",
        }}
      >
        <Button
          onClick={() => navigate("/pacientes")}
          sx={{
            minWidth: "44px",
            width: "44px",
            height: "44px",
            padding: 0,
            borderRadius: "8px",
            backgroundColor: "#FFFFFF",
            border: "1px solid #E8E8E8",
            color: "#2C3E50",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            "&:hover": {
              backgroundColor: "#F8F9FA",
              borderColor: "#1A535C",
            },
          }}
        >
          <ArrowLeftIcon />
        </Button>

        <Box sx={{ flex: 1 }}>
          <Typography
            variant="h4"
            sx={{
              fontFamily: "Montserrat, sans-serif",
              color: "#2C3E50",
              fontWeight: 600,
              marginBottom: "4px",
            }}
          >
            {patient.fullName}
          </Typography>
          <Typography
            variant="body2"
            sx={{
              fontFamily: "Roboto, sans-serif",
              color: "#7F8C8D",
              fontSize: "14px",
            }}
          >
            {age ? `${age} anos` : "Idade não informada"}
            {patient.medicalConditions && ` • ${patient.medicalConditions}`}
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: "12px" }}>
          <Button
            variant="contained"
            onClick={() => navigate(`/pacientes/${id}/sessao`)}
            startIcon={<PlayIcon />}
            sx={{
              backgroundColor: "#1A535C",
              color: "#FFFFFF",
              fontFamily: "Roboto, sans-serif",
              fontWeight: 500,
              textTransform: "none",
              padding: "10px 24px",
              fontSize: "14px",
              borderRadius: "8px",
              boxShadow: "0 2px 4px rgba(26, 83, 92, 0.2)",
              "&:hover": {
                backgroundColor: "#215761",
                boxShadow: "0 4px 8px rgba(26, 83, 92, 0.3)",
              },
            }}
          >
            Iniciar Sessão
          </Button>
          <Button
            variant="contained"
            onClick={() => navigate(`/pacientes/${id}/programacao`)}
            startIcon={<PlusIcon />}
            sx={{
              backgroundColor: "#4ECDC4",
              color: "#FFFFFF",
              fontFamily: "Roboto, sans-serif",
              fontWeight: 500,
              textTransform: "none",
              padding: "10px 24px",
              fontSize: "14px",
              borderRadius: "8px",
              boxShadow: "0 2px 4px rgba(78, 205, 196, 0.2)",
              "&:hover": {
                backgroundColor: "#3EBCB4",
                boxShadow: "0 4px 8px rgba(78, 205, 196, 0.3)",
              },
            }}
          >
            Nova Programação
          </Button>
        </Box>
      </Box>

      {/* Cards de estatísticas */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: "24px",
          marginBottom: "32px",
        }}
      >
        {/* Card 1 - Progresso Total */}
        <Paper
          elevation={0}
          sx={{
            padding: "24px",
            backgroundColor: "#FFFFFF",
            borderRadius: "12px",
            border: "1px solid #E8E8E8",
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
            transition: "all 0.3s ease",
            "&:hover": {
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
              transform: "translateY(-2px)",
            },
          }}
        >
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              marginBottom: "16px",
            }}
          >
            <Typography
              variant="body2"
              sx={{
                fontFamily: "Roboto, sans-serif",
                color: "#7F8C8D",
                fontWeight: 500,
                fontSize: "14px",
              }}
            >
              Progresso Total
            </Typography>
            <TrendingUpIcon />
          </Box>
          <Typography
            variant="h3"
            sx={{
              fontFamily: "Montserrat, sans-serif",
              color: "#4ECDC4",
              fontWeight: 700,
              fontSize: "36px",
              marginBottom: "8px",
            }}
          >
            87%
          </Typography>
          <Typography
            variant="body2"
            sx={{
              fontFamily: "Roboto, sans-serif",
              color: "#7F8C8D",
              fontSize: "12px",
            }}
          >
            +12% esta semana
          </Typography>
        </Paper>

        {/* Card 2 - Sessões Realizadas */}
        <Paper
          elevation={0}
          sx={{
            padding: "24px",
            backgroundColor: "#FFFFFF",
            borderRadius: "12px",
            border: "1px solid #E8E8E8",
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
            transition: "all 0.3s ease",
            "&:hover": {
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
              transform: "translateY(-2px)",
            },
          }}
        >
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              marginBottom: "16px",
            }}
          >
            <Typography
              variant="body2"
              sx={{
                fontFamily: "Roboto, sans-serif",
                color: "#7F8C8D",
                fontWeight: 500,
                fontSize: "14px",
              }}
            >
              Sessões Realizadas
            </Typography>
            <ActivityIcon />
          </Box>
          <Typography
            variant="h3"
            sx={{
              fontFamily: "Montserrat, sans-serif",
              color: "#2C3E50",
              fontWeight: 700,
              fontSize: "36px",
              marginBottom: "8px",
            }}
          >
            24
          </Typography>
          <Typography
            variant="body2"
            sx={{
              fontFamily: "Roboto, sans-serif",
              color: "#7F8C8D",
              fontSize: "12px",
            }}
          >
            18 neste mês
          </Typography>
        </Paper>

        {/* Card 3 - Próxima Sessão */}
        <Paper
          elevation={0}
          sx={{
            padding: "24px",
            backgroundColor: "#FFFFFF",
            borderRadius: "12px",
            border: "1px solid #E8E8E8",
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
            transition: "all 0.3s ease",
            "&:hover": {
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
              transform: "translateY(-2px)",
            },
          }}
        >
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              marginBottom: "16px",
            }}
          >
            <Typography
              variant="body2"
              sx={{
                fontFamily: "Roboto, sans-serif",
                color: "#7F8C8D",
                fontWeight: 500,
                fontSize: "14px",
              }}
            >
              Próxima Sessão
            </Typography>
            <CalendarIcon />
          </Box>
          <Typography
            variant="h3"
            sx={{
              fontFamily: "Montserrat, sans-serif",
              color: "#FFB515",
              fontWeight: 700,
              fontSize: "36px",
              marginBottom: "8px",
            }}
          >
            14/10
          </Typography>
          <Typography
            variant="body2"
            sx={{
              fontFamily: "Roboto, sans-serif",
              color: "#7F8C8D",
              fontSize: "12px",
            }}
          >
            às 10:00
          </Typography>
        </Paper>
      </Box>

      {/* Gráficos e Histórico */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
          gap: "24px",
          marginBottom: "32px",
        }}
      >
        {/* Card - Evolução */}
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
          <Typography
            variant="h6"
            sx={{
              fontFamily: "Montserrat, sans-serif",
              color: "#2C3E50",
              fontWeight: 600,
              fontSize: "18px",
              marginBottom: "4px",
            }}
          >
            Evolução de Força e Coordenação
          </Typography>
          <Typography
            variant="body2"
            sx={{
              fontFamily: "Roboto, sans-serif",
              color: "#7F8C8D",
              fontSize: "14px",
              marginBottom: "20px",
            }}
          >
            Últimas 2 semanas
          </Typography>

          {/* Gráfico de linhas */}
          <SimpleLineChart data={progressData} height={300} />

          {/* Legenda */}
          <Box sx={{ display: "flex", gap: "24px", marginTop: "16px", justifyContent: "center" }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Box
                sx={{
                  width: "12px",
                  height: "2px",
                  backgroundColor: "#4ECDC4",
                }}
              />
              <Typography
                variant="body2"
                sx={{
                  fontFamily: "Roboto, sans-serif",
                  color: "#2C3E50",
                  fontSize: "12px",
                }}
              >
                Força
              </Typography>
            </Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Box
                sx={{
                  width: "12px",
                  height: "2px",
                  backgroundColor: "#A3E7FC",
                }}
              />
              <Typography
                variant="body2"
                sx={{
                  fontFamily: "Roboto, sans-serif",
                  color: "#2C3E50",
                  fontSize: "12px",
                }}
              >
                Coordenação
              </Typography>
            </Box>
          </Box>
        </Paper>

        {/* Card - Histórico de Sessões */}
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
          <Typography
            variant="h6"
            sx={{
              fontFamily: "Montserrat, sans-serif",
              color: "#2C3E50",
              fontWeight: 600,
              fontSize: "18px",
              marginBottom: "4px",
            }}
          >
            Histórico de Sessões
          </Typography>
          <Typography
            variant="body2"
            sx={{
              fontFamily: "Roboto, sans-serif",
              color: "#7F8C8D",
              fontSize: "14px",
              marginBottom: "20px",
            }}
          >
            Últimas 4 sessões
          </Typography>

          <Box sx={{ space: "12px" }}>
            {sessionHistory.map((session, idx) => (
              <Box
                key={idx}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "12px",
                  border: "1px solid #E8E8E8",
                  borderRadius: "8px",
                  backgroundColor: "#FFFFFF",
                  transition: "all 0.3s ease",
                  marginBottom: "8px",
                  "&:hover": {
                    backgroundColor: "#F8F9FA",
                    borderColor: "#4ECDC4",
                  },
                }}
              >
                <Box>
                  <Box sx={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                    <ClockIcon />
                    <Typography
                      variant="body2"
                      sx={{
                        fontFamily: "Roboto, sans-serif",
                        color: "#2C3E50",
                        fontSize: "14px",
                        fontWeight: 500,
                      }}
                    >
                      {session.date}
                    </Typography>
                  </Box>
                  <Typography
                    variant="body2"
                    sx={{
                      fontFamily: "Roboto, sans-serif",
                      color: "#7F8C8D",
                      fontSize: "12px",
                    }}
                  >
                    {session.exercises} exercícios • {session.duration}
                  </Typography>
                </Box>
                <Chip
                  label={`${session.performance}%`}
                  sx={{
                    backgroundColor: "#4ECDC4",
                    color: "#FFFFFF",
                    fontFamily: "Roboto, sans-serif",
                    fontWeight: 600,
                    fontSize: "12px",
                    height: "28px",
                  }}
                />
              </Box>
            ))}
          </Box>
        </Paper>
      </Box>

      {/* Informações do Paciente */}
      <Paper
        elevation={0}
        sx={{
          padding: "24px",
          backgroundColor: "#FFFFFF",
          borderRadius: "12px",
          border: "1px solid #E8E8E8",
          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
          marginBottom: "24px",
        }}
      >
        <Typography
          variant="h6"
          sx={{
            fontFamily: "Montserrat, sans-serif",
            color: "#2C3E50",
            fontWeight: 600,
            fontSize: "18px",
            marginBottom: "20px",
          }}
        >
          Informações do Paciente
        </Typography>

        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: "16px" }}>
          {patient.email && (
            <Box>
              <Typography variant="body2" sx={{ fontFamily: "Roboto", color: "#7F8C8D", fontSize: "12px", marginBottom: "4px" }}>
                Email
              </Typography>
              <Typography variant="body1" sx={{ fontFamily: "Roboto", color: "#2C3E50", fontSize: "14px" }}>
                {patient.email}
              </Typography>
            </Box>
          )}

          {patient.phone && (
            <Box>
              <Typography variant="body2" sx={{ fontFamily: "Roboto", color: "#7F8C8D", fontSize: "12px", marginBottom: "4px" }}>
                Telefone
              </Typography>
              <Typography variant="body1" sx={{ fontFamily: "Roboto", color: "#2C3E50", fontSize: "14px" }}>
                {patient.phone}
              </Typography>
            </Box>
          )}

          {patient.cpf && (
            <Box>
              <Typography variant="body2" sx={{ fontFamily: "Roboto", color: "#7F8C8D", fontSize: "12px", marginBottom: "4px" }}>
                CPF
              </Typography>
              <Typography variant="body1" sx={{ fontFamily: "Roboto", color: "#2C3E50", fontSize: "14px" }}>
                {patient.cpf}
              </Typography>
            </Box>
          )}

          {patient.address && (
            <Box>
              <Typography variant="body2" sx={{ fontFamily: "Roboto", color: "#7F8C8D", fontSize: "12px", marginBottom: "4px" }}>
                Endereço
              </Typography>
              <Typography variant="body1" sx={{ fontFamily: "Roboto", color: "#2C3E50", fontSize: "14px" }}>
                {patient.address}
              </Typography>
            </Box>
          )}

          {patient.occupation && (
            <Box>
              <Typography variant="body2" sx={{ fontFamily: "Roboto", color: "#7F8C8D", fontSize: "12px", marginBottom: "4px" }}>
                Profissão
              </Typography>
              <Typography variant="body1" sx={{ fontFamily: "Roboto", color: "#2C3E50", fontSize: "14px" }}>
                {patient.occupation}
              </Typography>
            </Box>
          )}

          {patient.workActivities && (
            <Box sx={{ gridColumn: { xs: "1", md: "1 / -1" } }}>
              <Typography variant="body2" sx={{ fontFamily: "Roboto", color: "#7F8C8D", fontSize: "12px", marginBottom: "4px" }}>
                Atividades de Trabalho
              </Typography>
              <Typography variant="body1" sx={{ fontFamily: "Roboto", color: "#2C3E50", fontSize: "14px" }}>
                {patient.workActivities}
              </Typography>
            </Box>
          )}

          {patient.dailyActivities && (
            <Box sx={{ gridColumn: { xs: "1", md: "1 / -1" } }}>
              <Typography variant="body2" sx={{ fontFamily: "Roboto", color: "#7F8C8D", fontSize: "12px", marginBottom: "4px" }}>
                Atividades Diárias
              </Typography>
              <Typography variant="body1" sx={{ fontFamily: "Roboto", color: "#2C3E50", fontSize: "14px" }}>
                {patient.dailyActivities}
              </Typography>
            </Box>
          )}

          {patient.notes && (
            <Box sx={{ gridColumn: { xs: "1", md: "1 / -1" } }}>
              <Typography variant="body2" sx={{ fontFamily: "Roboto", color: "#7F8C8D", fontSize: "12px", marginBottom: "4px" }}>
                Observações
              </Typography>
              <Typography variant="body1" sx={{ fontFamily: "Roboto", color: "#2C3E50", fontSize: "14px" }}>
                {patient.notes}
              </Typography>
            </Box>
          )}
        </Box>
      </Paper>

      {/* Plano Terapêutico */}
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
        <Typography
          variant="h6"
          sx={{
            fontFamily: "Montserrat, sans-serif",
            color: "#2C3E50",
            fontWeight: 600,
            fontSize: "18px",
            marginBottom: "4px",
          }}
        >
          Plano Terapêutico Atual
        </Typography>
        <Typography
          variant="body2"
          sx={{
            fontFamily: "Roboto, sans-serif",
            color: "#7F8C8D",
            fontSize: "14px",
            marginBottom: "20px",
          }}
        >
          Sequência de exercícios programada
        </Typography>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "16px",
            marginBottom: "20px",
          }}
        >
          {exercises.map((exercise, idx) => (
            <Box
              key={idx}
              sx={{
                padding: "16px",
                border: "1px solid #4ECDC4",
                borderRadius: "8px",
                backgroundColor: "#FFFFFF",
                transition: "all 0.3s ease",
                "&:hover": {
                  borderColor: "#1A535C",
                  boxShadow: "0 2px 8px rgba(26, 83, 92, 0.15)",
                },
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  marginBottom: "12px",
                }}
              >
                <Box
                  sx={{
                    width: "32px",
                    height: "32px",
                    borderRadius: "50%",
                    backgroundColor: "#E8F5F4",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: "Montserrat, sans-serif",
                    color: "#4ECDC4",
                    fontWeight: 600,
                    fontSize: "14px",
                  }}
                >
                  {idx + 1}
                </Box>
                <Typography
                  variant="body2"
                  sx={{
                    fontFamily: "Roboto, sans-serif",
                    color: "#2C3E50",
                    fontSize: "14px",
                    fontWeight: 500,
                  }}
                >
                  {exercise}
                </Typography>
              </Box>
              <Typography
                variant="body2"
                sx={{
                  fontFamily: "Roboto, sans-serif",
                  color: "#7F8C8D",
                  fontSize: "12px",
                }}
              >
                3 séries • 10 repetições
              </Typography>
            </Box>
          ))}
        </Box>

        <Button
          fullWidth
          variant="outlined"
          onClick={() => navigate(`/pacientes/${id}/programacao`)}
          sx={{
            padding: "12px 24px",
            fontFamily: "Roboto, sans-serif",
            fontWeight: 500,
            textTransform: "none",
            fontSize: "14px",
            color: "#1A535C",
            border: "1px solid #E8E8E8",
            borderRadius: "8px",
            transition: "all 0.3s ease",
            "&:hover": {
              borderColor: "#1A535C",
              backgroundColor: "#F8F9FA",
            },
          }}
        >
          Editar Plano Terapêutico
        </Button>
      </Paper>
    </Box>
  );
}
