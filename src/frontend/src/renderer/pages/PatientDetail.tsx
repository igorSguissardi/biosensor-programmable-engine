import { useState, useEffect } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Chip from "@mui/material/Chip";
import {
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { patientsService, Patient, PatientSessionsSummary } from "../services/patientsService";
import { sessionsService, Session } from "../services/sessionsService";
import { plansService, Plan } from "../services/plansService";
import { appointmentsService, Appointment } from "../services/appointmentsService";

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

const EditIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path
      d="M11 4H4C2.89543 4 2 4.89543 2 6V20C2 21.1046 2.89543 22 4 22H18C19.1046 22 20 21.1046 20 20V13"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M18.5 2.5C19.3284 1.67157 20.6716 1.67157 21.5 2.5C22.3284 3.32843 22.3284 4.67157 21.5 5.5L12 15H9V12L18.5 2.5Z"
      stroke="currentColor"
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

  const allValues = data.flatMap((d) => [d.força, d.coordenação]);
  const minValue = Math.min(...allValues);
  const maxValue = Math.max(...allValues);
  const range = maxValue - minValue || 10;

  const getY = (value: number) => {
    const normalized = (value - minValue) / range;
    return padding + chartHeight - normalized * chartHeight;
  };

  const getX = (index: number) => {
    return padding + (index / (data.length - 1)) * chartWidth;
  };

  const forcaPath = data
    .map((d, i) => `${Math.round(getX(i))},${Math.round(getY(d.força))}`)
    .join(" ");

  const coordenacaoPath = data
    .map((d, i) => `${Math.round(getX(i))},${Math.round(getY(d.coordenação))}`)
    .join(" ");

  return (
    <svg width="100%" height={height} style={{ overflow: "visible" }}>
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
  const [sessions, setSessions] = useState<Session[]>([]);
  const [currentPlan, setCurrentPlan] = useState<Plan | null>(null);
  const [nextAppointment, setNextAppointment] = useState<Appointment | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openEditModal, setOpenEditModal] = useState(false);
  const [editFormData, setEditFormData] = useState<Patient | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  // Carregar dados do paciente, sessões e plano
  useEffect(() => {
    if (id) {
      loadPatientData(id);
    }
  }, [id]);

  // Abrir modal de edição
  const handleOpenEditModal = () => {
    if (patient) {
      setEditFormData({ ...patient });
      setOpenEditModal(true);
    }
  };

  // Fechar modal de edição
  const handleCloseEditModal = () => {
    setOpenEditModal(false);
    setEditFormData(null);
  };

  // Atualizar campo do formulário
  const handleEditFormChange = (field: keyof Patient, value: string) => {
    if (editFormData) {
      setEditFormData({
        ...editFormData,
        [field]: value,
      });
    }
  };

  // Salvar alterações
  const handleSaveEdit = async () => {
    if (!editFormData || !id) return;

    try {
      setSavingEdit(true);
      await patientsService.updatePatient(id, editFormData);
      setPatient(editFormData);
      handleCloseEditModal();
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Erro ao atualizar paciente";
      alert(errorMessage);
    } finally {
      setSavingEdit(false);
    }
  };

  async function loadPatientData(patientId: string) {
    try {
      setLoading(true);
      setError("");

      // Carregar paciente
      const patientData = await patientsService.getPatientById(patientId);
      setPatient(patientData);

      // Carregar últimas sessões
      try {
        const sessionsData = await sessionsService.listSessions(1, 10);
        const patientSessions = sessionsData.items.filter(
          (s) => s.patientId === patientId
        );
        setSessions(patientSessions.slice(0, 4)); // Últimas 4 sessões
      } catch (err) {
        console.error("Erro ao carregar sessões:", err);
      }//

      // Carregar plano ativo do paciente
      try {
        const plansData = await plansService.listPlans(1, 10, patientId, true);
        if (plansData.items.length > 0) {
          setCurrentPlan(plansData.items[0]); // Primeiro plano ativo
        }
      } catch (err) {
        console.error("Erro ao carregar plano:", err);
      }

      // Carregar próximo agendamento
      try {
        const nextAppointmentData =
          await appointmentsService.getNextAppointmentByPatient(patientId);
        setNextAppointment(nextAppointmentData);
      } catch (err) {
        console.error("Erro ao carregar próximo agendamento:", err);
        setNextAppointment(null); // Garantir que não haja dados antigos
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Erro ao carregar dados do paciente";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }

  // Handler para iniciar sessão
  const handleStartSession = async () => {
    if (!id) return;

    try {
      // 1. Verificar se o paciente tem um plano ativo
      if (!currentPlan) {
        alert("O paciente não possui um plano terapêutico ativo. Crie um plano antes de iniciar a sessão.");
        return;
      }

      // 2. Verificar se existe um agendamento para hoje
      const today = new Date();
      const todayStr = today.toISOString().split("T")[0];

      try {
        const appointments = await appointmentsService.listWeeklyAppointments(todayStr, id);

        // Verificar se há um agendamento para hoje
        const todayAppointment = appointments.find(apt => {
          const aptDate = new Date(apt.date).toISOString().split("T")[0];
          return aptDate === todayStr && apt.patientId === id;
        });

        if (!todayAppointment) {
          alert("Não há agendamento para este paciente hoje. Agende uma consulta na agenda antes de iniciar a sessão.");
          return;
        }
      } catch (err) {
        console.error("Erro ao verificar agendamentos:", err);
        alert("Erro ao verificar agendamentos. Verifique se há uma consulta agendada para hoje.");
        return;
      }

      // Se passou nas validações, navegar para a página de sessão
      navigate(`/pacientes/${id}/sessao`);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Erro ao iniciar sessão";
      alert(errorMessage);
    }
  };

  // Calcular idade se tiver data de nascimento
  const calculateAge = (birthDate?: string) => {
    if (!birthDate) return null;
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birth.getDate())
    ) {
      age--;
    }
    return age;
  };

  // Formatar data para exibição
  const formatDate = (dateString?: string) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
    });
  };

  const formatTime = (dateString?: string) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Formatar duração em segundos para minutos
  const formatDuration = (seconds?: number) => {
    if (!seconds) return "-";
    const minutes = Math.floor(seconds / 60);
    return `${minutes} min`;
  };

  // Calcular estatísticas das sessões
  const totalSessions = sessions.length;
  const completedSessions = sessions.filter(
    (s) => s.status === "COMPLETED"
  ).length;
  const averageSuccessRate =
    sessions.length > 0
      ? Math.round(
          sessions.reduce((acc, s) => acc + (s.successRatePct || 0), 0) /
            sessions.length
        )
      : 0;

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
    <>
      <Box
        sx={{ padding: "32px", backgroundColor: "#F7F7F7", minHeight: "100vh" }}
      >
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
              onClick={handleStartSession}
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
              {averageSuccessRate}%
            </Typography>
            <Typography
              variant="body2"
              sx={{
                fontFamily: "Roboto, sans-serif",
                color: "#7F8C8D",
                fontSize: "12px",
              }}
            >
              Taxa média de sucesso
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
              {totalSessions}
            </Typography>
            <Typography
              variant="body2"
              sx={{
                fontFamily: "Roboto, sans-serif",
                color: "#7F8C8D",
                fontSize: "12px",
              }}
            >
              {completedSessions} concluídas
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
            {nextAppointment ? (
              <>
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
                  {formatDate(nextAppointment.date)}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    fontFamily: "Roboto, sans-serif",
                    color: "#7F8C8D",
                    fontSize: "12px",
                  }}
                >
                  às {formatTime(nextAppointment.date)}
                </Typography>
              </>
            ) : (
              <Typography
                variant="body1"
                sx={{
                  fontFamily: "Roboto, sans-serif",
                  color: "#7F8C8D",
                  fontSize: "14px",
                  textAlign: "center",
                  paddingTop: "16px",
                }}
              >
                Nenhuma sessão agendada
              </Typography>
            )}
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
            <Box
              sx={{
                display: "flex",
                gap: "24px",
                marginTop: "16px",
                justifyContent: "center",
              }}
            >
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
              {sessions.length > 0 ? (
                sessions.map((session) => (
                  <Box
                    key={session.id}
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
                      cursor: "pointer",
                      "&:hover": {
                        backgroundColor: "#F8F9FA",
                        borderColor: "#4ECDC4",
                      },
                    }}
                    onClick={() => navigate(`/sessoes/${session.id}`)}
                  >
                    <Box>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                          marginBottom: "4px",
                        }}
                      >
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
                          {formatDate(session.startedAt)}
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
                        {session.exercises?.length || 0} exercícios •{" "}
                        {formatDuration(session.totalDurationSec)}
                      </Typography>
                    </Box>
                    <Chip
                      label={`${session.successRatePct || 0}%`}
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
                ))
              ) : (
                <Typography
                  sx={{ textAlign: "center", color: "#7F8C8D", py: 3 }}
                >
                  Nenhuma sessão realizada ainda
                </Typography>
              )}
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
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "20px",
            }}
          >
            <Typography
              variant="h6"
              sx={{
                fontFamily: "Montserrat, sans-serif",
                color: "#2C3E50",
                fontWeight: 600,
                fontSize: "18px",
              }}
            >
              Informações do Paciente
            </Typography>
            <Button
              variant="outlined"
              startIcon={<EditIcon />}
              onClick={handleOpenEditModal}
              sx={{
                color: "#4ECDC4",
                borderColor: "#4ECDC4",
                fontFamily: "Roboto, sans-serif",
                fontWeight: 500,
                textTransform: "none",
                fontSize: "14px",
                padding: "8px 16px",
                borderRadius: "8px",
                transition: "all 0.3s ease",
                "&:hover": {
                  backgroundColor: "#F0FFFE",
                  borderColor: "#3EBCB4",
                  color: "#3EBCB4",
                },
              }}
            >
              Editar
            </Button>
          </Box>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
              gap: "16px",
            }}
          >
            {patient.email && (
              <Box>
                <Typography
                  variant="body2"
                  sx={{
                    fontFamily: "Roboto",
                    color: "#7F8C8D",
                    fontSize: "12px",
                    marginBottom: "4px",
                  }}
                >
                  Email
                </Typography>
                <Typography
                  variant="body1"
                  sx={{
                    fontFamily: "Roboto",
                    color: "#2C3E50",
                    fontSize: "14px",
                  }}
                >
                  {patient.email}
                </Typography>
              </Box>
            )}

            {patient.phone && (
              <Box>
                <Typography
                  variant="body2"
                  sx={{
                    fontFamily: "Roboto",
                    color: "#7F8C8D",
                    fontSize: "12px",
                    marginBottom: "4px",
                  }}
                >
                  Telefone
                </Typography>
                <Typography
                  variant="body1"
                  sx={{
                    fontFamily: "Roboto",
                    color: "#2C3E50",
                    fontSize: "14px",
                  }}
                >
                  {patient.phone}
                </Typography>
              </Box>
            )}

            {patient.cpf && (
              <Box>
                <Typography
                  variant="body2"
                  sx={{
                    fontFamily: "Roboto",
                    color: "#7F8C8D",
                    fontSize: "12px",
                    marginBottom: "4px",
                  }}
                >
                  CPF
                </Typography>
                <Typography
                  variant="body1"
                  sx={{
                    fontFamily: "Roboto",
                    color: "#2C3E50",
                    fontSize: "14px",
                  }}
                >
                  {patient.cpf}
                </Typography>
              </Box>
            )}

            {patient.address && (
              <Box>
                <Typography
                  variant="body2"
                  sx={{
                    fontFamily: "Roboto",
                    color: "#7F8C8D",
                    fontSize: "12px",
                    marginBottom: "4px",
                  }}
                >
                  Endereço
                </Typography>
                <Typography
                  variant="body1"
                  sx={{
                    fontFamily: "Roboto",
                    color: "#2C3E50",
                    fontSize: "14px",
                  }}
                >
                  {patient.address}
                </Typography>
              </Box>
            )}

            {patient.occupation && (
              <Box>
                <Typography
                  variant="body2"
                  sx={{
                    fontFamily: "Roboto",
                    color: "#7F8C8D",
                    fontSize: "12px",
                    marginBottom: "4px",
                  }}
                >
                  Profissão
                </Typography>
                <Typography
                  variant="body1"
                  sx={{
                    fontFamily: "Roboto",
                    color: "#2C3E50",
                    fontSize: "14px",
                  }}
                >
                  {patient.occupation}
                </Typography>
              </Box>
            )}

            {patient.workActivities && (
              <Box sx={{ gridColumn: { xs: "1", md: "1 / -1" } }}>
                <Typography
                  variant="body2"
                  sx={{
                    fontFamily: "Roboto",
                    color: "#7F8C8D",
                    fontSize: "12px",
                    marginBottom: "4px",
                  }}
                >
                  Atividades de Trabalho
                </Typography>
                <Typography
                  variant="body1"
                  sx={{
                    fontFamily: "Roboto",
                    color: "#2C3E50",
                    fontSize: "14px",
                  }}
                >
                  {patient.workActivities}
                </Typography>
              </Box>
            )}

            {patient.dailyActivities && (
              <Box sx={{ gridColumn: { xs: "1", md: "1 / -1" } }}>
                <Typography
                  variant="body2"
                  sx={{
                    fontFamily: "Roboto",
                    color: "#7F8C8D",
                    fontSize: "12px",
                    marginBottom: "4px",
                  }}
                >
                  Atividades Diárias
                </Typography>
                <Typography
                  variant="body1"
                  sx={{
                    fontFamily: "Roboto",
                    color: "#2C3E50",
                    fontSize: "14px",
                  }}
                >
                  {patient.dailyActivities}
                </Typography>
              </Box>
            )}

            {patient.notes && (
              <Box sx={{ gridColumn: { xs: "1", md: "1 / -1" } }}>
                <Typography
                  variant="body2"
                  sx={{
                    fontFamily: "Roboto",
                    color: "#7F8C8D",
                    fontSize: "12px",
                    marginBottom: "4px",
                  }}
                >
                  Observações
                </Typography>
                <Typography
                  variant="body1"
                  sx={{
                    fontFamily: "Roboto",
                    color: "#2C3E50",
                    fontSize: "14px",
                  }}
                >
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
            {currentPlan ? "Plano ativo" : "Nenhum plano ativo"}
          </Typography>

          {currentPlan ? (
            <Box
              sx={{
                padding: "20px",
                border: "2px solid #4ECDC4",
                borderRadius: "12px",
                backgroundColor: "#F8FFFE",
                marginBottom: "20px",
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
                    width: "40px",
                    height: "40px",
                    borderRadius: "50%",
                    backgroundColor: "#4ECDC4",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "20px",
                  }}
                >
                  📋
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography
                    variant="body1"
                    sx={{
                      fontFamily: "Roboto, sans-serif",
                      color: "#1A535C",
                      fontSize: "16px",
                      fontWeight: 600,
                      marginBottom: "4px",
                    }}
                  >
                    {currentPlan.title}
                  </Typography>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Typography
                      variant="body2"
                      sx={{
                        fontFamily: "Roboto, sans-serif",
                        color: "#7F8C8D",
                        fontSize: "12px",
                      }}
                    >
                      Criado em: {formatDate(currentPlan.createdAt)}
                    </Typography>
                    {currentPlan.isActive && (
                      <Chip
                        label="Ativo"
                        size="small"
                        sx={{
                          backgroundColor: "#4ECDC4",
                          color: "#FFF",
                          height: "20px",
                          fontSize: "11px",
                        }}
                      />
                    )}
                  </Box>
                </Box>
              </Box>

              {/* Lista de Exercícios do Plano */}
              {currentPlan.items && currentPlan.items.length > 0 && (
                <Box sx={{ marginTop: "16px" }}>
                  <Typography
                    variant="body2"
                    sx={{
                      fontFamily: "Roboto, sans-serif",
                      color: "#1A535C",
                      fontSize: "14px",
                      fontWeight: 600,
                      marginBottom: "12px",
                    }}
                  >
                    Exercícios do Plano ({currentPlan.items.length})
                  </Typography>
                  <Box sx={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    {currentPlan.items.map((item, index) => (
                      <Box
                        key={item.id}
                        sx={{
                          padding: "12px",
                          backgroundColor: "#FFF",
                          borderRadius: "8px",
                          border: "1px solid #E0E0E0",
                          display: "flex",
                          alignItems: "center",
                          gap: "12px",
                        }}
                      >
                        <Box
                          sx={{
                            width: "32px",
                            height: "32px",
                            borderRadius: "50%",
                            backgroundColor: "#4ECDC4",
                            color: "#FFF",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "14px",
                            fontWeight: 600,
                          }}
                        >
                          {index + 1}
                        </Box>
                        <Box sx={{ flex: 1 }}>
                          <Typography
                            variant="body2"
                            sx={{
                              fontFamily: "Roboto, sans-serif",
                              color: "#1A535C",
                              fontSize: "14px",
                              fontWeight: 600,
                              marginBottom: "4px",
                            }}
                          >
                            {item.exerciseDef?.name || "Exercício"}
                          </Typography>
                          <Typography
                            variant="body2"
                            sx={{
                              fontFamily: "Roboto, sans-serif",
                              color: "#7F8C8D",
                              fontSize: "12px",
                            }}
                          >
                            {item.repetitions}x • {item.durationSec}s • {item.targetForcePct}% força
                            {item.notes && ` • ${item.notes}`}
                          </Typography>
                        </Box>
                      </Box>
                    ))}
                  </Box>
                </Box>
              )}
            </Box>
          ) : (
            <Box
              sx={{
                textAlign: "center",
                padding: "40px 20px",
                backgroundColor: "#F8F9FA",
                borderRadius: "8px",
                marginBottom: "20px",
              }}
            >
              <Typography
                sx={{
                  fontFamily: "Roboto, sans-serif",
                  color: "#7F8C8D",
                  fontSize: "14px",
                  marginBottom: "8px",
                }}
              >
                Nenhum plano de tratamento definido
              </Typography>
              <Typography
                sx={{
                  fontFamily: "Roboto, sans-serif",
                  color: "#B0B0B0",
                  fontSize: "12px",
                }}
              >
                Clique em "Editar Plano Terapêutico" para criar um novo plano
              </Typography>
            </Box>
          )}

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

        {/* Modal de Edição de Paciente */}
        <Dialog
          open={openEditModal}
          onClose={handleCloseEditModal}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: {
              maxHeight: "90vh",
              display: "flex",
              flexDirection: "column",
            },
          }}
        >
          <DialogTitle
            sx={{
              fontFamily: "Montserrat, sans-serif",
              fontWeight: 600,
              color: "#2C3E50",
            }}
          >
            Editar Informações do Paciente
          </DialogTitle>
          <DialogContent sx={{ py: 3, overflow: "auto", flex: 1 }}>
            {editFormData && (
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "16px",
                  overflowY: "auto",
                  paddingBlock: "16px",
                }}
              >
                <TextField
                  label="Nome Completo"
                  value={editFormData.fullName}
                  onChange={(e) =>
                    handleEditFormChange("fullName", e.target.value)
                  }
                  fullWidth
                  variant="outlined"
                  size="small"
                />
                <TextField
                  label="Data de Nascimento"
                  type="date"
                  value={
                    editFormData.birthDate
                      ? editFormData.birthDate.split("T")[0]
                      : ""
                  }
                  onChange={(e) =>
                    handleEditFormChange("birthDate", e.target.value)
                  }
                  fullWidth
                  variant="outlined"
                  size="small"
                  InputLabelProps={{ shrink: true }}
                />
                <TextField
                  label="CPF"
                  value={editFormData.cpf || ""}
                  onChange={(e) => handleEditFormChange("cpf", e.target.value)}
                  fullWidth
                  variant="outlined"
                  size="small"
                />
                <TextField
                  label="Email"
                  type="email"
                  value={editFormData.email || ""}
                  onChange={(e) =>
                    handleEditFormChange("email", e.target.value)
                  }
                  fullWidth
                  variant="outlined"
                  size="small"
                />
                <TextField
                  label="Telefone"
                  value={editFormData.phone || ""}
                  onChange={(e) =>
                    handleEditFormChange("phone", e.target.value)
                  }
                  fullWidth
                  variant="outlined"
                  size="small"
                />
                <TextField
                  label="Endereço"
                  value={editFormData.address || ""}
                  onChange={(e) =>
                    handleEditFormChange("address", e.target.value)
                  }
                  fullWidth
                  variant="outlined"
                  size="small"
                />
                <TextField
                  label="Profissão"
                  value={editFormData.occupation || ""}
                  onChange={(e) =>
                    handleEditFormChange("occupation", e.target.value)
                  }
                  fullWidth
                  variant="outlined"
                  size="small"
                />
                <TextField
                  label="Condições Médicas"
                  value={editFormData.medicalConditions || ""}
                  onChange={(e) =>
                    handleEditFormChange("medicalConditions", e.target.value)
                  }
                  fullWidth
                  variant="outlined"
                  size="small"
                  multiline
                  rows={2}
                />
                <TextField
                  label="Atividades de Trabalho"
                  value={editFormData.workActivities || ""}
                  onChange={(e) =>
                    handleEditFormChange("workActivities", e.target.value)
                  }
                  fullWidth
                  variant="outlined"
                  size="small"
                  multiline
                  rows={2}
                />
                <TextField
                  label="Atividades Diárias"
                  value={editFormData.dailyActivities || ""}
                  onChange={(e) =>
                    handleEditFormChange("dailyActivities", e.target.value)
                  }
                  fullWidth
                  variant="outlined"
                  size="small"
                  multiline
                  rows={2}
                />
                <TextField
                  label="Observações"
                  value={editFormData.notes || ""}
                  onChange={(e) =>
                    handleEditFormChange("notes", e.target.value)
                  }
                  fullWidth
                  variant="outlined"
                  size="small"
                  multiline
                  rows={2}
                />
              </Box>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 2, gap: 1 }}>
            <Button
              onClick={handleCloseEditModal}
              sx={{
                color: "#7F8C8D",
                fontFamily: "Roboto, sans-serif",
                textTransform: "none",
                "&:hover": {
                  backgroundColor: "#F8F9FA",
                },
              }}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSaveEdit}
              disabled={savingEdit}
              variant="contained"
              sx={{
                backgroundColor: "#4ECDC4",
                color: "#FFFFFF",
                fontFamily: "Roboto, sans-serif",
                fontWeight: 600,
                textTransform: "none",
                "&:hover": {
                  backgroundColor: "#3EBCB4",
                },
                "&:disabled": {
                  backgroundColor: "#B0B0B0",
                  color: "#FFFFFF",
                },
              }}
            >
              {savingEdit ? "Salvando..." : "Salvar"}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </>
  );
}
