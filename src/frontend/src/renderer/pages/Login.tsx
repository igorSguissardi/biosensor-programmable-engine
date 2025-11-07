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

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validações
    if (!email || !password) {
      setError("Por favor, preencha todos os campos");
      return;
    }

    setLoading(true);

    try {
      await login({ email, password });

      // Redirecionar para o dashboard após login bem-sucedido
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.message || "Erro ao fazer login. Verifique suas credenciais.");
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
            src="https://api.builder.io/api/v1/image/assets/TEMP/ebd56a5abc619b9bd9e9dee94cc3d78af0fcec85?width=3090"
            alt="Instituto Central do Hospital das Clínicas da FMUSP"
            className="absolute inset-0 w-full h-full object-cover"
          />
        </div>

        {/* Right Side - Login Form */}
        <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 lg:px-10 bg-white">
          <div className="w-full max-w-[330px] flex flex-col items-center gap-7">
            {/* Logo */}
            <img
              src="https://api.builder.io/api/v1/image/assets/TEMP/c0aafc3a5e781f9aa45538a8cd06eae5ca8af532?width=348"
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

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="w-full flex flex-col gap-7">
              {/* Email Input */}
              <TextField
                label="E-mail"
                placeholder="terapeuta@example.com"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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

              {/* Password Input */}
              <TextField
                label="Senha"
                placeholder="*********"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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

              {/* Sign Up Link */}
              <div className="flex items-start gap-1 w-full">
                <span className="font-roboto text-base leading-6 tracking-[0.15px] text-text-secondary">
                  Novo usuário?
                </span>
                <Link
                  href="/register"
                  underline="hover"
                  sx={{
                    fontSize: "16px",
                    lineHeight: "24px",
                    letterSpacing: "0.15px",
                    fontFamily: "Roboto",
                  }}
                >
                  Cadastre-se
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
                  "ENTRAR"
                )}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </ThemeProvider>
  );
}
