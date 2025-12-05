import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import Chip from "@mui/material/Chip";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Alert from "@mui/material/Alert";
import { minigamesCatalog, Minigame } from "../data/minigames";
import { minigamesService } from "../services/minigamesService";
import { mapBackendMinigames } from "../data/minigameMapper";

const GamepadIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path d="M7 14H5C3.89543 14 3 14.8954 3 16V17C3 18.6569 4.34315 20 6 20H7C8.10457 20 9 19.1046 9 18V16C9 14.8954 8.10457 14 7 14Z" stroke="#1A535C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M17 14H19C20.1046 14 21 14.8954 21 16V17C21 18.6569 19.6569 20 18 20H17C15.8954 20 15 19.1046 15 18V16C15 14.8954 15.8954 14 17 14Z" stroke="#1A535C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M9 17H15" stroke="#1A535C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M12 8V12M10 10H14" stroke="#1A535C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="17" cy="9" r="1" fill="#1A535C"/>
    <circle cx="19" cy="7" r="1" fill="#1A535C"/>
  </svg>
);

const GloveIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path d="M6 2V14C6 17.3137 8.68629 20 12 20C15.3137 20 18 17.3137 18 14V5.5C18 4.39543 17.1046 3.5 16 3.5C14.8954 3.5 14 4.39543 14 5.5V11" stroke="#1A535C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M10 2V10" stroke="#1A535C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M8 4V10" stroke="#1A535C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M12 2V8" stroke="#1A535C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M6 12C4.34315 12 3 13.3431 3 15V16C3 19.3137 5.68629 22 9 22H12" stroke="#1A535C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const statusColor: Record<Minigame["status"], string> = {
  Disponível: "#4ECDC4",
  "Em breve": "#7F8C8D",
  Beta: "#1A535C",
};

const accentByGame: Record<string, string> = {
  "toupeira-luva": "#FFF6E5",
  "finger-hero": "#F0E8FF",
};

export default function Minigames() {
  const navigate = useNavigate();
  const [catalog, setCatalog] = useState<Minigame[]>(minigamesCatalog);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const loadFromApi = async () => {
      setLoading(true);
      try {
        const apiMinigames = await minigamesService.listMinigames();
        if (!isMounted) return;
        setCatalog(mapBackendMinigames(apiMinigames, minigamesCatalog));
        setError(null);
      } catch (err) {
        console.error("Erro ao buscar minigames no backend", err);
        if (!isMounted) return;
        setError(err instanceof Error ? err.message : "Não foi possível carregar os minigames do servidor.");
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadFromApi();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <Box sx={{ padding: "32px", backgroundColor: "#F7F7F7", minHeight: "100vh" }}>
      {/* Header */}
      <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, justifyContent: "space-between", gap: "16px", marginBottom: "24px" }}>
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
            Minigames
          </Typography>
          <Typography
            variant="body2"
            sx={{
              fontFamily: "Roboto, sans-serif",
              color: "#7F8C8D",
              fontSize: "14px",
            }}
          >
            Jogos curtos para coordenação motora. Clique e comece.
          </Typography>
        </Box>

        <Button
          variant="contained"
          onClick={() => navigate("/configuracoes-luva")}
          startIcon={<GloveIcon />}
          sx={{
            backgroundColor: "#1A535C",
            color: "#FFFFFF",
            textTransform: "none",
            fontWeight: 600,
            boxShadow: "0 2px 8px rgba(26, 83, 92, 0.3)",
            "&:hover": {
              backgroundColor: "#215761",
            },
          }}
        >
          Ver conexão da luva
        </Button>
      </Box>

      {error && (
        <Alert severity="warning" sx={{ marginBottom: "16px", borderRadius: "10px" }}>
          {error}
        </Alert>
      )}

      {/* Cards de minigames */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
          gap: "18px",
        }}
      >
        {catalog.map((minigame) => (
          <Paper
            key={minigame.id}
            elevation={0}
            sx={{
              padding: "18px",
              borderRadius: "12px",
              border: "1px solid #E8E8E8",
              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
              backgroundColor: accentByGame[minigame.id] || "#FFFFFF",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px" }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <Box
                  sx={{
                    width: 46,
                    height: 46,
                    borderRadius: "12px",
                    backgroundColor: "#FFFFFF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
                  }}
                >
                  <GamepadIcon />
                </Box>
                <Box>
                  <Typography
                    variant="h6"
                    sx={{
                      fontFamily: "Montserrat, sans-serif",
                      color: "#2C3E50",
                      fontWeight: 700,
                    }}
                  >
                    {minigame.name}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      fontFamily: "Roboto, sans-serif",
                      color: "#51616A",
                    }}
                  >
                    {minigame.description}
                  </Typography>
                </Box>
              </Box>
              <Chip
                label={minigame.status}
                sx={{
                  backgroundColor: "#FFFFFF",
                  border: `1px solid ${statusColor[minigame.status]}`,
                  color: statusColor[minigame.status],
                  fontWeight: 700,
                  fontFamily: "Roboto, sans-serif",
                }}
              />
            </Box>

            <Box sx={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
              <Chip
                label={minigame.difficulty}
                sx={{
                  backgroundColor: "#FFFFFF",
                  border: "1px solid #E8E8E8",
                  fontFamily: "Roboto, sans-serif",
                  fontWeight: 700,
                  color: "#1A535C",
                }}
              />
              <Typography
                variant="body2"
                sx={{
                  fontFamily: "Roboto, sans-serif",
                  color: "#51616A",
                }}
              >
                Ideal para: coordenação e ritmo da mão.
              </Typography>
            </Box>

            <Button
              variant="contained"
              onClick={() => navigate(`/minigames/${minigame.id}`)}
              sx={{
                backgroundColor: "#1A535C",
                color: "#FFFFFF",
                textTransform: "none",
                fontWeight: 700,
                paddingX: "14px",
                alignSelf: "flex-end",
                "&:hover": {
                  backgroundColor: "#215761",
                },
              }}
            >
              Jogar agora
            </Button>
          </Paper>
        ))}
      </Box>

      {loading && (
        <Box sx={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "16px", color: "#1A535C" }}>
          <CircularProgress size={18} sx={{ color: "#1A535C" }} />
          <Typography variant="body2" sx={{ fontFamily: "Roboto, sans-serif", color: "#1A535C" }}>
            Sincronizando catálogo de minigames com o servidor...
          </Typography>
        </Box>
      )}
    </Box>
  );
}
