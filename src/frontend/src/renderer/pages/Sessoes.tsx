import { useState, useEffect } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Paper from "@mui/material/Paper";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import { useNavigate } from "react-router-dom";
import { User, Filter } from "lucide-react";
import { sessionsService, Session as SessionType } from "../services/sessionsService";

// Ícone de calendário
const CalendarIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
    <rect x="3" y="4" width="18" height="18" rx="2" stroke="#7F8C8D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M16 2V6M8 2V6M3 10H21" stroke="#7F8C8D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

// Ícone de relógio
const ClockIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="10" stroke="#7F8C8D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M12 6V12L16 14" stroke="#7F8C8D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export default function Sessoes() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({
    patientName: "",
    startDate: "",
    endDate: "",
  });

  const [sessions, setSessions] = useState<SessionType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Carregar sessões do backend
  useEffect(() => {
    loadSessions();
  }, [page]);

  const loadSessions = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await sessionsService.listSessions(page, 10);
      setSessions(response.items);
      setTotalPages(response.totalPages);
    } catch (err) {
      console.error("Erro ao carregar sessões:", err);
      setError(err instanceof Error ? err.message : "Erro ao carregar sessões");
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (field: string) => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFilters({
      ...filters,
      [field]: event.target.value,
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "COMPLETED":
      case "Concluído":
        return "#4ECDC4";
      case "RUNNING":
      case "Em Andamento":
        return "#FFB515";
      case "CANCELLED":
      case "Cancelado":
        return "#EE3F00";
      default:
        return "#7F8C8D";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "Concluído";
      case "RUNNING":
        return "Em Andamento";
      case "CANCELLED":
        return "Cancelado";
      case "CREATED":
        return "Criado";
      default:
        return status;
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("pt-BR");
  };

  const formatTime = (dateString?: string) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  };

  const formatDuration = (seconds?: number) => {
    if (!seconds) return "-";
    const minutes = Math.floor(seconds / 60);
    return `${minutes} min`;
  };

  const filteredSessions = sessions.filter((session) => {
    const matchesName = session.patient?.fullName
      .toLowerCase()
      .includes(filters.patientName.toLowerCase());
    return matchesName;
  });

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
          Histórico de Sessões
        </Typography>
        <Typography
          variant="body2"
          sx={{
            fontFamily: "Roboto, sans-serif",
            color: "#7F8C8D",
            fontSize: "14px",
          }}
        >
          Visualize e filtre todas as sessões realizadas
        </Typography>
      </Box>

      {/* Seção de Filtros */}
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
        <Box sx={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "20px" }}>
          <Filter size={24} color="#7F8C8D" />
          <Typography
            variant="h6"
            sx={{
              fontFamily: "Montserrat, sans-serif",
              color: "#2C3E50",
              fontWeight: 600,
              fontSize: "18px",
            }}
          >
            Filtros
          </Typography>
        </Box>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr 1fr" },
            gap: "20px",
          }}
        >
          {/* Filtro por Paciente */}
          <Box>
            <Typography
              variant="body2"
              sx={{
                fontFamily: "Roboto, sans-serif",
                color: "#2C3E50",
                fontWeight: 500,
                fontSize: "14px",
                marginBottom: "8px",
              }}
            >
              Pacientes
            </Typography>
            <TextField
              fullWidth
              placeholder="Nome dos Pacientes"
              value={filters.patientName}
              onChange={handleFilterChange("patientName")}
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
          </Box>

          {/* Filtro Data Inicial */}
          <Box>
            <Typography
              variant="body2"
              sx={{
                fontFamily: "Roboto, sans-serif",
                color: "#2C3E50",
                fontWeight: 500,
                fontSize: "14px",
                marginBottom: "8px",
              }}
            >
              Data Inicial
            </Typography>
            <TextField
              fullWidth
              placeholder="XX/XX/XXXX"
              value={filters.startDate}
              onChange={handleFilterChange("startDate")}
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
          </Box>

          {/* Filtro Data Final */}
          <Box>
            <Typography
              variant="body2"
              sx={{
                fontFamily: "Roboto, sans-serif",
                color: "#2C3E50",
                fontWeight: 500,
                fontSize: "14px",
                marginBottom: "8px",
              }}
            >
              Data Final
            </Typography>
            <TextField
              fullWidth
              placeholder="XX/XX/XXXX"
              value={filters.endDate}
              onChange={handleFilterChange("endDate")}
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
          </Box>
        </Box>
      </Paper>

      {/* Lista de Sessões */}
      <Box sx={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", padding: "64px" }}>
            <CircularProgress sx={{ color: "#1A535C" }} />
          </Box>
        ) : error ? (
          <Box sx={{ textAlign: "center", padding: "64px 32px" }}>
            <Typography
              variant="body1"
              sx={{
                fontFamily: "Roboto, sans-serif",
                color: "#EE3F00",
                fontSize: "16px",
              }}
            >
              {error}
            </Typography>
          </Box>
        ) : filteredSessions.length === 0 ? (
          <Box sx={{ textAlign: "center", padding: "64px 32px" }}>
            <Typography
              variant="body1"
              sx={{
                fontFamily: "Roboto, sans-serif",
                color: "#7F8C8D",
                fontSize: "16px",
              }}
            >
              Nenhuma sessão encontrada
            </Typography>
          </Box>
        ) : (
          filteredSessions.map((session) => (
            <Paper
              key={session.id}
              elevation={0}
              sx={{
                padding: "24px",
                backgroundColor: "#FFFFFF",
                borderRadius: "12px",
                border: "1px solid #E8E8E8",
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
                cursor: "pointer",
                transition: "all 0.3s ease",
                "&:hover": {
                  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
                  transform: "translateY(-2px)",
                  borderColor: "#1A535C",
                },
              }}
              onClick={() => navigate(`/sessoes/${session.id}`)}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: "16px",
                }}
              >
                {/* Coluna 1: Nome do Paciente e Data/Hora */}
                <Box sx={{ flex: "1 1 250px", minWidth: "250px" }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
                    <User size={32} color="#7F8C8D" />
                    <Typography
                      variant="h6"
                      sx={{
                        fontFamily: "Montserrat, sans-serif",
                        color: "#2C3E50",
                        fontWeight: 600,
                        fontSize: "18px",
                      }}
                    >
                      {session.patient?.fullName || "Paciente não identificado"}
                    </Typography>
                  </Box>

                  <Box sx={{ display: "flex", alignItems: "center", gap: "16px" }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <CalendarIcon />
                      <Typography
                        variant="body2"
                        sx={{
                          fontFamily: "Roboto, sans-serif",
                          color: "#7F8C8D",
                          fontSize: "14px",
                        }}
                      >
                        {formatDate(session.startedAt)}
                      </Typography>
                    </Box>

                    <Box sx={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <ClockIcon />
                      <Typography
                        variant="body2"
                        sx={{
                          fontFamily: "Roboto, sans-serif",
                          color: "#7F8C8D",
                          fontSize: "14px",
                        }}
                      >
                        {formatTime(session.startedAt)} - {formatTime(session.endedAt)} ({formatDuration(session.totalDurationSec)})
                      </Typography>
                    </Box>
                  </Box>
                </Box>

                {/* Coluna 2: Exercícios */}
                <Box sx={{ flex: "0 1 auto", textAlign: "center" }}>
                  <Typography
                    variant="body2"
                    sx={{
                      fontFamily: "Roboto, sans-serif",
                      color: "#7F8C8D",
                      fontSize: "12px",
                      marginBottom: "4px",
                    }}
                  >
                    Exercícios
                  </Typography>
                  <Typography
                    variant="h6"
                    sx={{
                      fontFamily: "Montserrat, sans-serif",
                      color: "#2C3E50",
                      fontWeight: 600,
                      fontSize: "20px",
                    }}
                  >
                    {session.exercises?.length || 0}
                  </Typography>
                </Box>

                {/* Coluna 3: Taxa de Sucesso */}
                <Box sx={{ flex: "0 1 auto", textAlign: "center" }}>
                  <Typography
                    variant="body2"
                    sx={{
                      fontFamily: "Roboto, sans-serif",
                      color: "#7F8C8D",
                      fontSize: "12px",
                      marginBottom: "4px",
                    }}
                  >
                    Taxa de Sucesso
                  </Typography>
                  <Typography
                    variant="h6"
                    sx={{
                      fontFamily: "Montserrat, sans-serif",
                      color: "#2C3E50",
                      fontWeight: 600,
                      fontSize: "20px",
                    }}
                  >
                    {session.successRatePct ?? 0}%
                  </Typography>
                </Box>

                {/* Coluna 4: Status */}
                <Box sx={{ flex: "0 1 auto" }}>
                  <Typography
                    variant="body2"
                    sx={{
                      fontFamily: "Roboto, sans-serif",
                      color: "#7F8C8D",
                      fontSize: "12px",
                      marginBottom: "8px",
                      textAlign: "center",
                    }}
                  >
                    Status
                  </Typography>
                  <Chip
                    label={getStatusLabel(session.status)}
                    sx={{
                      backgroundColor: getStatusColor(session.status),
                      color: "#FFFFFF",
                      fontFamily: "Roboto, sans-serif",
                      fontWeight: 500,
                      fontSize: "12px",
                      minWidth: "110px",
                    }}
                  />
                </Box>
              </Box>
            </Paper>
          ))
        )}
      </Box>
    </Box>
  );
}
