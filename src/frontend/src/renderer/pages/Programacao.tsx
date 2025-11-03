import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Slider from "@mui/material/Slider";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardHeader from "@mui/material/CardHeader";
import Chip from "@mui/material/Chip";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AddIcon from "@mui/icons-material/Add";
import SaveIcon from "@mui/icons-material/Save";
import DeleteIcon from "@mui/icons-material/Delete";
import PanToolIcon from "@mui/icons-material/PanTool";

const graspPatterns = [
  { id: 1, name: "Pinça Polpa-Polpa", icon: "👌", description: "Polegar e indicador" },
  { id: 2, name: "Pinça Trípode", icon: "🤏", description: "Três dedos" },
  { id: 3, name: "Preensão Palmar", icon: "✊", description: "Toda a mão" },
  { id: 4, name: "Preensão Lateral", icon: "👍", description: "Lateral do polegar" },
  { id: 5, name: "Gancho", icon: "🪝", description: "Dedos flexionados" },
  { id: 6, name: "Extensão", icon: "🖐️", description: "Abertura completa" },
];

interface Exercise {
  id: number;
  pattern: (typeof graspPatterns)[0];
  force: number;
  duration: number;
  repetitions: number;
}

export default function ExerciseProgramming() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [selectedPattern, setSelectedPattern] = useState<(typeof graspPatterns)[0] | null>(null);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [force, setForce] = useState(50);
  const [duration, setDuration] = useState("10");
  const [repetitions, setRepetitions] = useState("3");

  const addExercise = () => {
    if (!selectedPattern) {
      return;
    }

    const newExercise: Exercise = {
      id: Date.now(),
      pattern: selectedPattern,
      force,
      duration: parseInt(duration),
      repetitions: parseInt(repetitions),
    };

    setExercises([...exercises, newExercise]);
    setSelectedPattern(null);
  };

  const removeExercise = (id: number) => {
    setExercises(exercises.filter((ex) => ex.id !== id));
  };

  const saveProgram = () => {
    navigate(`/pacientes/${id}`);
  };

  return (
    <Box sx={{ minHeight: "100vh", backgroundColor: "#FAFAFA", pt: 2, pb: 4 }}>
      {/* Header */}
      <Box sx={{ px: 4, mb: 4 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
          <Button
            variant="text"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate(`/pacientes/${id}`)}
            sx={{
              color: "#1A535C",
              "&:hover": {
                backgroundColor: "rgba(26, 83, 92, 0.08)",
              },
            }}
          >
            Voltar
          </Button>
        </Box>

        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <Box>
            <Typography
              variant="h4"
              sx={{
                fontFamily: "Montserrat, sans-serif",
                fontWeight: 700,
                color: "#1A1A1A",
                mb: 0.5,
              }}
            >
              Programação de Exercícios
            </Typography>
            <Typography
              variant="body1"
              sx={{
                color: "#666",
                fontFamily: "Roboto, sans-serif",
              }}
            >
              Crie uma sequência personalizada de exercícios
            </Typography>
          </Box>

          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            onClick={saveProgram}
            sx={{
              backgroundColor: "#1A535C",
              color: "#FFF",
              fontFamily: "Roboto, sans-serif",
              fontWeight: 500,
              textTransform: "none",
              fontSize: "15px",
              padding: "10px 24px",
              borderRadius: "8px",
              boxShadow: "0 2px 4px rgba(26, 83, 92, 0.2)",
              "&:hover": {
                backgroundColor: "#215761",
                boxShadow: "0 4px 8px rgba(26, 83, 92, 0.3)",
              },
            }}
          >
            Salvar Programa
          </Button>
        </Box>
      </Box>

      {/* Main Content - 2 Column Layout */}
      <Box
        sx={{
          px: 4,
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "1fr 1fr" },
          gap: 3,
          alignItems: "start",
        }}
      >
        {/* Left Column - Patterns and Parameters */}
        <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
          {/* Grip Patterns Card */}
          <Card
            sx={{
              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
              border: "1px solid #E8E8E8",
              borderRadius: "12px",
            }}
          >
            <CardHeader
              avatar={
                <Box
                  sx={{
                    color: "#1A535C",
                    display: "flex",
                    alignItems: "center",
                    fontSize: "24px",
                  }}
                >
                  ✋
                </Box>
              }
              title={
                <Typography
                  sx={{
                    fontFamily: "Inter, sans-serif",
                    fontSize: "18px",
                    fontWeight: 600,
                    color: "#1A1A1A",
                  }}
                >
                  Padrões de Preensão SHAP
                </Typography>
              }
              subheader={
                <Typography
                  sx={{
                    color: "#666",
                    fontFamily: "Roboto, sans-serif",
                    fontSize: "14px",
                  }}
                >
                  Selecione o padrão que deseja trabalhar
                </Typography>
              }
            />
            <CardContent>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 2,
                }}
              >
                {graspPatterns.map((pattern) => (
                  <Box
                    key={pattern.id}
                    onClick={() => setSelectedPattern(pattern)}
                    sx={{
                      p: 2.5,
                      border: "2px solid",
                      borderColor:
                        selectedPattern?.id === pattern.id ? "#1A535C" : "#E8E8E8",
                      backgroundColor:
                        selectedPattern?.id === pattern.id ? "#E8F4F5" : "#FFF",
                      borderRadius: "10px",
                      cursor: "pointer",
                      transition: "all 0.2s ease",
                      "&:hover": {
                        borderColor: "#1A535C",
                        transform: "translateY(-2px)",
                        boxShadow: "0 4px 12px rgba(26, 83, 92, 0.15)",
                      },
                    }}
                  >
                    <Typography sx={{ fontSize: "28px", mb: 1 }}>
                      {pattern.icon}
                    </Typography>
                    <Typography
                      sx={{
                        fontFamily: "Inter, sans-serif",
                        fontSize: "13px",
                        fontWeight: 600,
                        color: "#1A1A1A",
                        mb: 0.5,
                      }}
                    >
                      {pattern.name}
                    </Typography>
                    <Typography
                      sx={{
                        fontFamily: "Roboto, sans-serif",
                        fontSize: "12px",
                        color: "#999",
                      }}
                    >
                      {pattern.description}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>

          {/* Exercise Parameters Card */}
          <Card
            sx={{
              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
              border: "1px solid #E8E8E8",
              borderRadius: "12px",
            }}
          >
            <CardHeader
              avatar={
                <Box sx={{ color: "#4ECDC4", fontSize: "24px" }}>
                  ✊
                </Box>
              }
              title={
                <Typography
                  sx={{
                    fontFamily: "Inter, sans-serif",
                    fontSize: "18px",
                    fontWeight: 600,
                    color: "#1A1A1A",
                  }}
                >
                  Parâmetros do Exercício
                </Typography>
              }
              subheader={
                <Typography
                  sx={{
                    color: "#666",
                    fontFamily: "Roboto, sans-serif",
                    fontSize: "14px",
                  }}
                >
                  Configure força, tempo e repetições
                </Typography>
              }
            />
            <CardContent sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
              {/* Force Slider */}
              <Box>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 2,
                  }}
                >
                  <Typography
                    sx={{
                      fontFamily: "Roboto, sans-serif",
                      fontSize: "14px",
                      fontWeight: 500,
                      color: "#1A1A1A",
                    }}
                  >
                    Força Alvo
                  </Typography>
                  <Chip
                    label={`${force}%`}
                    variant="outlined"
                    size="small"
                    sx={{
                      fontFamily: "Roboto, sans-serif",
                      fontWeight: 600,
                      color: "#1A535C",
                      borderColor: "#1A535C",
                    }}
                  />
                </Box>
                <Slider
                  value={force}
                  onChange={(_, value) => setForce(value as number)}
                  min={0}
                  max={100}
                  step={5}
                  valueLabelDisplay="off"
                  sx={{
                    color: "#1A535C",
                    "& .MuiSlider-thumb": {
                      width: 20,
                      height: 20,
                      backgroundColor: "#1A535C",
                      boxShadow: "0 2px 4px rgba(26, 83, 92, 0.3)",
                      "&:hover": {
                        boxShadow: "0 4px 8px rgba(26, 83, 92, 0.4)",
                      },
                    },
                    "& .MuiSlider-track": {
                      backgroundColor: "#1A535C",
                    },
                    "& .MuiSlider-rail": {
                      backgroundColor: "#E8E8E8",
                    },
                  }}
                />
              </Box>

              {/* Duration and Repetitions */}
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
                <TextField
                  label="Duração (segundos)"
                  type="number"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  inputProps={{ min: 5, max: 60 }}
                  variant="outlined"
                  fullWidth
                  size="small"
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      fontFamily: "Roboto, sans-serif",
                      "& fieldset": {
                        borderColor: "#E8E8E8",
                      },
                      "&:hover fieldset": {
                        borderColor: "#1A535C",
                      },
                    },
                  }}
                />
                <TextField
                  label="Repetições"
                  type="number"
                  value={repetitions}
                  onChange={(e) => setRepetitions(e.target.value)}
                  inputProps={{ min: 1, max: 20 }}
                  variant="outlined"
                  fullWidth
                  size="small"
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      fontFamily: "Roboto, sans-serif",
                      "& fieldset": {
                        borderColor: "#E8E8E8",
                      },
                      "&:hover fieldset": {
                        borderColor: "#1A535C",
                      },
                    },
                  }}
                />
              </Box>

              {/* Add to Sequence Button */}
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={addExercise}
                disabled={!selectedPattern}
                fullWidth
                sx={{
                  backgroundColor: "#1A535C",
                  color: "#FFF",
                  fontFamily: "Roboto, sans-serif",
                  fontSize: "15px",
                  fontWeight: 500,
                  textTransform: "none",
                  padding: "12px 24px",
                  borderRadius: "8px",
                  boxShadow: "0 2px 4px rgba(26, 83, 92, 0.2)",
                  "&:hover": {
                    backgroundColor: "#215761",
                    boxShadow: "0 4px 8px rgba(26, 83, 92, 0.3)",
                  },
                  "&:disabled": {
                    backgroundColor: "#CCC",
                    color: "#999",
                  },
                }}
              >
                Adicionar à Sequência
              </Button>
            </CardContent>
          </Card>
        </Box>

        {/* Right Column - Exercise Sequence */}
        <Card
          sx={{
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
            border: "1px solid #E8E8E8",
            borderRadius: "12px",
            height: "fit-content",
          }}
        >
          <CardHeader
            title={
              <Typography
                sx={{
                  fontFamily: "Inter, sans-serif",
                  fontSize: "18px",
                  fontWeight: 600,
                  color: "#1A1A1A",
                }}
              >
                Sequência de Exercícios
              </Typography>
            }
            subheader={
              <Typography
                sx={{
                  color: "#666",
                  fontFamily: "Roboto, sans-serif",
                  fontSize: "14px",
                }}
              >
                {`${exercises.length} exercício${exercises.length !== 1 ? "s" : ""} programado${exercises.length !== 1 ? "s" : ""}`}
              </Typography>
            }
          />
          <CardContent>
            {exercises.length === 0 ? (
              <Box
                sx={{
                  textAlign: "center",
                  py: 6,
                  color: "#999",
                }}
              >
                <PanToolIcon
                  sx={{
                    fontSize: "48px",
                    mb: 2,
                    opacity: 0.4,
                  }}
                />
                <Typography
                  sx={{
                    fontFamily: "Roboto, sans-serif",
                    fontSize: "14px",
                    color: "#999",
                    mb: 0.5,
                  }}
                >
                  Nenhum exercício adicionado
                </Typography>
                <Typography
                  sx={{
                    fontFamily: "Roboto, sans-serif",
                    fontSize: "12px",
                    color: "#CCC",
                  }}
                >
                  Selecione um padrão e configure os parâmetros
                </Typography>
              </Box>
            ) : (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {exercises.map((exercise, idx) => (
                  <Box
                    key={exercise.id}
                    sx={{
                      p: 2.5,
                      border: "2px solid",
                      borderColor: "#E8E8E8",
                      borderRadius: "10px",
                      backgroundColor: "#FAFAFA",
                      transition: "all 0.2s ease",
                      "&:hover": {
                        borderColor: "#1A535C",
                        backgroundColor: "#FFF",
                      },
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "flex-start",
                        justifyContent: "space-between",
                        mb: 2,
                      }}
                    >
                      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                        <Box
                          sx={{
                            width: 40,
                            height: 40,
                            borderRadius: "50%",
                            backgroundColor: "#1A535C",
                            color: "#FFF",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontFamily: "Roboto, sans-serif",
                            fontWeight: 600,
                            fontSize: "16px",
                          }}
                        >
                          {idx + 1}
                        </Box>
                        <Box>
                          <Typography
                            sx={{
                              fontFamily: "Inter, sans-serif",
                              fontSize: "14px",
                              fontWeight: 600,
                              color: "#1A1A1A",
                            }}
                          >
                            {exercise.pattern.name}
                          </Typography>
                          <Typography
                            sx={{
                              fontFamily: "Roboto, sans-serif",
                              fontSize: "12px",
                              color: "#999",
                            }}
                          >
                            {exercise.pattern.description}
                          </Typography>
                        </Box>
                      </Box>
                      <Button
                        variant="text"
                        size="small"
                        startIcon={<DeleteIcon />}
                        onClick={() => removeExercise(exercise.id)}
                        sx={{
                          color: "#C23400",
                          fontFamily: "Roboto, sans-serif",
                          fontSize: "12px",
                          textTransform: "none",
                          "&:hover": {
                            backgroundColor: "rgba(194, 52, 0, 0.08)",
                          },
                        }}
                      >
                        Remover
                      </Button>
                    </Box>

                    {/* Exercise Details Grid */}
                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr 1fr",
                        gap: 1,
                      }}
                    >
                      <Box
                        sx={{
                          backgroundColor: "#EEE",
                          p: 1.5,
                          borderRadius: "6px",
                          textAlign: "center",
                        }}
                      >
                        <Typography
                          sx={{
                            fontFamily: "Roboto, sans-serif",
                            fontSize: "11px",
                            color: "#666",
                            mb: 0.5,
                          }}
                        >
                          Força
                        </Typography>
                        <Typography
                          sx={{
                            fontFamily: "Inter, sans-serif",
                            fontSize: "16px",
                            fontWeight: 600,
                            color: "#1A1A1A",
                          }}
                        >
                          {exercise.force}%
                        </Typography>
                      </Box>
                      <Box
                        sx={{
                          backgroundColor: "#EEE",
                          p: 1.5,
                          borderRadius: "6px",
                          textAlign: "center",
                        }}
                      >
                        <Typography
                          sx={{
                            fontFamily: "Roboto, sans-serif",
                            fontSize: "11px",
                            color: "#666",
                            mb: 0.5,
                          }}
                        >
                          Tempo
                        </Typography>
                        <Typography
                          sx={{
                            fontFamily: "Inter, sans-serif",
                            fontSize: "16px",
                            fontWeight: 600,
                            color: "#1A1A1A",
                          }}
                        >
                          {exercise.duration}s
                        </Typography>
                      </Box>
                      <Box
                        sx={{
                          backgroundColor: "#EEE",
                          p: 1.5,
                          borderRadius: "6px",
                          textAlign: "center",
                        }}
                      >
                        <Typography
                          sx={{
                            fontFamily: "Roboto, sans-serif",
                            fontSize: "11px",
                            color: "#666",
                            mb: 0.5,
                          }}
                        >
                          Reps
                        </Typography>
                        <Typography
                          sx={{
                            fontFamily: "Inter, sans-serif",
                            fontSize: "16px",
                            fontWeight: 600,
                            color: "#1A1A1A",
                          }}
                        >
                          {exercise.repetitions}x
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                ))}
              </Box>
            )}
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}
