import { useState } from "react";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Link from "@mui/material/Link";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { Alert, CircularProgress } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const theme = createTheme({
  palette: {
    primary: {
      main: "#1976D2",
    },
  },
  typography: {
    fontFamily: "Roboto, sans-serif",
  },
  components: {
    MuiTextField: {
      defaultProps: {
        variant: "outlined",
        size: "medium",
      },
    },
  },
});

export default function Register() {
  const [formData, setFormData] = useState({
    nome: "",
    email: "",
    registro: "",
    senha: "",
    confirmaSenha: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { register } = useAuth();

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    setError(""); // Limpar erro ao digitar
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validações
    if (!formData.nome || !formData.email || !formData.senha || !formData.confirmaSenha) {
      setError("Por favor, preencha todos os campos obrigatórios");
      return;
    }

    if (formData.senha !== formData.confirmaSenha) {
      setError("As senhas não coincidem");
      return;
    }

    if (formData.senha.length < 6) {
      setError("A senha deve ter pelo menos 6 caracteres");
      return;
    }

    setLoading(true);

    try {
      await register({
        name: formData.nome,
        email: formData.email,
        password: formData.senha,
      });

      // Redirecionar para o dashboard após registro bem-sucedido
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.message || "Erro ao criar conta. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <div className="min-h-screen w-full flex flex-col lg:flex-row">
        {/* Left Side - Image */}
        <div className="relative w-full lg:w-1/2 h-64 lg:h-screen overflow-hidden">
          <img
            src="https://api.builder.io/api/v1/image/assets/TEMP/73b17f97ff51f71323d0f2dcf2f43cedd753fcd0?width=2732"
            alt="Fachada do instituto"
            className="absolute inset-0 w-full h-full object-cover"
          />
        </div>

        {/* Right Side - Registration Form */}
        <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 lg:px-10 bg-white">
          <div className="w-full max-w-[330px] flex flex-col items-center gap-7">
            {/* Logo */}
            <img
              src="https://api.builder.io/api/v1/image/assets/TEMP/3e871cccd8f1d053bcf86025eea0a70174a8adc3?width=348"
              alt="RehabSense Logo"
              className="w-[174px] h-[226px]"
            />

            {/* Subtitle */}
            <h1 className="font-montserrat text-base font-normal leading-5 tracking-[0.14px] text-center text-black">
              Sistema de Reabilitação para Terapeutas
            </h1>

            {/* Error Alert */}
            {error && (
              <Alert severity="error" sx={{ width: "100%" }}>
                {error}
              </Alert>
            )}

            {/* Registration Form */}
            <form onSubmit={handleSubmit} className="w-full flex flex-col gap-7">
              {/* Nome */}
              <TextField
                label="Nome"
                placeholder="Nome"
                value={formData.nome}
                onChange={handleChange("nome")}
                fullWidth
                InputLabelProps={{
                  style: {
                    fontSize: "12px",
                    color: "rgba(0, 0, 0, 0.60)",
                  },
                }}
                InputProps={{
                  style: {
                    fontSize: "16px",
                  },
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    height: "56px",
                    borderRadius: "4px",
                    "& fieldset": {
                      borderColor: "rgba(0, 0, 0, 0.23)",
                    },
                  },
                }}
              />

              {/* Email */}
              <TextField
                label="E-mail"
                placeholder="terapeuta@example.com"
                type="email"
                value={formData.email}
                onChange={handleChange("email")}
                fullWidth
                InputLabelProps={{
                  style: {
                    fontSize: "12px",
                    color: "rgba(0, 0, 0, 0.60)",
                  },
                }}
                InputProps={{
                  style: {
                    fontSize: "16px",
                  },
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    height: "56px",
                    borderRadius: "4px",
                    "& fieldset": {
                      borderColor: "rgba(0, 0, 0, 0.23)",
                    },
                  },
                }}
              />

              {/* Número de Registro */}
              <TextField
                label="Número de Registro"
                placeholder="12345678"
                value={formData.registro}
                onChange={handleChange("registro")}
                fullWidth
                InputLabelProps={{
                  style: {
                    fontSize: "12px",
                    color: "rgba(0, 0, 0, 0.60)",
                  },
                }}
                InputProps={{
                  style: {
                    fontSize: "16px",
                  },
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    height: "56px",
                    borderRadius: "4px",
                    "& fieldset": {
                      borderColor: "rgba(0, 0, 0, 0.23)",
                    },
                  },
                }}
              />

              {/* Senha */}
              <TextField
                label="Senha"
                placeholder="*********"
                type="password"
                value={formData.senha}
                onChange={handleChange("senha")}
                fullWidth
                InputLabelProps={{
                  style: {
                    fontSize: "12px",
                    color: "rgba(0, 0, 0, 0.60)",
                  },
                }}
                InputProps={{
                  style: {
                    fontSize: "16px",
                  },
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    height: "56px",
                    borderRadius: "4px",
                    "& fieldset": {
                      borderColor: "rgba(0, 0, 0, 0.23)",
                    },
                  },
                }}
              />

              {/* Confirmação de Senha */}
              <TextField
                label="Confirmação de Senha"
                placeholder="*********"
                type="password"
                value={formData.confirmaSenha}
                onChange={handleChange("confirmaSenha")}
                fullWidth
                InputLabelProps={{
                  style: {
                    fontSize: "12px",
                    color: "rgba(0, 0, 0, 0.60)",
                  },
                }}
                InputProps={{
                  style: {
                    fontSize: "16px",
                  },
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    height: "56px",
                    borderRadius: "4px",
                    "& fieldset": {
                      borderColor: "rgba(0, 0, 0, 0.23)",
                    },
                  },
                }}
              />

              {/* Login Link */}
              <div className="flex items-start gap-1 w-full">
                <span className="font-roboto text-base leading-6 tracking-[0.15px] text-text-secondary">
                  Tem cadastro?
                </span>
                <Link
                  href="/"
                  underline="hover"
                  sx={{
                    fontSize: "16px",
                    lineHeight: "24px",
                    letterSpacing: "0.15px",
                    fontFamily: "Roboto",
                  }}
                >
                  Entrar na Conta
                </Link>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                variant="contained"
                fullWidth
                size="large"
                disabled={loading}
                sx={{
                  height: "42px",
                  backgroundColor: "#1A535C",
                  borderRadius: "4px",
                  fontSize: "15px",
                  fontWeight: 500,
                  lineHeight: "26px",
                  letterSpacing: "0.46px",
                  textTransform: "uppercase",
                  fontFamily: "Roboto",
                  boxShadow:
                    "0 1px 5px 0 rgba(0, 0, 0, 0.12), 0 2px 2px 0 rgba(0, 0, 0, 0.14), 0 3px 1px -2px rgba(0, 0, 0, 0.20)",
                  "&:hover": {
                    backgroundColor: "#215761",
                  },
                  "&:active": {
                    backgroundColor: "#163e45",
                  },
                  "&:disabled": {
                    backgroundColor: "#ccc",
                  },
                }}
              >
                {loading ? (
                  <CircularProgress size={24} sx={{ color: "white" }} />
                ) : (
                  "Criar Conta"
                )}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </ThemeProvider>
  );
}
