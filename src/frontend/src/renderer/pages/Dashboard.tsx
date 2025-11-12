import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import CircularProgress from "@mui/material/CircularProgress";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useEffect, useState } from "react";
import { sessionsService } from "../services/sessionsService";
import { patientsService } from "../services/patientsService";

// Ícones SVG inline
const PeopleIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
    <path d="M16 21V19C16 17.9391 15.5786 16.9217 14.8284 16.1716C14.0783 15.4214 13.0609 15 12 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21" stroke="#1A535C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M8.5 11C10.7091 11 12.5 9.20914 12.5 7C12.5 4.79086 10.7091 3 8.5 3C6.29086 3 4.5 4.79086 4.5 7C4.5 9.20914 6.29086 11 8.5 11Z" stroke="#1A535C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M20 8V14M17 11H23" stroke="#1A535C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const CalendarIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
    <path d="M19 4H5C3.89543 4 3 4.89543 3 6V20C3 21.1046 3.89543 22 5 22H19C20.1046 22 21 21.1046 21 20V6C21 4.89543 20.1046 4 19 4Z" stroke="#4ECDC4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M16 2V6M8 2V6M3 10H21" stroke="#4ECDC4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M8 14H8.01M12 14H12.01M16 14H16.01M8 18H8.01M12 18H12.01M16 18H16.01" stroke="#4ECDC4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const TrendingUpIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
    <path d="M23 6L13.5 15.5L8.5 10.5L1 18" stroke="#A3E7FC" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M17 6H23V12" stroke="#A3E7FC" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const ManagePatientsIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
    <path d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21" stroke="#1A535C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M9 11C11.2091 11 13 9.20914 13 7C13 4.79086 11.2091 3 9 3C6.79086 3 5 4.79086 5 7C5 9.20914 6.79086 11 9 11Z" stroke="#1A535C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M23 21V19C22.9993 18.1137 22.7044 17.2528 22.1614 16.5523C21.6184 15.8519 20.8581 15.3516 20 15.13" stroke="#1A535C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M16 3.13C16.8604 3.35031 17.623 3.85071 18.1676 4.55232C18.7122 5.25392 19.0078 6.11683 19.0078 7.005C19.0078 7.89318 18.7122 8.75608 18.1676 9.45769C17.623 10.1593 16.8604 10.6597 16 10.88" stroke="#1A535C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const SessionsIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
    <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="#4ECDC4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M12 6V12L16 14" stroke="#4ECDC4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [sessoesEstaSemana, setSessoesEstaSemana] = useState(0);
  const [pacientesAtivos, setPacientesAtivos] = useState(0);
  const [taxaProgresso, setTaxaProgresso] = useState("0%");

  useEffect(() => {
    loadDashboardData();
  }, []);

  async function loadDashboardData() {
    try {
      setLoading(true);

      // 1. Buscar pacientes ativos
      const patientsResponse = await patientsService.listPatients();
      setPacientesAtivos(patientsResponse.length);

      // 2. Buscar todas as sessões
      const sessionsResponse = await sessionsService.listSessions(1, 1000);

      // 3. Calcular início da semana (segunda-feira)
      const today = new Date();
      const dayOfWeek = today.getDay(); // 0 = domingo, 1 = segunda, etc
      const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // Se domingo, volta 6 dias
      const startOfWeek = new Date(today);
      startOfWeek.setDate(today.getDate() - daysToMonday);
      startOfWeek.setHours(0, 0, 0, 0);

      // 4. Filtrar sessões desta semana
      const sessionsThisWeek = sessionsResponse.items.filter((session) => {
        if (!session.startedAt) return false;
        const sessionDate = new Date(session.startedAt);
        return sessionDate >= startOfWeek && sessionDate <= today;
      });

      setSessoesEstaSemana(sessionsThisWeek.length);

      // 5. Calcular taxa de progresso média (de todas as sessões completadas)
      const completedSessions = sessionsResponse.items.filter(
        (session) => session.status === "COMPLETED" && session.successRatePct != null
      );

      if (completedSessions.length > 0) {
        const avgProgress = Math.round(
          completedSessions.reduce((acc, session) => acc + (session.successRatePct || 0), 0) /
          completedSessions.length
        );
        setTaxaProgresso(`${avgProgress}%`);
      } else {
        setTaxaProgresso("0%");
      }

    } catch (error: any) {
      console.error("Erro ao carregar dados do dashboard:", error);
      // Em caso de erro, mantém os valores padrão
      setPacientesAtivos(0);
      setSessoesEstaSemana(0);
      setTaxaProgresso("0%");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Box sx={{ padding: "32px", backgroundColor: "#F7F7F7", minHeight: "100vh" }}>
      {/* Header com título e botão */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "32px",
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
            Dashboard
          </Typography>
          <Typography
            variant="body1"
            sx={{
              fontFamily: "Roboto, sans-serif",
              color: "#7F8C8D",
              fontSize: "14px",
            }}
          >
            Bem-vindo de volta, {user?.name || "Usuário"}
          </Typography>
        </Box>

        <Button
          variant="contained"
          onClick={() => navigate("/pacientes/novo")}
          startIcon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M12 5V19M5 12H19" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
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

      {/* Cards de estatísticas */}
      <Box
        sx={{
          display: "flex",
          gap: "24px",
          marginBottom: "40px",
          flexWrap: "wrap",
        }}
      >
        {/* Card 1 - Pacientes Ativos */}
        <Box sx={{ flex: "1 1 300px", minWidth: "280px" }}>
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
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "16px" }}>
              <Typography
                variant="body2"
                sx={{
                  fontFamily: "Roboto, sans-serif",
                  color: "#7F8C8D",
                  fontWeight: 500,
                  fontSize: "14px",
                }}
              >
                Pacientes Ativos
              </Typography>
              <PeopleIcon />
            </Box>
            <Typography
              variant="h3"
              sx={{
                fontFamily: "Montserrat, sans-serif",
                color: "#2C3E50",
                fontWeight: 700,
                fontSize: "36px",
              }}
            >
              {loading ? <CircularProgress size={36} /> : pacientesAtivos}
            </Typography>
          </Paper>
        </Box>

        {/* Card 2 - Sessões Esta Semana */}
        <Box sx={{ flex: "1 1 300px", minWidth: "280px" }}>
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
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "16px" }}>
              <Typography
                variant="body2"
                sx={{
                  fontFamily: "Roboto, sans-serif",
                  color: "#7F8C8D",
                  fontWeight: 500,
                  fontSize: "14px",
                }}
              >
                Sessões Esta Semana
              </Typography>
              <CalendarIcon />
            </Box>
            <Typography
              variant="h3"
              sx={{
                fontFamily: "Montserrat, sans-serif",
                color: "#2C3E50",
                fontWeight: 700,
                fontSize: "36px",
              }}
            >
              {loading ? <CircularProgress size={36} /> : sessoesEstaSemana}
            </Typography>
          </Paper>
        </Box>

        {/* Card 3 - Taxa de Progresso */}
        <Box sx={{ flex: "1 1 300px", minWidth: "280px" }}>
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
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "16px" }}>
              <Typography
                variant="body2"
                sx={{
                  fontFamily: "Roboto, sans-serif",
                  color: "#7F8C8D",
                  fontWeight: 500,
                  fontSize: "14px",
                }}
              >
                Taxa de Progresso
              </Typography>
              <TrendingUpIcon />
            </Box>
            <Typography
              variant="h3"
              sx={{
                fontFamily: "Montserrat, sans-serif",
                color: "#2C3E50",
                fontWeight: 700,
                fontSize: "36px",
              }}
            >
              {loading ? <CircularProgress size={36} /> : taxaProgresso}
            </Typography>
          </Paper>
        </Box>
      </Box>

      {/* Seção de Acesso Rápido */}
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
          variant="h5"
          sx={{
            fontFamily: "Montserrat, sans-serif",
            color: "#2C3E50",
            fontWeight: 600,
            marginBottom: "4px",
            fontSize: "20px",
          }}
        >
          Acesso Rápido
        </Typography>
        <Typography
          variant="body2"
          sx={{
            fontFamily: "Roboto, sans-serif",
            color: "#7F8C8D",
            marginBottom: "24px",
            fontSize: "14px",
          }}
        >
          Navegue para as principais funcionalidades
        </Typography>

        <Box
          sx={{
            display: "flex",
            gap: "20px",
            flexWrap: "wrap",
          }}
        >
          {/* Botão Gerenciar Pacientes */}
          <Box sx={{ flex: "1 1 calc(50% - 10px)", minWidth: "280px" }}>
            <Button
              fullWidth
              variant="outlined"
              onClick={() => navigate("/pacientes")}
              sx={{
                padding: "32px 24px",
                backgroundColor: "#FFFFFF",
                border: "1px solid #E8E8E8",
                borderRadius: "12px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "16px",
                transition: "all 0.3s ease",
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
                "&:hover": {
                  backgroundColor: "#F8F9FA",
                  border: "1px solid #1A535C",
                  boxShadow: "0 4px 12px rgba(26, 83, 92, 0.15)",
                  transform: "translateY(-2px)",
                },
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "56px",
                  height: "56px",
                  backgroundColor: "#F0F8F9",
                  borderRadius: "12px",
                }}
              >
                <ManagePatientsIcon />
              </Box>
              <Typography
                sx={{
                  fontFamily: "Roboto, sans-serif",
                  color: "#2C3E50",
                  fontWeight: 500,
                  fontSize: "16px",
                  textTransform: "none",
                }}
              >
                Gerenciar Pacientes
              </Typography>
            </Button>
          </Box>

          {/* Botão Ver Sessões */}
          <Box sx={{ flex: "1 1 calc(50% - 10px)", minWidth: "280px" }}>
            <Button
              fullWidth
              variant="outlined"
              onClick={() => navigate("/sessoes")}
              sx={{
                padding: "32px 24px",
                backgroundColor: "#FFFFFF",
                border: "1px solid #E8E8E8",
                borderRadius: "12px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "16px",
                transition: "all 0.3s ease",
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
                "&:hover": {
                  backgroundColor: "#F8F9FA",
                  border: "1px solid #4ECDC4",
                  boxShadow: "0 4px 12px rgba(78, 205, 196, 0.15)",
                  transform: "translateY(-2px)",
                },
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "56px",
                  height: "56px",
                  backgroundColor: "#F0FDFB",
                  borderRadius: "12px",
                }}
              >
                <SessionsIcon />
              </Box>
              <Typography
                sx={{
                  fontFamily: "Roboto, sans-serif",
                  color: "#2C3E50",
                  fontWeight: 500,
                  fontSize: "16px",
                  textTransform: "none",
                }}
              >
                Ver Sessões
              </Typography>
            </Button>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
}
