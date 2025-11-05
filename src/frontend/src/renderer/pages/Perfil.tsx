import { useState, useEffect } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Avatar from "@mui/material/Avatar";
import IconButton from "@mui/material/IconButton";
import { Alert, CircularProgress, Snackbar } from "@mui/material";
import { useAuth } from "../hooks/useAuth";
import { usersService } from "../services/usersService";

// Ícone de câmera/foto
const CameraIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path
      d="M23 19C23 19.5304 22.7893 20.0391 22.4142 20.4142C22.0391 20.7893 21.5304 21 21 21H3C2.46957 21 1.96086 20.7893 1.58579 20.4142C1.21071 20.0391 1 19.5304 1 19V8C1 7.46957 1.21071 6.96086 1.58579 6.58579C1.96086 6.21071 2.46957 6 3 6H7L9 3H15L17 6H21C21.5304 6 22.0391 6.21071 22.4142 6.58579C22.7893 6.96086 23 7.46957 23 8V19Z"
      stroke="#7F8C8D"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12 17C14.2091 17 16 15.2091 16 13C16 10.7909 14.2091 9 12 9C9.79086 9 8 10.7909 8 13C8 15.2091 9.79086 17 12 17Z"
      stroke="#7F8C8D"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default function Perfil() {
  const { user, refreshUser } = useAuth();

  // Estados do formulário
  const [profileData, setProfileData] = useState({
    telefone: "",
    especializacao: "",
    registroOcupacional: "",
  });

  const [securityData, setSecurityData] = useState({
    senhaAtual: "",
    novaSenha: "",
    confirmarNovaSenha: "",
  });

  const [loading, setLoading] = useState(false);
  const [loadingPassword, setLoadingPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Carregar dados do usuário ao montar o componente
  useEffect(() => {
    if (user) {
      setProfileData({
        telefone: user.phone || "",
        especializacao: user.specialty || "",
        registroOcupacional: user.registryNumber || "",
      });
    }
  }, [user]);

  const handleProfileChange = (field: string) => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setProfileData({
      ...profileData,
      [field]: event.target.value,
    });
  };

  const handleSecurityChange = (field: string) => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setSecurityData({
      ...securityData,
      [field]: event.target.value,
    });
  };

  const handleSaveProfile = async () => {
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      await usersService.updateProfile({
        phone: profileData.telefone || undefined,
        specialty: profileData.especializacao || undefined,
        registryNumber: profileData.registroOcupacional || undefined,
      });

      // Atualizar dados do usuário no contexto
      await refreshUser();

      setSuccess("Perfil atualizado com sucesso!");
    } catch (err: any) {
      setError(err.message || "Erro ao atualizar perfil");
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    setError("");
    setSuccess("");

    // Validações
    if (!securityData.senhaAtual || !securityData.novaSenha || !securityData.confirmarNovaSenha) {
      setError("Por favor, preencha todos os campos de senha");
      return;
    }

    if (securityData.novaSenha !== securityData.confirmarNovaSenha) {
      setError("As senhas não coincidem");
      return;
    }

    if (securityData.novaSenha.length < 6) {
      setError("A nova senha deve ter pelo menos 6 caracteres");
      return;
    }

    setLoadingPassword(true);

    try {
      await usersService.changePassword(securityData.senhaAtual, securityData.novaSenha);

      setSuccess("Senha alterada com sucesso!");

      // Limpar campos de senha
      setSecurityData({
        senhaAtual: "",
        novaSenha: "",
        confirmarNovaSenha: "",
      });
    } catch (err: any) {
      setError(err.message || "Erro ao alterar senha");
    } finally {
      setLoadingPassword(false);
    }
  };

  const handlePhotoChange = () => {
    console.log("Alterar foto");
    // Aqui você abriria um file picker
  };

  // Pega as iniciais do nome
  const getInitials = () => {
    if (!user?.name) return "??";
    const names = user.name.split(" ");
    if (names.length === 1) {
      return names[0].charAt(0).toUpperCase();
    }
    return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
  };

  if (!user) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
        <CircularProgress />
      </Box>
    );
  }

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

      {/* Snackbar para mensagens de erro */}
      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={() => setError("")}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert onClose={() => setError("")} severity="error" sx={{ width: "100%" }}>
          {error}
        </Alert>
      </Snackbar>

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
          Meu Perfil
        </Typography>
        <Typography
          variant="body2"
          sx={{
            fontFamily: "Roboto, sans-serif",
            color: "#7F8C8D",
            fontSize: "14px",
          }}
        >
          Gerencie suas informações pessoais e configurações de segurança
        </Typography>
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", gap: "24px" }}>
        {/* Seção 1: Foto de Perfil */}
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
            Foto de Perfil
          </Typography>

          <Box sx={{ display: "flex", alignItems: "center", gap: "24px" }}>
            <Avatar
              sx={{
                width: 100,
                height: 100,
                backgroundColor: "#E8F5F4",
                color: "#1A535C",
                fontFamily: "Montserrat, sans-serif",
                fontSize: "32px",
                fontWeight: 600,
              }}
            >
              {getInitials()}
            </Avatar>

            <Button
              variant="outlined"
              startIcon={<CameraIcon />}
              onClick={handlePhotoChange}
              sx={{
                color: "#7F8C8D",
                borderColor: "#E8E8E8",
                fontFamily: "Roboto, sans-serif",
                fontWeight: 500,
                textTransform: "none",
                padding: "10px 24px",
                fontSize: "14px",
                borderRadius: "8px",
                "&:hover": {
                  borderColor: "#1A535C",
                  backgroundColor: "rgba(26, 83, 92, 0.05)",
                },
              }}
            >
              Alterar foto
            </Button>
          </Box>
        </Paper>

        {/* Seção 2: Informações Pessoais */}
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
            Informações Pessoais
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            {/* Linha 1: Nome (somente leitura) */}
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
                Nome Completo
              </Typography>
              <TextField
                fullWidth
                value={user.name}
                disabled
                sx={{
                  "& .MuiOutlinedInput-root": {
                    fontFamily: "Roboto, sans-serif",
                    fontSize: "14px",
                    backgroundColor: "#F5F5F5",
                    "& fieldset": {
                      borderColor: "#E8E8E8",
                    },
                  },
                }}
              />
            </Box>

            {/* Linha 2: Email (somente leitura) */}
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
                Email
              </Typography>
              <TextField
                fullWidth
                type="email"
                value={user.email}
                disabled
                sx={{
                  "& .MuiOutlinedInput-root": {
                    fontFamily: "Roboto, sans-serif",
                    fontSize: "14px",
                    backgroundColor: "#F5F5F5",
                    "& fieldset": {
                      borderColor: "#E8E8E8",
                    },
                  },
                }}
              />
            </Box>

            {/* Linha 3: Telefone */}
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
                Telefone
              </Typography>
              <TextField
                fullWidth
                placeholder="(00) 00000-0000"
                value={profileData.telefone}
                onChange={handleProfileChange("telefone")}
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

            {/* Linha 4: Especialização */}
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
                Especialização
              </Typography>
              <TextField
                fullWidth
                placeholder="Terapeuta Ocupacional"
                value={profileData.especializacao}
                onChange={handleProfileChange("especializacao")}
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

            {/* Linha 5: Registro Ocupacional */}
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
                Registro Ocupacional
              </Typography>
              <TextField
                fullWidth
                placeholder="Número do Registro"
                value={profileData.registroOcupacional}
                onChange={handleProfileChange("registroOcupacional")}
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

            {/* Botão Salvar */}
            <Box sx={{ display: "flex", justifyContent: "flex-start", marginTop: "8px" }}>
              <Button
                variant="contained"
                onClick={handleSaveProfile}
                disabled={loading}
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
                  "&:disabled": {
                    backgroundColor: "#ccc",
                  },
                }}
              >
                {loading ? <CircularProgress size={24} sx={{ color: "white" }} /> : "Salvar Alterações"}
              </Button>
            </Box>
          </Box>
        </Paper>

        {/* Seção 3: Segurança */}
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
            Segurança
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            {/* Senha Atual */}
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
                Senha Atual
              </Typography>
              <TextField
                fullWidth
                type="password"
                placeholder="••••••••••"
                value={securityData.senhaAtual}
                onChange={handleSecurityChange("senhaAtual")}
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

            {/* Nova Senha */}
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
                Nova Senha
              </Typography>
              <TextField
                fullWidth
                type="password"
                placeholder="••••••••••••"
                value={securityData.novaSenha}
                onChange={handleSecurityChange("novaSenha")}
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

            {/* Confirmar Nova Senha */}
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
                Confirmar Nova Senha
              </Typography>
              <TextField
                fullWidth
                type="password"
                placeholder="••••••••••••"
                value={securityData.confirmarNovaSenha}
                onChange={handleSecurityChange("confirmarNovaSenha")}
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

            {/* Botão Alterar Senha */}
            <Box sx={{ display: "flex", justifyContent: "flex-start", marginTop: "8px" }}>
              <Button
                variant="contained"
                onClick={handleChangePassword}
                disabled={loadingPassword}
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
                  "&:disabled": {
                    backgroundColor: "#ccc",
                  },
                }}
              >
                {loadingPassword ? <CircularProgress size={24} sx={{ color: "white" }} /> : "Alterar Senha"}
              </Button>
            </Box>
          </Box>
        </Paper>
      </Box>
    </Box>
  );
}
