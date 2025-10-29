import { useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import Paper from "@mui/material/Paper";
import Chip from "@mui/material/Chip";
import LinearProgress from "@mui/material/LinearProgress";
import { useNavigate } from "react-router-dom";

// Ícone de busca
const SearchIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path
      d="M11 19C15.4183 19 19 15.4183 19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19Z"
      stroke="#7F8C8D"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M21 21L16.65 16.65"
      stroke="#7F8C8D"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// Ícone de relógio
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

// Ícone de progresso
const TrendingIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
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

// Ícone de seta direita
const ChevronRightIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path
      d="M9 18L15 12L9 6"
      stroke="#7F8C8D"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

interface Patient {
  id: number;
  name: string;
  condition: string;
  status: "Ativo" | "Pendente" | "Concluído";
  lastSession: string;
  progress: number;
}

export default function Pacientes() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");

  // Dados mockados de pacientes
  const patients: Patient[] = [
    {
      id: 1,
      name: "João Silva",
      condition: "AVC Isquêmico",
      status: "Ativo",
      lastSession: "11/10/2024",
      progress: 87,
    },
    {
      id: 2,
      name: "Maria Santos",
      condition: "Artrite Reumatoide",
      status: "Ativo",
      lastSession: "10/10/2024",
      progress: 65,
    },
    {
      id: 3,
      name: "Pedro Costa",
      condition: "Lesão de Tendão",
      status: "Ativo",
      lastSession: "09/10/2024",
      progress: 92,
    },
    {
      id: 4,
      name: "Ana Oliveira",
      condition: "Paralisia Cerebral",
      status: "Pendente",
      lastSession: "07/10/2024",
      progress: 73,
    },
  ];

  const filteredPatients = patients.filter((patient) =>
    patient.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Ativo":
        return "#4ECDC4";
      case "Pendente":
        return "#FFB515";
      case "Concluído":
        return "#1A535C";
      default:
        return "#7F8C8D";
    }
  };

  return (
    <Box sx={{ padding: "32px", backgroundColor: "#F7F7F7", minHeight: "100vh" }}>
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "24px",
        }}
      >
        <Box>
          <Typography
            variant="h4"
            sx={{
              fontFamily: "Montserrat, sans-serif",
              color: "#2C3E50",
              fontWeight: 600,
              marginBottom: "4px",
            }}
          >
            Pacientes
          </Typography>
          <Typography
            variant="body2"
            sx={{
              fontFamily: "Roboto, sans-serif",
              color: "#7F8C8D",
              fontSize: "14px",
            }}
          >
            Gerencie seus pacientes e acompanhe o progresso
          </Typography>
        </Box>

        <Button
          variant="contained"
          onClick={() => navigate("/pacientes/novo")}
          startIcon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 5V19M5 12H19"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          }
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
          Novo Paciente
        </Button>
      </Box>

      {/* Barra de busca */}
      <Box sx={{ marginBottom: "32px" }}>
        <TextField
          fullWidth
          placeholder="Buscar pacientes..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
          sx={{
            backgroundColor: "#FFFFFF",
            borderRadius: "8px",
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

      {/* Grid de cards de pacientes */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(480px, 1fr))",
          gap: "24px",
        }}
      >
        {filteredPatients.map((patient) => (
          <Paper
            key={patient.id}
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
            onClick={() => {
              // Navegar para detalhes do paciente
              console.log(`Abrir paciente ${patient.id}`);
            }}
          >
            {/* Header do card */}
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                marginBottom: "12px",
              }}
            >
              <Box>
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
                  {patient.name}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    fontFamily: "Roboto, sans-serif",
                    color: "#7F8C8D",
                    fontSize: "14px",
                  }}
                >
                  {patient.condition}
                </Typography>
              </Box>

              <Chip
                label={patient.status}
                sx={{
                  backgroundColor: getStatusColor(patient.status),
                  color: "#FFFFFF",
                  fontFamily: "Roboto, sans-serif",
                  fontWeight: 500,
                  fontSize: "12px",
                  height: "28px",
                }}
              />
            </Box>

            {/* Última sessão */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                marginBottom: "16px",
                marginTop: "16px",
              }}
            >
              <ClockIcon />
              <Typography
                variant="body2"
                sx={{
                  fontFamily: "Roboto, sans-serif",
                  color: "#7F8C8D",
                  fontSize: "14px",
                }}
              >
                Última sessão: {patient.lastSession}
              </Typography>
              <Box sx={{ marginLeft: "auto" }}>
                <ChevronRightIcon />
              </Box>
            </Box>

            {/* Barra de progresso */}
            <Box>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "8px",
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <TrendingIcon />
                  <Typography
                    variant="body2"
                    sx={{
                      fontFamily: "Roboto, sans-serif",
                      color: "#2C3E50",
                      fontSize: "14px",
                      fontWeight: 500,
                    }}
                  >
                    Progresso
                  </Typography>
                </Box>
                <Typography
                  variant="body2"
                  sx={{
                    fontFamily: "Roboto, sans-serif",
                    color: "#4ECDC4",
                    fontSize: "14px",
                    fontWeight: 600,
                  }}
                >
                  {patient.progress}%
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={patient.progress}
                sx={{
                  height: "8px",
                  borderRadius: "4px",
                  backgroundColor: "#E8F5F4",
                  "& .MuiLinearProgress-bar": {
                    backgroundColor: "#4ECDC4",
                    borderRadius: "4px",
                  },
                }}
              />
            </Box>
          </Paper>
        ))}
      </Box>

      {/* Mensagem quando não há resultados */}
      {filteredPatients.length === 0 && (
        <Box
          sx={{
            textAlign: "center",
            padding: "64px 32px",
          }}
        >
          <Typography
            variant="body1"
            sx={{
              fontFamily: "Roboto, sans-serif",
              color: "#7F8C8D",
              fontSize: "16px",
            }}
          >
            Nenhum paciente encontrado
          </Typography>
        </Box>
      )}
    </Box>
  );
}
