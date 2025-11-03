import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import ButtonGroup from "@mui/material/ButtonGroup";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";

interface Appointment {
  id: string;
  patientName: string;
  startTime: string;
  endTime: string;
  day: number;
  hour: number;
  status: "PRESENTE" | "AUSENTE" | "NAO_REGISTRADO";
}

const DAYS = [
  { short: "DOM", day: 22 },
  { short: "SEG", day: 23 },
  { short: "TER", day: 24 },
  { short: "QUA", day: 25 },
  { short: "QUI", day: 26 },
  { short: "SEX", day: 27 },
  { short: "SAB", day: 28 },
];

const HOURS = ["7AM", "8AM", "9AM", "10AM", "11AM", "12AM", "1PM", "2PM", "3PM"];

const mockAppointments: Appointment[] = [
  {
    id: "1",
    patientName: "Marco Ruas",
    startTime: "10:30",
    endTime: "11:30",
    day: 24,
    hour: 10,
    status: "PRESENTE",
  },
  {
    id: "2",
    patientName: "Marco Ruas",
    startTime: "10:30",
    endTime: "11:30",
    day: 27,
    hour: 13,
    status: "AUSENTE",
  },
];

const getDayName = (day: number): string => {
  const dayObj = DAYS.find((d) => d.day === day);
  return dayObj?.short || "";
};

export default function Agenda() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [currentDate, setCurrentDate] = useState(28);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [attendanceStatus, setAttendanceStatus] = useState<"PRESENTE" | "AUSENTE" | null>(
    null
  );

  // Estados para formulário de agendamento
  const [formData, setFormData] = useState({
    patientName: "",
    date: "",
    time: "",
    duration: "30",
    appointmentType: "Sessão de Terapia",
    notes: "",
  });

  const currentDay = 28;

  const handleAppointmentClick = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setAttendanceStatus(null);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedAppointment(null);
    setAttendanceStatus(null);
  };

  const handleRegisterPresence = (status: "PRESENTE" | "AUSENTE") => {
    setAttendanceStatus(status);
    console.log(
      `Registrado: ${selectedAppointment?.patientName} - ${status}`
    );
    handleCloseModal();
  };

  const handleStartSession = () => {
    if (selectedAppointment) {
      navigate(`/pacientes/${selectedAppointment.id}/sessao`);
      handleCloseModal();
    }
  };

  const handlePreviousDay = () => {
    const newDate = currentDate - 1;
    if (newDate >= 22) setCurrentDate(newDate);
  };

  const handleNextDay = () => {
    const newDate = currentDate + 1;
    if (newDate <= 28) setCurrentDate(newDate);
  };

  const handleTodayClick = () => {
    setCurrentDate(currentDay);
  };

  const handleOpenScheduleModal = () => {
    setScheduleModalOpen(true);
    setFormData({
      patientName: "",
      date: "",
      time: "",
      duration: "30",
      appointmentType: "Sessão de Terapia",
      notes: "",
    });
  };

  const handleCloseScheduleModal = () => {
    setScheduleModalOpen(false);
  };

  const handleFormChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleScheduleAppointment = () => {
    console.log("Consulta agendada:", formData);
    // Aqui você pode fazer a chamada da API para salvar a consulta
    handleCloseScheduleModal();
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100vh" }}>
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          padding: { xs: "12px 16px", md: "16px 48px" },
          backgroundColor: "#FFF",
          boxShadow: "0 4px 4px 0 rgba(0, 0, 0, 0.25)",
          gap: 2,
          zIndex: 10,
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 2,
          }}
        >
          <Typography
            variant="h5"
            sx={{
              fontFamily: "Montserrat, sans-serif",
              fontSize: "24px",
              fontWeight: 700,
              color: "#000",
            }}
          >
            Agenda
          </Typography>
          <Button
            onClick={handleOpenScheduleModal}
            startIcon={
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 5V19M5 12H19"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            }
            sx={{
              backgroundColor: "#1A535C",
              color: "#FFFFFF",
              fontFamily: "Roboto, sans-serif",
              fontWeight: 500,
              textTransform: "none",
              padding: "10px 24px",
              fontSize: "14px",
              borderRadius: "8px",
              boxShadow: "0 2px 4px rgba(26, 83, 92, 0.2)",
              "&:hover": {
                backgroundColor: "#215761",
                boxShadow: "0 4px 8px rgba(26, 83, 92, 0.3)",
              },
            }}
            variant="contained"
          >
            Agendar Consulta
          </Button>
        </Box>

        <Box
          sx={{
            display: "flex",
            gap: { xs: 1, md: 2 },
            justifyContent: "center", // Centralizar a navegação
            alignItems: "center",
            flexWrap: "wrap",
            position: "relative", // Para posicionar o search de forma absoluta
          }}
        >
          {/* Date Navigation - Centralizado */}
          <ButtonGroup
            variant="contained"
            sx={{
              backgroundColor: "#E0E0E0",
              boxShadow: "0 1px 5px 0 rgba(0, 0, 0, 0.12)",
              order: { xs: 1, sm: 0 },
            }}
          >
            <Button
              onClick={handlePreviousDay}
              disabled={currentDate <= 22}
              sx={{
                backgroundColor: "#E0E0E0",
                color: "rgba(0, 0, 0, 0.87)",
                minWidth: "40px",
                padding: "6px 8px",
                "&:hover": {
                  backgroundColor: "#D5D5D5",
                },
                "&:disabled": {
                  backgroundColor: "#E0E0E0",
                  color: "rgba(0, 0, 0, 0.26)",
                },
              }}
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path
                  d="M13.0875 6.175L11.9125 5L6.91248 10L11.9125 15L13.0875 13.825L9.27081 10L13.0875 6.175Z"
                  fill="currentColor"
                  fillOpacity="0.87"
                />
              </svg>
            </Button>
            <Button
              onClick={handleTodayClick}
              sx={{
                backgroundColor: "#E0E0E0",
                color: "rgba(0, 0, 0, 0.87)",
                fontFamily: "Roboto, sans-serif",
                fontSize: "14px",
                fontWeight: 500,
                textTransform: "uppercase",
                padding: "6px 16px",
                "&:hover": {
                  backgroundColor: "#D5D5D5",
                },
              }}
            >
              HOJE ({currentDate})
            </Button>
            <Button
              onClick={handleNextDay}
              disabled={currentDate >= 28}
              sx={{
                backgroundColor: "#E0E0E0",
                color: "rgba(0, 0, 0, 0.87)",
                minWidth: "40px",
                padding: "6px 8px",
                "&:hover": {
                  backgroundColor: "#D5D5D5",
                },
                "&:disabled": {
                  backgroundColor: "#E0E0E0",
                  color: "rgba(0, 0, 0, 0.26)",
                },
              }}
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path
                  d="M8.08748 5L6.91248 6.175L10.7291 10L6.91248 13.825L8.08748 15L13.0875 10L8.08748 5Z"
                  fill="currentColor"
                  fillOpacity="0.87"
                />
              </svg>
            </Button>
          </ButtonGroup>

          {/* Search - Posicionado absolutamente à direita */}
          <TextField
            placeholder="Pesquisar"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            size="small"
            sx={{
              width: { xs: "100%", sm: "200px", md: "220px" },
              maxWidth: { xs: "300px", sm: "none" },
              position: { xs: "static", sm: "absolute" }, // Absoluto em desktop, estático em mobile
              right: { sm: 0 }, // Fixar à direita em desktop
              order: { xs: 2, sm: 0 },
              "& .MuiOutlinedInput-root": {
                fontFamily: "Roboto, sans-serif",
                fontSize: "16px",
              },
            }}
            InputProps={{
              endAdornment: (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M21 21L16.66 16.66"
                    stroke="#666666"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M11 19C15.4183 19 19 15.4183 19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C 3 15.4183 6.58172 19 11 19Z"
                    stroke="#666666"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ),
            }}
          />
        </Box>
      </Box>

      {/* Calendar Grid */}
      <Box
        sx={{
          flex: 1,
          overflow: "auto",
          padding: { xs: "0 8px", md: "0 16px" },
          // Melhorar scroll horizontal em mobile
          overflowX: "auto",
          WebkitOverflowScrolling: "touch",
        }}
      >
        {/* Days Header Row */}
        <Box sx={{ 
          display: "flex", 
          position: "sticky", 
          top: 0, 
          backgroundColor: "#FFF", 
          zIndex: 5,
          minWidth: { xs: "650px", md: "auto" }, // Aumentar largura mínima para melhor responsividade
          borderBottom: "1px solid #CFCFCF",
        }}>
          <Box sx={{ width: { xs: 60, md: 80 }, flexShrink: 0, border: "1px solid #CFCFCF", backgroundColor: "#F5F5F5" }}></Box>
          {DAYS.map((dayInfo, idx) => (
            <Box
              key={idx}
              sx={{
                flex: 1,
                minWidth: { xs: 80, sm: 90, md: 120 }, // Aumentar largura mínima
                padding: { xs: "8px 4px", md: "10px" },
                border: "1px solid #CFCFCF",
                backgroundColor: dayInfo.day === currentDay ? "rgba(26, 83, 92, 0.16)" : "#FFF",
                textAlign: "center",
              }}
            >
              <Typography
                sx={{
                  fontFamily: "Roboto, sans-serif",
                  fontSize: { xs: "11px", sm: "12px", md: "14px" },
                  fontWeight: 500,
                  color: "#515151",
                  marginBottom: "4px",
                }}
              >
                {dayInfo.short}
              </Typography>
              <Typography
                sx={{
                  fontFamily: "Roboto, sans-serif",
                  fontSize: { xs: "18px", sm: "24px", md: "32px" },
                  fontWeight: 700,
                  color: "#000",
                  lineHeight: 1,
                }}
              >
                {dayInfo.day}
              </Typography>
            </Box>
          ))}
        </Box>

        {/* Time Rows */}
        <Box sx={{ minWidth: { xs: "650px", md: "auto" } }}>
          {HOURS.map((hour, hourIdx) => (
            <Box key={hour} sx={{ display: "flex", position: "relative" }}>
              {/* Hour Label */}
              <Box
                sx={{
                  width: { xs: 60, md: 80 },
                  flexShrink: 0,
                  padding: { xs: "8px 4px", md: "10px" },
                  display: "flex",
                  alignItems: "flex-start",
                  justifyContent: "center",
                  borderRight: "1px solid #CFCFCF",
                }}
              >
                <Typography
                  sx={{
                    fontFamily: "Roboto, sans-serif",
                    fontSize: { xs: "11px", sm: "12px", md: "14px" },
                    fontWeight: 700,
                    color: "#515151",
                  }}
                >
                  {hour}
                </Typography>
              </Box>

              {/* Day Cells */}
              {DAYS.map((dayInfo, dayIdx) => {
                const appointment = mockAppointments.find(
                  (apt) => apt.day === dayInfo.day && apt.hour === hourIdx + 7
                );

                return (
                  <Box
                    key={dayIdx}
                    sx={{
                      flex: 1,
                      minWidth: { xs: 80, sm: 90, md: 120 }, // Aumentar largura mínima para consistência
                      minHeight: { xs: 55, sm: 65, md: 80 }, // Aumentar altura para melhor visualização
                      padding: { xs: "6px 4px", md: "10px" },
                      border: "1px solid #CFCFCF",
                      backgroundColor: dayInfo.day === currentDay ? "rgba(26, 83, 92, 0.16)" : "#FFF",
                      position: "relative",
                      cursor: appointment ? "pointer" : "default",
                    }}
                  >
                    {appointment && (
                      <Box
                        onClick={() => handleAppointmentClick(appointment)}
                        sx={{
                          position: "absolute",
                          top: "50%",
                          left: "50%",
                          transform: "translate(-50%, -50%)",
                          width: "calc(100% - 8px)",
                          maxWidth: { xs: "none", md: "149px" },
                          padding: { xs: "6px 4px", sm: "8px 6px", md: "10px" },
                          borderRadius: "8px",
                          backgroundColor: "#1A535C",
                          zIndex: 2,
                          cursor: "pointer",
                          transition: "transform 0.2s ease, box-shadow 0.2s ease",
                          "&:hover": {
                            transform: "translate(-50%, -50%) scale(1.05)",
                            boxShadow: "0 4px 12px rgba(26, 83, 92, 0.3)",
                          },
                        }}
                      >
                        <Typography
                          sx={{
                            fontFamily: "Montserrat, sans-serif",
                            fontSize: { xs: "10px", sm: "11px", md: "14px" },
                            fontWeight: 600,
                            color: "#FFF",
                            marginBottom: { xs: "2px", md: "4px" },
                            lineHeight: 1.2,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {appointment.patientName}
                        </Typography>
                        <Typography
                          sx={{
                            fontFamily: "Montserrat, sans-serif",
                            fontSize: { xs: "9px", sm: "10px", md: "14px" },
                            fontWeight: 600,
                            color: "#FFF",
                            marginBottom: { xs: "4px", md: "8px" },
                            lineHeight: 1.2,
                          }}
                        >
                          {appointment.startTime} - {appointment.endTime}
                        </Typography>
                        <Chip
                          label={appointment.status}
                          sx={{
                            backgroundColor: "#FFF",
                            color:
                              appointment.status === "PRESENTE" ? "#1A535C" : "#C23400",
                            fontFamily: "Montserrat, sans-serif",
                            fontSize: { xs: "8px", sm: "9px", md: "12px" },
                            fontWeight: 600,
                            height: { xs: "18px", sm: "20px", md: "auto" },
                            padding: { xs: "2px", md: "4px" },
                            borderRadius: "6px",
                            "& .MuiChip-label": {
                              padding: { xs: "0 4px", md: "0 8px" },
                            },
                          }}
                        />
                      </Box>
                    )}
                  </Box>
                );
              })}
            </Box>
          ))}
        </Box>
      </Box>

      {/* Attendance Modal */}
      <Dialog
        open={modalOpen}
        onClose={handleCloseModal}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "8px",
            margin: { xs: "16px", sm: "32px" },
            maxHeight: { xs: "90vh", sm: "80vh" },
          },
        }}
      >
        <DialogTitle
          sx={{
            fontFamily: "Roboto, sans-serif",
            fontSize: "20px",
            fontWeight: 500,
            color: "#000",
            paddingBottom: "4px",
          }}
        >
          Registrar Presença
        </DialogTitle>
        <DialogContent
          sx={{
            paddingTop: "12px",
          }}
        >
          <Typography
            sx={{
              fontFamily: "Roboto, sans-serif",
              fontSize: "14px",
              color: "rgba(0, 0, 0, 0.60)",
              marginBottom: "16px",
            }}
          >
            Marque se o paciente compareceu à consulta
          </Typography>

          {selectedAppointment && (
            <Box sx={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <Box>
                <Typography
                  sx={{
                    fontFamily: "Roboto, sans-serif",
                    fontSize: "14px",
                    fontWeight: 500,
                    color: "#000",
                  }}
                >
                  Paciente: {selectedAppointment.patientName}
                </Typography>
              </Box>

              <Box>
                <Typography
                  sx={{
                    fontFamily: "Roboto, sans-serif",
                    fontSize: "14px",
                    fontWeight: 500,
                    color: "#000",
                  }}
                >
                  Dia da Semana: {getDayName(selectedAppointment.day)}
                </Typography>
              </Box>

              <Box>
                <Typography
                  sx={{
                    fontFamily: "Roboto, sans-serif",
                    fontSize: "14px",
                    fontWeight: 500,
                    color: "#000",
                  }}
                >
                  Horário: {selectedAppointment.startTime}
                </Typography>
              </Box>

              <Box>
                <Typography
                  sx={{
                    fontFamily: "Roboto, sans-serif",
                    fontSize: "14px",
                    fontWeight: 500,
                    color: "#000",
                  }}
                >
                  Tipo: Tipo de Consulta
                </Typography>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions
          sx={{
            padding: { xs: "12px 16px", md: "16px" },
            gap: { xs: "6px", md: "8px" },
            flexDirection: { xs: "column", sm: "row" },
            "& .MuiButton-root": {
              width: { xs: "100%", sm: "auto" },
            },
          }}
        >
          <Button
            onClick={handleCloseModal}
            sx={{
              fontFamily: "Roboto, sans-serif",
              fontSize: "14px",
              fontWeight: 500,
              textTransform: "none",
              color: "#000",
              backgroundColor: "#898989",
              padding: "8px 22px",
              minWidth: "100px",
              borderRadius: "4px",
              "&:hover": {
                backgroundColor: "#757575",
              },
            }}
            variant="contained"
          >
            Cancelar
          </Button>
          <Button
            onClick={() => handleRegisterPresence("AUSENTE")}
            sx={{
              fontFamily: "Roboto, sans-serif",
              fontSize: "14px",
              fontWeight: 500,
              textTransform: "none",
              color: "#FFF",
              backgroundColor: "#1A535C",
              padding: "8px 22px",
              minWidth: "100px",
              borderRadius: "4px",
              "&:hover": {
                backgroundColor: "#215761",
              },
            }}
            variant="contained"
          >
            Faltou
          </Button>
          <Button
            onClick={handleStartSession}
            sx={{
              fontFamily: "Roboto, sans-serif",
              fontSize: "14px",
              fontWeight: 500,
              textTransform: "none",
              color: "#FFF",
              backgroundColor: "#1A535C",
              padding: "8px 22px",
              minWidth: "100px",
              borderRadius: "4px",
              "&:hover": {
                backgroundColor: "#215761",
              },
            }}
            variant="contained"
          >
            Iniciar Sessão
          </Button>
        </DialogActions>
      </Dialog>

      {/* Schedule Appointment Modal */}
      <Dialog
        open={scheduleModalOpen}
        onClose={handleCloseScheduleModal}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "8px",
            margin: { xs: "16px", sm: "32px" },
            maxHeight: { xs: "90vh", sm: "80vh" },
          },
        }}
      >
        <DialogTitle
          sx={{
            fontFamily: "Montserrat, sans-serif",
            fontSize: "20px",
            fontWeight: 600,
            color: "#2C3E50",
            paddingBottom: "12px",
          }}
        >
          Agendar Consulta
        </DialogTitle>
        <Typography
          sx={{
            fontFamily: "Roboto, sans-serif",
            fontSize: "14px",
            color: "#7F8C8D",
            paddingX: "24px",
            paddingBottom: "16px",
          }}
        >
          Marque uma nova consulta para o Paciente
        </Typography>

        <DialogContent
          sx={{
            paddingTop: "0px",
            display: "flex",
            flexDirection: "column",
            gap: "16px",
          }}
        >
          {/* Paciente */}
          <Box>
            <Typography
              sx={{
                fontFamily: "Roboto, sans-serif",
                fontSize: "12px",
                fontWeight: 500,
                color: "#2C3E50",
                marginBottom: "6px",
              }}
            >
              Paciente
            </Typography>
            <TextField
              fullWidth
              placeholder="Selecione o Paciente"
              value={formData.patientName}
              onChange={(e) => handleFormChange("patientName", e.target.value)}
              sx={{
                "& .MuiOutlinedInput-root": {
                  fontFamily: "Roboto, sans-serif",
                  fontSize: "14px",
                  borderRadius: "4px",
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

          {/* Data */}
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <Box>
              <Typography
                sx={{
                  fontFamily: "Roboto, sans-serif",
                  fontSize: "12px",
                  fontWeight: 500,
                  color: "#2C3E50",
                  marginBottom: "6px",
                }}
              >
                Data
              </Typography>
              <TextField
                fullWidth
                type="date"
                value={formData.date}
                onChange={(e) => handleFormChange("date", e.target.value)}
                InputLabelProps={{
                  shrink: true,
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    fontFamily: "Roboto, sans-serif",
                    fontSize: "14px",
                    borderRadius: "4px",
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

            {/* Horário */}
            <Box>
              <Typography
                sx={{
                  fontFamily: "Roboto, sans-serif",
                  fontSize: "12px",
                  fontWeight: 500,
                  color: "#2C3E50",
                  marginBottom: "6px",
                }}
              >
                Horário
              </Typography>
              <TextField
                fullWidth
                type="time"
                value={formData.time}
                onChange={(e) => handleFormChange("time", e.target.value)}
                InputLabelProps={{
                  shrink: true,
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    fontFamily: "Roboto, sans-serif",
                    fontSize: "14px",
                    borderRadius: "4px",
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

          {/* Duração */}
          <Box>
            <Typography
              sx={{
                fontFamily: "Roboto, sans-serif",
                fontSize: "12px",
                fontWeight: 500,
                color: "#2C3E50",
                marginBottom: "6px",
              }}
            >
              Duração (minutos)
            </Typography>
            <TextField
              fullWidth
              placeholder="XX minutos"
              value={formData.duration}
              onChange={(e) => handleFormChange("duration", e.target.value)}
              type="number"
              sx={{
                "& .MuiOutlinedInput-root": {
                  fontFamily: "Roboto, sans-serif",
                  fontSize: "14px",
                  borderRadius: "4px",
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

          {/* Tipo de Consulta */}
          <Box>
            <Typography
              sx={{
                fontFamily: "Roboto, sans-serif",
                fontSize: "12px",
                fontWeight: 500,
                color: "#2C3E50",
                marginBottom: "6px",
              }}
            >
              Tipo de Consulta
            </Typography>
            <TextField
              fullWidth
              placeholder="Sessão de Terapia"
              value={formData.appointmentType}
              onChange={(e) => handleFormChange("appointmentType", e.target.value)}
              sx={{
                "& .MuiOutlinedInput-root": {
                  fontFamily: "Roboto, sans-serif",
                  fontSize: "14px",
                  borderRadius: "4px",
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

          {/* Observações */}
          <Box>
            <Typography
              sx={{
                fontFamily: "Roboto, sans-serif",
                fontSize: "12px",
                fontWeight: 500,
                color: "#2C3E50",
                marginBottom: "6px",
              }}
            >
              Observações
            </Typography>
            <TextField
              fullWidth
              placeholder="Informações adicionais sobre a consulta..."
              value={formData.notes}
              onChange={(e) => handleFormChange("notes", e.target.value)}
              multiline
              rows={4}
              sx={{
                "& .MuiOutlinedInput-root": {
                  fontFamily: "Roboto, sans-serif",
                  fontSize: "14px",
                  borderRadius: "4px",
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
        </DialogContent>

        <DialogActions
          sx={{
            padding: { xs: "12px 16px", md: "16px" },
            gap: { xs: "6px", md: "8px" },
            flexDirection: { xs: "column", sm: "row" },
            "& .MuiButton-root": {
              width: { xs: "100%", sm: "auto" },
            },
          }}
        >
          <Button
            onClick={handleCloseScheduleModal}
            sx={{
              fontFamily: "Roboto, sans-serif",
              fontSize: "14px",
              fontWeight: 500,
              textTransform: "none",
              color: "#000",
              backgroundColor: "#E0E0E0",
              padding: "10px 24px",
              borderRadius: "8px",
              "&:hover": {
                backgroundColor: "#D5D5D5",
              },
            }}
            variant="contained"
          >
            Cancelar
          </Button>
          <Button
            onClick={handleScheduleAppointment}
            sx={{
              fontFamily: "Roboto, sans-serif",
              fontSize: "14px",
              fontWeight: 500,
              textTransform: "none",
              color: "#FFF",
              backgroundColor: "#1A535C",
              padding: "10px 24px",
              borderRadius: "8px",
              boxShadow: "0 2px 4px rgba(26, 83, 92, 0.2)",
              "&:hover": {
                backgroundColor: "#215761",
                boxShadow: "0 4px 8px rgba(26, 83, 92, 0.3)",
              },
            }}
            variant="contained"
          >
            Agendar Consulta
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
