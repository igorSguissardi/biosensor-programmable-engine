import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Checkbox from "@mui/material/Checkbox";
import { CheckCircle, Clock, Target, TrendingUp, Save } from "lucide-react";

// Ícone de voltar
const ArrowBackIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path
      d="M19 12H5M5 12L12 19M5 12L12 5"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

interface Exercise {
  id: number;
  name: string;
  force: string;
  repetitions: string;
  completed: boolean;
}

export default function ResumoSessao() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Dados mockados da sessão
  const sessionData = {
    id: Number(id),
    patientName: "João Silva",
    date: "15/03/2024",
    status: "Sessão Finalizada com Sucesso",
    duration: "45 min",
    exercisesCompleted: "5/8",
    successRate: "87%",
  };

  const [exercises, setExercises] = useState<Exercise[]>([
    {
      id: 1,
      name: "Flexão de Dedos",
      force: "xx%",
      repetitions: "xx/xx",
      completed: true,
    },
    {
      id: 2,
      name: "Extensão de Pulso",
      force: "xx%",
      repetitions: "xx/xx",
      completed: true,
    },
    {
      id: 3,
      name: "Pinça Digital",
      force: "xx%",
      repetitions: "xx/xx",
      completed: false,
    },
    {
      id: 4,
      name: "Rotação de Antebraço",
      force: "xx%",
      repetitions: "xx/xx",
      completed: true,
    },
    {
      id: 5,
      name: "Aperto de Mão",
      force: "xx%",
      repetitions: "xx/xx",
      completed: true,
    },
  ]);

  const [observations, setObservations] = useState("");

  const handleSave = () => {
    console.log("Salvando resumo:", { exercises, observations });
    navigate("/sessoes");
  };

  const handleCancel = () => {
    navigate("/sessoes");
  };

  return (
    <Box sx={{ padding: "32px", backgroundColor: "#F7F7F7", minHeight: "100vh" }}>
      {/* Botão Voltar */}
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate("/sessoes")}
        sx={{
          color: "#7F8C8D",
          fontFamily: "Roboto, sans-serif",
          textTransform: "none",
          marginBottom: "16px",
          padding: "8px 16px",
          "&:hover": {
            backgroundColor: "rgba(127, 140, 141, 0.1)",
          },
        }}
      >
        Voltar
      </Button>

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
          Resumo da Sessão
        </Typography>
        <Typography
          variant="body2"
          sx={{
            fontFamily: "Roboto, sans-serif",
            color: "#7F8C8D",
            fontSize: "14px",
          }}
        >
          {sessionData.status}
        </Typography>
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", gap: "24px" }}>
        {/* Cards de Resumo */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
            gap: "24px",
          }}
        >
          {/* Card 1 - Duração Total */}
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
            <Box sx={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <Clock size={48} color="#4ECDC4" />
              <Box>
                <Typography
                  variant="body2"
                  sx={{
                    fontFamily: "Roboto, sans-serif",
                    color: "#7F8C8D",
                    fontSize: "14px",
                    marginBottom: "4px",
                  }}
                >
                  Duração Total
                </Typography>
                <Typography
                  variant="h5"
                  sx={{
                    fontFamily: "Montserrat, sans-serif",
                    color: "#2C3E50",
                    fontWeight: 600,
                    fontSize: "24px",
                  }}
                >
                  {sessionData.duration}
                </Typography>
              </Box>
            </Box>
          </Paper>

          {/* Card 2 - Exercícios */}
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
            <Box sx={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <Target size={48} color="#4ECDC4" />
              <Box>
                <Typography
                  variant="body2"
                  sx={{
                    fontFamily: "Roboto, sans-serif",
                    color: "#7F8C8D",
                    fontSize: "14px",
                    marginBottom: "4px",
                  }}
                >
                  Exercícios
                </Typography>
                <Typography
                  variant="h5"
                  sx={{
                    fontFamily: "Montserrat, sans-serif",
                    color: "#2C3E50",
                    fontWeight: 600,
                    fontSize: "24px",
                  }}
                >
                  {sessionData.exercisesCompleted}
                </Typography>
              </Box>
            </Box>
          </Paper>

          {/* Card 3 - Taxa de Sucesso */}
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
            <Box sx={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <TrendingUp size={48} color="#4ECDC4" />
              <Box>
                <Typography
                  variant="body2"
                  sx={{
                    fontFamily: "Roboto, sans-serif",
                    color: "#7F8C8D",
                    fontSize: "14px",
                    marginBottom: "4px",
                  }}
                >
                  Taxa de Sucesso
                </Typography>
                <Typography
                  variant="h5"
                  sx={{
                    fontFamily: "Montserrat, sans-serif",
                    color: "#2C3E50",
                    fontWeight: 600,
                    fontSize: "24px",
                  }}
                >
                  {sessionData.successRate}
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Box>

        {/* Seção Exercícios Realizados */}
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
            variant="h6"
            sx={{
              fontFamily: "Montserrat, sans-serif",
              color: "#2C3E50",
              fontWeight: 600,
              fontSize: "18px",
              marginBottom: "24px",
            }}
          >
            Exercícios Realizados
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {exercises.map((exercise) => (
              <Paper
                key={exercise.id}
                elevation={0}
                sx={{
                  padding: "20px",
                  backgroundColor: "#F7F7F7",
                  borderRadius: "8px",
                  border: "1px solid #E8E8E8",
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <Checkbox
                    checked={exercise.completed}
                    disabled
                    sx={{
                      color: "#E8E8E8",
                      "&.Mui-checked": {
                        color: "#4ECDC4",
                      },
                      "&.Mui-disabled": {
                        color: exercise.completed ? "#4ECDC4" : "#E8E8E8",
                      },
                    }}
                  />
                  <CheckCircle size={32} color="#4ECDC4" />
                  <Box sx={{ flex: 1 }}>
                    <Typography
                      variant="body1"
                      sx={{
                        fontFamily: "Roboto, sans-serif",
                        color: "#2C3E50",
                        fontWeight: 500,
                        fontSize: "16px",
                        marginBottom: "4px",
                      }}
                    >
                      {exercise.name}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        fontFamily: "Roboto, sans-serif",
                        color: "#7F8C8D",
                        fontSize: "14px",
                      }}
                    >
                      Força: {exercise.force} Repetições: {exercise.repetitions}
                    </Typography>
                  </Box>
                </Box>
              </Paper>
            ))}
          </Box>
        </Paper>

        {/* Seção Observações do Terapeuta */}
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
            variant="h6"
            sx={{
              fontFamily: "Montserrat, sans-serif",
              color: "#2C3E50",
              fontWeight: 600,
              fontSize: "18px",
              marginBottom: "8px",
            }}
          >
            Observações do Terapeuta
          </Typography>
          <Typography
            variant="body2"
            sx={{
              fontFamily: "Roboto, sans-serif",
              color: "#7F8C8D",
              fontSize: "14px",
              marginBottom: "16px",
            }}
          >
            Registre suas observações sobre o paciente...
          </Typography>

          <TextField
            fullWidth
            multiline
            rows={6}
            placeholder="Digite suas observações aqui..."
            value={observations}
            onChange={(e) => setObservations(e.target.value)}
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
        </Paper>

        {/* Botões de Ação */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "16px",
            marginTop: "8px",
          }}
        >
          <Button
            variant="outlined"
            onClick={handleCancel}
            sx={{
              color: "#7F8C8D",
              borderColor: "#E8E8E8",
              fontFamily: "Roboto, sans-serif",
              fontWeight: 500,
              textTransform: "none",
              padding: "10px 32px",
              fontSize: "14px",
              borderRadius: "8px",
              "&:hover": {
                borderColor: "#7F8C8D",
                backgroundColor: "rgba(127, 140, 141, 0.05)",
              },
            }}
          >
            Cancelar
          </Button>

          <Button
            variant="contained"
            onClick={handleSave}
            sx={{
              backgroundColor: "#7F8C8D",
              color: "#FFFFFF",
              fontFamily: "Roboto, sans-serif",
              fontWeight: 500,
              textTransform: "none",
              padding: "10px 32px",
              fontSize: "14px",
              borderRadius: "8px",
              boxShadow: "0 2px 4px rgba(127, 140, 141, 0.2)",
              "&:hover": {
                backgroundColor: "#6C7A7B",
                boxShadow: "0 4px 8px rgba(127, 140, 141, 0.3)",
              },
            }}
          >
            Salvar Resumo
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
