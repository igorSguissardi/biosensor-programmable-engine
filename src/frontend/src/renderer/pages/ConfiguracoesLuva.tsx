import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

export default function ConfiguracoesLuva() {
  return (
    <Box sx={{ padding: "32px" }}>
      <Typography
        variant="h4"
        sx={{
          fontFamily: "Montserrat, sans-serif",
          color: "#1A535C",
          fontWeight: 600,
          marginBottom: "24px",
        }}
      >
        Configurações da Luva
      </Typography>
      <Typography
        variant="body1"
        sx={{
          fontFamily: "Roboto, sans-serif",
          color: "rgba(0, 0, 0, 0.60)",
        }}
      >
        Configurações do dispositivo em desenvolvimento...
      </Typography>
    </Box>
  );
}
