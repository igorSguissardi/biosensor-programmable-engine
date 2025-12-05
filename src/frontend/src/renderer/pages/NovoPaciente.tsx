import { useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import { Alert, CircularProgress, Snackbar } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { patientsService } from "../services/patientsService";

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

type TPatientFormData = {
  // Dados Pessoais
  nomeCompleto: string;
  dataNascimento: string;
  cpf: string;
  telefone: string;
  email: string;
  endereco: string;

  // Informações de Trabalho
  profissao: string;
  empresa: string;
  atividadesTrabalho: string;

  // Atividades e Condições
  atividadesDiarias: string;
  condicoesMedicas: string;
  observacoes: string;
}

export default function NovoPaciente() {
  const navigate = useNavigate();

  // Estados do formulário
  const [formData, setFormData] = useState({
    // Dados Pessoais
    nomeCompleto: "",
    dataNascimento: "",
    cpf: "",
    telefone: "",
    email: "",
    endereco: "",

    // Informações de Trabalho
    profissao: "",
    empresa: "",
    atividadesTrabalho: "",

    // Atividades e Condições
    atividadesDiarias: "",
    condicoesMedicas: "",
    observacoes: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (field: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [field]: event.target.value,
    });
    setError(""); // Limpar erro ao digitar
  };

  const [fieldErrors, setFieldErrors] = useState<Record<string, boolean>>({});

  const validateFormData = (data: TPatientFormData): Record<string, string> => {
    const errors: Record<string, string> = {};

    // Nome completo - obrigatório
    if (!data.nomeCompleto.trim()) {
      errors.nomeCompleto = "Nome completo é obrigatório";
    }

    // CPF - validação de formato
    if (data.cpf == "" && !/^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(data.cpf) && !/^\d{11}$/.test(data.cpf)) {
      errors.cpf = "CPF inválido";
    }

    // Email - validação de formato
    if (data.email == "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      errors.email = "Email inválido";
    }

    // Telefone - validação de formato
    if (data.telefone == "" && !/^\(\d{2}\)\s?\d{4,5}-\d{4}$/.test(data.telefone) && !/^\d{10,11}$/.test(data.telefone)) {
      errors.telefone = "Telefone inválido";
    }

    // Data de nascimento - validação
    if (data.dataNascimento != "") {
      const birthDate = new Date(data.dataNascimento);
      const today = new Date();
      if (birthDate > today) {
        errors.dataNascimento = "Data de nascimento não pode ser futura";
      }
    } else {
      errors.dataNascimento = "Data de nascimento é obrigatória";
    }

    if(data.endereco.trim() === "") {
      errors.endereco = "Endereço é obrigatório";
    }

    return errors;
  };

  const getTextFieldSx = (fieldName: string) => ({
    "& .MuiOutlinedInput-root": {
      fontFamily: "Roboto, sans-serif",
      fontSize: "14px",
      "& fieldset": {
        borderColor: fieldErrors[fieldName] ? "#d32f2f" : "#E8E8E8",
        borderWidth: fieldErrors[fieldName] ? "2px" : "1px",
      },
      "&:hover fieldset": {
        borderColor: fieldErrors[fieldName] ? "#d32f2f" : "#1A535C",
      },
      "&.Mui-focused fieldset": {
        borderColor: fieldErrors[fieldName] ? "#d32f2f" : "#1A535C",
      },
    },
  });

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    // Validação
    const errors = validateFormData(formData);
    if (Object.keys(errors).length > 0) {
      setError(errors[Object.keys(errors)[0]]);
      const newFieldErrors: Record<string, boolean> = {};
      Object.keys(errors).forEach((field) => {
        newFieldErrors[field] = true;
      });
      setFieldErrors(newFieldErrors);
      return;
    } else {
      setFieldErrors({});
    }

    setLoading(true);

    try {
      await patientsService.createPatient({
        fullName: formData.nomeCompleto,
        birthDate: formData.dataNascimento || undefined,
        cpf: formData.cpf || undefined,
        email: formData.email || undefined,
        phone: formData.telefone || undefined,
        address: formData.endereco || undefined,
        occupation: formData.profissao || undefined,
        workActivities: formData.atividadesTrabalho || undefined,
        dailyActivities: formData.atividadesDiarias || undefined,
        medicalConditions: formData.condicoesMedicas || undefined,
        notes: formData.observacoes || undefined,
      });

      setSuccess("Paciente cadastrado com sucesso!");

      // Redirecionar após 2 segundos
      setTimeout(() => {
        navigate("/pacientes");
      }, 2000);
    } catch (err: any) {
      setError(err.message || "Erro ao cadastrar paciente");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate("/pacientes");
  };

  return (
    <Box sx={{ padding: "32px", backgroundColor: "#F7F7F7", minHeight: "100vh" }}>
      {/* Snackbar para mensagens de sucesso */}
      <Snackbar
        open={!!success}
        autoHideDuration={6000}
        onClose={() => setSuccess("")}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert onClose={() => setSuccess("")} severity="success" sx={{ width: "100%" }}>
          {success}
        </Alert>
      </Snackbar>

      {/* Mensagem de erro */}
      {error && (
        <Alert severity="error" sx={{ marginBottom: "24px" }}>
          {error}
        </Alert>
      )}

      {/* Botão Voltar */}
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate("/pacientes")}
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
          Novo Paciente
        </Typography>
        <Typography
          variant="body2"
          sx={{
            fontFamily: "Roboto, sans-serif",
            color: "#7F8C8D",
            fontSize: "14px",
          }}
        >
          Cadastre as informações do Paciente
        </Typography>
      </Box>

      {/* Formulário */}
      <form onSubmit={handleSubmit}>
        <Box sx={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          {/* Seção 1: Dados Pessoais */}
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
              Dados Pessoais
            </Typography>

            <Box sx={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              {/* Linha 1: Nome e Data de Nascimento */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                  gap: "20px",
                }}
              >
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
                    Nome Completo <sup style={{color: "red"}}>*</sup>
                  </Typography>
                  <TextField
                    fullWidth
                    placeholder="Nome"
                    value={formData.nomeCompleto}
                    onChange={handleChange("nomeCompleto")}
                    required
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
                    Data de Nascimento <sup style={{color: "red"}}>*</sup>
                  </Typography>
                  <TextField
                    fullWidth
                    type="date"
                    value={formData.dataNascimento}
                    onChange={handleChange("dataNascimento")}
                    InputLabelProps={{
                      shrink: true,
                    }}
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

              {/* Linha 2: CPF e Telefone */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                  gap: "20px",
                }}
              >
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
                    CPF (Apenas números) <sup style={{color: "red"}}>*</sup>
                  </Typography>
                  <TextField
                    fullWidth
                    placeholder="000.000.000-00"
                    value={formData.cpf}
                    onChange={handleChange("cpf")}
                    required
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
                    Telefone <sup style={{color: "red"}}>*</sup>
                  </Typography>
                  <TextField
                    fullWidth
                    placeholder="(00) 00000-0000"
                    value={formData.telefone}
                    onChange={handleChange("telefone")}
                    required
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

              {/* Linha 3: Email */}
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
                  Email <sup style={{color: "red"}}>*</sup>
                </Typography>
                <TextField
                  fullWidth
                  type="email"
                  placeholder="email@gmail.com"
                  value={formData.email}
                  onChange={handleChange("email")}
                  required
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

              {/* Linha 4: Endereço */}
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
                  Endereço <sup style={{color: "red"}}>*</sup>
                </Typography>
                <TextField
                  fullWidth
                  placeholder="Rua, Bairro, Número"
                  value={formData.endereco}
                  onChange={handleChange("endereco")}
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

          {/* Seção 2: Informações de Trabalho */}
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
              Informações de Trabalho
            </Typography>

            <Box sx={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              {/* Linha 1: Profissão e Empresa */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                  gap: "20px",
                }}
              >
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
                    Profissão
                  </Typography>
                  <TextField
                    fullWidth
                    placeholder="Profissão"
                    value={formData.profissao}
                    onChange={handleChange("profissao")}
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
                    Empresa / Local de Trabalho
                  </Typography>
                  <TextField
                    fullWidth
                    placeholder="Empresa"
                    value={formData.empresa}
                    onChange={handleChange("empresa")}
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

              {/* Linha 2: Atividades Realizadas no Trabalho */}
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
                  Atividades Realizadas no Trabalho
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  placeholder="Atividades..."
                  value={formData.atividadesTrabalho}
                  onChange={handleChange("atividadesTrabalho")}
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

          {/* Seção 3: Atividades e Condições */}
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
              Atividades e Condições
            </Typography>

            <Box sx={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              {/* Atividades Diárias */}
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
                  Atividades Diárias
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  placeholder="Atividades..."
                  value={formData.atividadesDiarias}
                  onChange={handleChange("atividadesDiarias")}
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

              {/* Condições Médicas */}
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
                  Condições Médicas
                </Typography>
                <TextField
                  fullWidth
                  placeholder="Ex: Fibromialgia"
                  value={formData.condicoesMedicas}
                  onChange={handleChange("condicoesMedicas")}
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

              {/* Observações Gerais */}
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
                  Observações Gerais
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  placeholder="Informações Adicionais..."
                  value={formData.observacoes}
                  onChange={handleChange("observacoes")}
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
              type="submit"
              variant="contained"
              disabled={loading}
              sx={{
                backgroundColor: "#1A535C",
                color: "#FFFFFF",
                fontFamily: "Roboto, sans-serif",
                fontWeight: 500,
                textTransform: "none",
                padding: "10px 32px",
                fontSize: "14px",
                borderRadius: "8px",
                boxShadow: "0 2px 4px rgba(26, 83, 92, 0.2)",
                "&:hover": {
                  backgroundColor: "#215761",
                  boxShadow: "0 4px 8px rgba(26, 83, 92, 0.3)",
                },
                "&:disabled": {
                  backgroundColor: "#ccc",
                },
              }}
            >
              {loading ? <CircularProgress size={24} sx={{ color: "white" }} /> : "Salvar Paciente"}
            </Button>
          </Box>
        </Box>
      </form>
    </Box>
  );
}
