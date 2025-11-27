import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import Chip from "@mui/material/Chip";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Slider from "@mui/material/Slider";
import Switch from "@mui/material/Switch";
import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { minigamesCatalog } from "../data/minigames";
import WhackAMoleGame from "../components/WhackAMoleGame";
import FingerHeroGame from "../components/FingerHeroGame";

const ArrowLeftIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const TargetIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="8" stroke="#1A535C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="12" cy="12" r="4" stroke="#1A535C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="12" cy="12" r="1" fill="#1A535C" />
  </svg>
);

const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
    <path d="M20 6L9 17L4 12" stroke="#4ECDC4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function MinigameDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const minigame = useMemo(() => minigamesCatalog.find((item) => item.id === id), [id]);
  const isMoleGame = minigame?.id === "toupeira-luva";
  const [difficultyPreset, setDifficultyPreset] = useState<"Iniciante" | "Intermediário" | "Avançado">("Iniciante");
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [allowDoubleMole, setAllowDoubleMole] = useState(true);

  const applyPreset = (preset: "Iniciante" | "Intermediário" | "Avançado") => {
    setDifficultyPreset(preset);
    if (preset === "Iniciante") {
      setSpeedMultiplier(0.9);
      setAllowDoubleMole(false);
    } else if (preset === "Intermediário") {
      setSpeedMultiplier(1.1);
      setAllowDoubleMole(true);
    } else {
      setSpeedMultiplier(1.35);
      setAllowDoubleMole(true);
    }
  };


  if (!minigame) {
    return (
      <Box sx={{ padding: "32px", backgroundColor: "#F7F7F7", minHeight: "100vh" }}>
        <Button
          variant="text"
          startIcon={<ArrowLeftIcon />}
          onClick={() => navigate("/minigames")}
          sx={{ color: "#1A535C", textTransform: "none", fontWeight: 700 }}
        >
          Voltar para minigames
        </Button>
        <Paper
          elevation={0}
          sx={{
            marginTop: "16px",
            padding: "24px",
            borderRadius: "12px",
            border: "1px solid #E8E8E8",
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
          }}
        >
          <Typography variant="h6" sx={{ fontFamily: "Montserrat, sans-serif", color: "#2C3E50", fontWeight: 700 }}>
            Minigame não encontrado
          </Typography>
          <Typography variant="body2" sx={{ fontFamily: "Roboto, sans-serif", color: "#7F8C8D" }}>
            Selecione novamente um minigame na lista para visualizar os detalhes.
          </Typography>
        </Paper>
      </Box>
    );
  }

  return (
    <Box sx={{ padding: "32px", backgroundColor: "#F7F7F7", minHeight: "100vh" }}>
      {/* Header */}
      <Box sx={{ display: "flex", flexDirection: { xs: "column", md: "row" }, alignItems: { xs: "flex-start", md: "center" }, justifyContent: "space-between", gap: "12px", marginBottom: "20px" }}>
        <Button
          variant="text"
          startIcon={<ArrowLeftIcon />}
          onClick={() => navigate("/minigames")}
          sx={{ color: "#1A535C", textTransform: "none", fontWeight: 700 }}
        >
          Voltar para minigames
        </Button>
      </Box>

      <Paper
        elevation={0}
        sx={{
          padding: "24px",
          borderRadius: "12px",
          border: "1px solid #E8E8E8",
          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
          marginBottom: "24px",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
          <Box
            sx={{
              width: 52,
              height: 52,
              borderRadius: "12px",
              backgroundColor: "#E8F5F4",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <TargetIcon />
          </Box>
          <Box>
            <Typography variant="h5" sx={{ fontFamily: "Montserrat, sans-serif", color: "#2C3E50", fontWeight: 700 }}>
              {minigame.name}
            </Typography>
            <Typography variant="body2" sx={{ fontFamily: "Roboto, sans-serif", color: "#7F8C8D" }}>
              Ritmo curto para treinar coordenação.
            </Typography>
          </Box>
        </Box>

        <Stack direction="row" spacing={1} flexWrap="wrap">
          <Chip label={minigame.difficulty} sx={{ backgroundColor: "#E8F5F4", color: "#1A535C", fontWeight: 700, fontFamily: "Roboto, sans-serif" }} />
          <Chip label={minigame.status} sx={{ backgroundColor: "#FFFFFF", border: "1px solid #1A535C", color: "#1A535C", fontWeight: 700, fontFamily: "Roboto, sans-serif" }} />
        </Stack>

        <Typography variant="body1" sx={{ fontFamily: "Roboto, sans-serif", color: "#2C3E50", marginTop: "10px" }}>
          {minigame.description}
        </Typography>
      </Paper>

      <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "20px" }}>
        {/* Área principal do jogo */}
        <Paper
          elevation={0}
          sx={{
            padding: "20px",
            borderRadius: "12px",
            border: "1px solid #E8E8E8",
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
            background: "linear-gradient(135deg, #E8F5F4 0%, #F7F9FC 100%)",
            minHeight: minigame?.id === "finger-hero" ? "660px" : "260px",
            display: "flex",
            flexDirection: "column",
            gap: "16px",
            justifyContent: "space-between",
            width: "100%",
            maxWidth: "1100px",
          }}
        >
          <Box>
            <Typography variant="subtitle1" sx={{ fontFamily: "Montserrat, sans-serif", color: "#1A535C", fontWeight: 700 }}>
              Área do minigame
            </Typography>
            <Typography variant="body2" sx={{ fontFamily: "Roboto, sans-serif", color: "#2C3E50", marginTop: "6px" }}>
              {isMoleGame
                ? "Cinco túneis (dedos). As toupeiras sobem e você acerta com o dedo correspondente."
                : "Toque as notas no ritmo da música usando os dedos ou sensores da luva."}
            </Typography>
          </Box>

          {isMoleGame ? (
            <WhackAMoleGame
              fingerLabels={["Polegar", "Indicador", "Médio", "Anular", "Mínimo"]}
              speedMultiplier={speedMultiplier}
              allowDoubleMole={allowDoubleMole}
            />
          ) : minigame?.id === "finger-hero" ? (
            <FingerHeroGame
              difficulty={difficultyPreset === "Iniciante" ? "easy" : difficultyPreset === "Intermediário" ? "medium" : "hard"}
              speedMultiplier={speedMultiplier}
            />
          ) : (
            <Paper
              elevation={0}
              sx={{
                border: "1px dashed #1A535C",
                backgroundColor: "#FFFFFF",
                borderRadius: "12px",
                padding: "16px",
                minHeight: "140px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#1A535C",
                fontFamily: "Montserrat, sans-serif",
                fontWeight: 700,
              }}
            >
              Pré-visualização do minigame
            </Paper>
          )}
        </Paper>

        {/* Cards abaixo do jogo */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
            gap: "16px",
            width: "100%",
            maxWidth: "1100px",
          }}
        >
          <Paper
            elevation={0}
            sx={{
              padding: "16px",
              borderRadius: "12px",
              border: "1px solid #E8E8E8",
              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
            }}
          >
            <Typography variant="subtitle1" sx={{ fontFamily: "Montserrat, sans-serif", color: "#2C3E50", fontWeight: 700, marginBottom: "8px" }}>
              Antes de começar
            </Typography>
            <Stack spacing={1.2}>
              {[
                "Bluetooth e sensores calibrados",
                "Bateria acima de 50%",
                "Paciente confortável e posicionado",
              ].map((item) => (
                <Box key={item} sx={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <CheckIcon />
                  <Typography variant="body2" sx={{ fontFamily: "Roboto, sans-serif", color: "#2C3E50" }}>
                    {item}
                  </Typography>
                </Box>
              ))}
            </Stack>
            <Button
              variant="text"
              size="small"
              onClick={() => navigate("/configuracoes-luva")}
              sx={{ marginTop: "10px", color: "#1A535C", textTransform: "none", fontWeight: 700 }}
            >
              Ajustar conexão da luva
            </Button>
          </Paper>

          {/* Painel de configuração de dificuldade */}
          <Paper
            elevation={0}
            sx={{
              padding: "16px",
              borderRadius: "12px",
              border: "1px solid #E8E8E8",
              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
            }}
          >
            <Typography variant="subtitle1" sx={{ fontFamily: "Montserrat, sans-serif", color: "#2C3E50", fontWeight: 700, marginBottom: "8px" }}>
              Configurar dificuldade
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ marginBottom: "10px" }}>
              {(["Iniciante", "Intermediário", "Avançado"] as const).map((preset) => (
                <Button
                  key={preset}
                  variant={difficultyPreset === preset ? "contained" : "outlined"}
                  size="small"
                  onClick={() => applyPreset(preset)}
                  sx={{
                    textTransform: "none",
                    fontWeight: 700,
                    backgroundColor: difficultyPreset === preset ? "#1A535C" : undefined,
                    color: difficultyPreset === preset ? "#FFFFFF" : "#1A535C",
                    borderColor: "#1A535C",
                  }}
                >
                  {preset}
                </Button>
              ))}
            </Stack>

            {isMoleGame ? (
              <>
                <Typography variant="body2" sx={{ fontFamily: "Roboto, sans-serif", color: "#51616A", marginBottom: "6px" }}>
                  Velocidade das toupeiras
                </Typography>
                <Slider
                  min={0.7}
                  max={1.6}
                  step={0.05}
                  value={speedMultiplier}
                  onChange={(_, value) => setSpeedMultiplier(value as number)}
                  valueLabelDisplay="auto"
                  sx={{ color: "#1A535C", marginBottom: "8px" }}
                />
                <Typography variant="caption" sx={{ fontFamily: "Roboto, sans-serif", color: "#51616A" }}>
                  Mais alto = mais rápido. Preset atual: {difficultyPreset}
                </Typography>

                <Box sx={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "12px" }}>
                  <Switch
                    checked={allowDoubleMole}
                    onChange={(e) => setAllowDoubleMole(e.target.checked)}
                    color="primary"
                    inputProps={{ "aria-label": "Permitir duas toupeiras simultâneas" }}
                  />
                  <Typography variant="body2" sx={{ fontFamily: "Roboto, sans-serif", color: "#51616A" }}>
                    Permitir duas toupeiras ao mesmo tempo (treinar pinça)
                  </Typography>
                </Box>
              </>
            ) : (
              <>
                <Typography variant="body2" sx={{ fontFamily: "Roboto, sans-serif", color: "#51616A", marginTop: "8px" }}>
                  <strong>Iniciante:</strong> Notas mais lentas, ideal para começar
                </Typography>
                <Typography variant="body2" sx={{ fontFamily: "Roboto, sans-serif", color: "#51616A", marginTop: "4px" }}>
                  <strong>Intermediário:</strong> Velocidade moderada para treino
                </Typography>
                <Typography variant="body2" sx={{ fontFamily: "Roboto, sans-serif", color: "#51616A", marginTop: "4px" }}>
                  <strong>Avançado:</strong> Notas rápidas, desafio máximo
                </Typography>
              </>
            )}
          </Paper>

          <Paper
            elevation={0}
            sx={{
              padding: "16px",
              borderRadius: "12px",
              border: "1px solid #E8E8E8",
              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
              gridColumn: { xs: "span 1", md: "span 2" },
            }}
          >
            <Typography variant="subtitle1" sx={{ fontFamily: "Montserrat, sans-serif", color: "#2C3E50", fontWeight: 700, marginBottom: "8px" }}>
              Como jogar
            </Typography>
            <Stack spacing={1.2}>
              {isMoleGame ? (
                <>
                  <Typography variant="body2" sx={{ fontFamily: "Roboto, sans-serif", color: "#51616A" }}>
                    1. Cada túnel = um dedo. Use tecla 1-5 ou aperte o sensor correspondente.
                  </Typography>
                  <Typography variant="body2" sx={{ fontFamily: "Roboto, sans-serif", color: "#51616A" }}>
                    2. Podem surgir duas toupeiras ao mesmo tempo para treinar pinça (ex.: indicador + polegar).
                  </Typography>
                  <Typography variant="body2" sx={{ fontFamily: "Roboto, sans-serif", color: "#51616A" }}>
                    3. Acerte rápido para pontuar; erros tiram alguns pontos.
                  </Typography>
                </>
              ) : (
                <>
                  <Typography variant="body2" sx={{ fontFamily: "Roboto, sans-serif", color: "#51616A" }}>
                    1. Toque as notas que aparecem no ritmo da música para ganhar pontos.
                  </Typography>
                  <Typography variant="body2" sx={{ fontFamily: "Roboto, sans-serif", color: "#51616A" }}>
                    2. Use os dedos (1-5) ou sensores da luva para acertar as notas corretamente.
                  </Typography>
                  <Typography variant="body2" sx={{ fontFamily: "Roboto, sans-serif", color: "#51616A" }}>
                    3. Acompanhe o ritmo e mantenha a precisão para melhorar sua pontuação.
                  </Typography>
                </>
              )}
            </Stack>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
}
