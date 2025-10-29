import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

export default function Pacientes() {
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
        Pacientes
      </Typography>
      <Typography
        variant="body1"
        sx={{
          fontFamily: "Roboto, sans-serif",
          color: "rgba(0, 0, 0, 0.60)",
        }}
      >
        Gestão de pacientes em desenvolvimento...
      </Typography>
    </Box>
  );
}
