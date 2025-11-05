import { useState, useEffect } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import Paper from "@mui/material/Paper";
import Chip from "@mui/material/Chip";
import LinearProgress from "@mui/material/LinearProgress";
import { CircularProgress, Alert } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { patientsService, Patient } from "../services/patientsService";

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

export default function Pacientes() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Carregar pacientes ao montar e buscar quando o searchQuery mudar (debounced)
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      loadPatients(searchQuery || undefined);
    }, searchQuery ? 500 : 0); // Sem delay na montagem inicial

    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  async function loadPatients(search?: string) {
    try {
      setLoading(true);
      setError("");
      const data = await patientsService.listPatients(search);
      setPatients(data);
    } catch (err: any) {
      setError(err.message || "Erro ao carregar pacientes");
    } finally {
      setLoading(false);
    }
  }

  const filteredPatients = patients;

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
      {/* Mensagem de erro */}
      {error && (
        <Alert severity="error" sx={{ marginBottom: "24px" }}>
          {error}
        </Alert>
      )}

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

      {/* Loading state */}
      {loading && (
        <Box sx={{ display: "flex", justifyContent: "center", padding: "64px" }}>
          <CircularProgress />
        </Box>
      )}

      {/* Grid de cards de pacientes */}
      {!loading && (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(480px, 1fr))",
            gap: "24px",
          }}
        >
          {filteredPatients.map((patient, index) => (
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
              opacity: 0,
              animation: "fadeIn 0.3s ease forwards",
              animationDelay: `${index * 0.05}s`,
              "@keyframes fadeIn": {
                "0%": {
                  opacity: 0,
                  transform: "translateY(10px)",
                },
                "100%": {
                  opacity: 1,
                  transform: "translateY(0)",
                },
              },
              "&:hover": {
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
                transform: "translateY(-2px)",
                borderColor: "#1A535C",
                transition: "transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease",
              },
            }}
            onClick={() => navigate(`/pacientes/${patient.id}`)}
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
                  {patient.medicalConditions || "Sem condições médicas registradas"}
                </Typography>
              </Box>

              <Chip
                label="Ativo"
                sx={{
                  backgroundColor: "#4ECDC4",
                  color: "#FFFFFF",
                  fontFamily: "Roboto, sans-serif",
                  fontWeight: 500,
                  fontSize: "12px",
                  height: "28px",
                }}
              />
            </Box>

            {/* Informações adicionais */}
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
                {patient.phone || "Sem telefone"}
              </Typography>
              <Box sx={{ marginLeft: "auto" }}>
                <ChevronRightIcon />
              </Box>
            </Box>
          </Paper>
          ))}
        </Box>
      )}

      {/* Mensagem quando não há resultados */}
      {!loading && filteredPatients.length === 0 && (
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
            {searchQuery ? "Nenhum paciente encontrado com esse nome" : "Nenhum paciente cadastrado. Clique em 'Novo Paciente' para começar."}
          </Typography>
        </Box>
      )}
    </Box>
  );
}
