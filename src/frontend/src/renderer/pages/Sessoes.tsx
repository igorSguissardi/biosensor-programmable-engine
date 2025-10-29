import { useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Paper from "@mui/material/Paper";
import Chip from "@mui/material/Chip";
import { useNavigate } from "react-router-dom";
import { Clock, Calendar, User, FileText, Filter } from "lucide-react";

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

interface Session {
  id: number;
  patientName: string;
  date: string;
  startTime: string;
  endTime: string;
  exercises: string;
  successRate: number;
  status: "Concluído" | "Em Andamento" | "Cancelado";
}

export default function Sessoes() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({
    patientName: "",
    startDate: "",
    endDate: "",
  });

  // Dados mockados de sessões
  const sessions: Session[] = [
    {
      id: 1,
      patientName: "João Silva",
      date: "15/03/2024",
      startTime: "09:00",
      endTime: "10:00",
      exercises: "5/8",
      successRate: 87,
      status: "Concluído",
    },
    {
      id: 2,
      patientName: "Maria Santos",
      date: "14/03/2024",
      startTime: "10:30",
      endTime: "11:30",
      exercises: "6/8",
      successRate: 75,
      status: "Concluído",
    },
    {
      id: 3,
      patientName: "Pedro Costa",
      date: "14/03/2024",
      startTime: "14:00",
      endTime: "15:00",
      exercises: "7/8",
      successRate: 92,
      status: "Concluído",
    },
    {
      id: 4,
      patientName: "Ana Oliveira",
      date: "13/03/2024",
      startTime: "09:00",
      endTime: "10:00",
      exercises: "4/8",
      successRate: 65,
      status: "Concluído",
    },
    {
      id: 5,
      patientName: "Carlos Mendes",
      date: "13/03/2024",
      startTime: "11:00",
      endTime: "12:00",
      exercises: "6/8",
      successRate: 80,
      status: "Concluído",
    },
  ];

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
      case "Concluído":
        return "#4ECDC4";
      case "Em Andamento":
        return "#FFB515";
      case "Cancelado":
        return "#EE3F00";
      default:
        return "#7F8C8D";
    }
  };

  const filteredSessions = sessions.filter((session) => {
    const matchesName = session.patientName
      .toLowerCase()
      .includes(filters.patientName.toLowerCase());
    // Aqui você poderia adicionar lógica de filtro por data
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
        {filteredSessions.map((session) => (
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
                    {session.patientName}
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
                      {session.date}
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
                      {session.startTime} - {session.endTime}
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
                  {session.exercises}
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
                  {session.successRate}%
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
                  label={session.status}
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
        ))}
      </Box>

      {/* Mensagem quando não há resultados */}
      {filteredSessions.length === 0 && (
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
      )}
    </Box>
  );
}
