import { useNavigate, useParams } from "react-router-dom";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardActionArea from "@mui/material/CardActionArea";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SportsEsportsIcon from "@mui/icons-material/SportsEsports";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";

interface DifficultyOption {
  level: "easy" | "medium" | "hard";
  title: string;
  description: string;
  color: string;
  features: string[];
}

const difficulties: DifficultyOption[] = [
  {
    level: "easy",
    title: "Fácil",
    description: "Ideal para iniciantes e aquecimento",
    color: "#4ECDC4",
    features: [
      "Velocidade reduzida",
      "Mais tempo para reagir",
      "Intervalo maior entre notas",
    ],
  },
  {
    level: "medium",
    title: "Médio",
    description: "Desafio equilibrado para treino regular",
    color: "#FFE66D",
    features: [
      "Velocidade moderada",
      "Padrões variados",
      "Bom para progressão",
    ],
  },
  {
    level: "hard",
    title: "Difícil",
    description: "Para especialistas em coordenação fina",
    color: "#FF6B6B",
    features: [
      "Velocidade alta",
      "Reação rápida necessária",
      "Combos complexos",
    ],
  },
];

export default function FingerHeroMenu() {
  const navigate = useNavigate();
  const { id } = useParams(); // ID do paciente (opcional)

  const handleSelectDifficulty = (level: string) => {
    if (id) {
      navigate(`/pacientes/${id}/finger-hero?difficulty=${level}`);
    } else {
      navigate(`/finger-hero/${level}`);
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", backgroundColor: "#FAFAFA", p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4, pb: 2, borderBottom: "2px solid #E8E8E8" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
          <Button
            variant="text"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate(id ? `/pacientes/${id}` : "/dashboard")}
            sx={{ color: "#1A535C" }}
          >
            Voltar
          </Button>
        </Box>

        <Box sx={{ textAlign: "center" }}>
          

          <Typography
            variant="h4"
            sx={{
              fontFamily: "Montserrat, sans-serif",
              fontWeight: 700,
              color: "#1A1A1A",
              mb: 1,
            }}
          >
            Finger Hero
          </Typography>

          <Typography
            sx={{
              color: "#666",
              fontFamily: "Roboto, sans-serif",
              fontSize: "16px",
              maxWidth: "600px",
              mx: "auto",
            }}
          >
            Treine sua coordenação fina dedo a dedo! Pressione cada dedo quando
            a barra colorida atingir a zona alvo.
          </Typography>
        </Box>
      </Box>

      {/* Difficulty Selection */}
      <Box sx={{ maxWidth: "1200px", mx: "auto" }}>
        <Typography
          sx={{
            fontFamily: "Montserrat, sans-serif",
            fontWeight: 600,
            fontSize: "24px",
            color: "#1A1A1A",
            mb: 3,
            textAlign: "center",
          }}
        >
          Escolha o nível de dificuldade
        </Typography>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
            gap: 3,
          }}
        >
          {difficulties.map((diff) => (
            <Card
              key={diff.level}
              sx={{
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
                border: "2px solid transparent",
                borderRadius: "16px",
                transition: "all 0.3s ease",
                "&:hover": {
                  borderColor: diff.color,
                  transform: "translateY(-4px)",
                  boxShadow: `0 8px 24px ${diff.color}40`,
                },
              }}
            >
              <CardActionArea onClick={() => handleSelectDifficulty(diff.level)}>
                <CardContent sx={{ p: 4, textAlign: "center" }}>
                  {/* Icon */}
                  <Box
                    sx={{
                      fontSize: "64px",
                      mb: 2,
                    }}
                  >
                  </Box>

                  {/* Title */}
                  <Typography
                    sx={{
                      fontFamily: "Montserrat, sans-serif",
                      fontWeight: 700,
                      fontSize: "28px",
                      color: diff.color,
                      mb: 1,
                    }}
                  >
                    {diff.title}
                  </Typography>

                  {/* Description */}
                  <Typography
                    sx={{
                      color: "#666",
                      fontFamily: "Roboto, sans-serif",
                      fontSize: "14px",
                      mb: 3,
                    }}
                  >
                    {diff.description}
                  </Typography>

                  {/* Features */}
                  <Box
                    sx={{
                      backgroundColor: "#FAFAFA",
                      borderRadius: "8px",
                      p: 2,
                      mb: 3,
                    }}
                  >
                    {diff.features.map((feature, idx) => (
                      <Box
                        key={idx}
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                          mb: idx < diff.features.length - 1 ? 1 : 0,
                        }}
                      >
                        <Box
                          sx={{
                            width: "8px",
                            height: "8px",
                            borderRadius: "50%",
                            backgroundColor: diff.color,
                          }}
                        />
                        <Typography
                          sx={{
                            fontSize: "13px",
                            color: "#444",
                            fontFamily: "Roboto, sans-serif",
                          }}
                        >
                          {feature}
                        </Typography>
                      </Box>
                    ))}
                  </Box>

                  {/* Play Badge */}
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 1,
                      backgroundColor: diff.color,
                      color: "#FFF",
                      fontFamily: "Roboto, sans-serif",
                      fontWeight: 600,
                      fontSize: "16px",
                      padding: "12px 24px",
                      borderRadius: "8px",
                    }}
                  >
                    <SportsEsportsIcon />
                    <span>Jogar</span>
                  </Box>
                </CardContent>
              </CardActionArea>
            </Card>
          ))}
        </Box>

       

        {/* Instructions */}
        <Card
          sx={{
            mt: 3,
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
            border: "1px solid #E8E8E8",
            borderRadius: "12px",
            backgroundColor: "#E8F4F5",
          }}
        >
          <CardContent sx={{ p: 3 }}>
            <Typography
              sx={{
                fontFamily: "Montserrat, sans-serif",
                fontWeight: 600,
                fontSize: "16px",
                color: "#1A535C",
                mb: 2,
              }}
            >
              📝 Como Jogar
            </Typography>

            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
              <Box sx={{ display: "flex", alignItems: "start", gap: 2 }}>
                <Box
                  sx={{
                    minWidth: "24px",
                    height: "24px",
                    borderRadius: "50%",
                    backgroundColor: "#1A535C",
                    color: "#FFF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "12px",
                    fontWeight: 600,
                  }}
                >
                  1
                </Box>
                <Typography sx={{ fontSize: "14px", color: "#444" }}>
                  Barras coloridas descerão pela tela, cada cor representa um
                  dedo específico
                </Typography>
              </Box>

              <Box sx={{ display: "flex", alignItems: "start", gap: 2 }}>
                <Box
                  sx={{
                    minWidth: "24px",
                    height: "24px",
                    borderRadius: "50%",
                    backgroundColor: "#1A535C",
                    color: "#FFF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "12px",
                    fontWeight: 600,
                  }}
                >
                  2
                </Box>
                <Typography sx={{ fontSize: "14px", color: "#444" }}>
                  Pressione o dedo correspondente quando a barra atingir a zona
                  alvo (linha horizontal)
                </Typography>
              </Box>

              <Box sx={{ display: "flex", alignItems: "start", gap: 2 }}>
                <Box
                  sx={{
                    minWidth: "24px",
                    height: "24px",
                    borderRadius: "50%",
                    backgroundColor: "#1A535C",
                    color: "#FFF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "12px",
                    fontWeight: 600,
                  }}
                >
                  3
                </Box>
                <Typography sx={{ fontSize: "14px", color: "#444" }}>
                  Acertos precisos geram "PERFECT", acertos próximos geram
                  "GOOD" e aumentam seu combo
                </Typography>
              </Box>

              <Box sx={{ display: "flex", alignItems: "start", gap: 2 }}>
                <Box
                  sx={{
                    minWidth: "24px",
                    height: "24px",
                    borderRadius: "50%",
                    backgroundColor: "#1A535C",
                    color: "#FFF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "12px",
                    fontWeight: 600,
                  }}
                >
                  4
                </Box>
                <Typography sx={{ fontSize: "14px", color: "#444" }}>
                  Mantenha o combo alto para maximizar sua pontuação e termine
                  com a melhor precisão!
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}
