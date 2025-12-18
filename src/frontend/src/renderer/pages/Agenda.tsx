import { useState, useEffect, useRef, useContext } from "react";
import { useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import ButtonGroup from "@mui/material/ButtonGroup";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Divider from "@mui/material/Divider";
import Autocomplete from "@mui/material/Autocomplete";
import {
  appointmentsService,
  Appointment as ApiAppointment,
} from "../services/appointmentsService";
import { patientsService } from "../services/patientsService";
import { plansService } from "../services/plansService";
import { AuthContext } from "../contexts/AuthContext";

interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  startTime: string;
  endTime: string;
  day: number;
  date: string;
  hour: number;
  status: "SCHEDULED" | "PRESENT" | "ABSENT" | "PENDING";
  durationMin: number;
  type?: string;
}

interface PatientOption {
  id: string;
  fullName: string;
  label?: string; // Para compatibilidade com Autocomplete
}

const DAYS = [
  { short: "DOM", day: 22, fullDate: "2025-12-22" },
  { short: "SEG", day: 23, fullDate: "2025-12-23" },
  { short: "TER", day: 24, fullDate: "2025-12-24" },
  { short: "QUA", day: 25, fullDate: "2025-12-25" },
  { short: "QUI", day: 26, fullDate: "2025-12-26" },
  { short: "SEX", day: 27, fullDate: "2025-12-27" },
  { short: "SAB", day: 28, fullDate: "2025-12-28" },
];

const STATUS_MAP = {
  SCHEDULED: "Agendado",
  PRESENT: "Presente",
  ABSENT: "Ausente",
  PENDING: "Pendente",
};

const HOURS = [
  "00:00",
  "01:00",
  "02:00",
  "03:00",
  "04:00",
  "05:00",
  "06:00",
  "07:00",
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
  "20:00",
  "21:00",
  "22:00",
  "23:00",
];

const getDayName = (day: number): string => {
  const dayObj = DAYS.find((d) => d.day === day);
  return dayObj?.short || "";
};

// Converter agendamentos da API para formato da UI
const convertApiAppointmentToUI = (apt: ApiAppointment): Appointment => {
  const dateObj = new Date(apt.date);
  const day = dateObj.getDate();
  const hour = dateObj.getHours();
  const minutes = String(dateObj.getMinutes()).padStart(2, "0");
  const startTimeStr = `${hour}:${minutes}`;

  const endTime = new Date(dateObj.getTime() + apt.durationMin * 60000);
  const endMinutes = String(endTime.getMinutes()).padStart(2, "0");
  const endTimeStr = `${endTime.getHours()}:${endMinutes}`;

  return {
    id: apt.id,
    patientId: apt.patientId,
    patientName: apt.patient.fullName,
    startTime: startTimeStr,
    endTime: endTimeStr,
    day,
    date: `${dateObj.getDate()}/${dateObj.getMonth() + 1}/${dateObj.getFullYear()}`,
    hour,
    status: apt.status,
    durationMin: apt.durationMin,
    type: apt.type,
  };
};

// Função para gerar os dias da semana baseado em uma data
const getWeekDays = (baseDate: Date) => {
  const days = [];
  const dayOfWeek = baseDate.getDay(); // 0 = Domingo, 6 = Sábado

  // Encontrar o domingo da semana
  const sunday = new Date(baseDate);
  sunday.setDate(baseDate.getDate() - dayOfWeek);

  const dayNames = ["DOM", "SEG", "TER", "QUA", "QUI", "SEX", "SAB"];

  for (let i = 0; i < 7; i++) {
    const currentDay = new Date(sunday);
    currentDay.setDate(sunday.getDate() + i);

    days.push({
      short: dayNames[i],
      day: currentDay.getDate(),
      month: currentDay.getMonth() + 1,
      year: currentDay.getFullYear(),
      fullDate: currentDay.toISOString().split("T")[0],
      dateObj: currentDay,
    });
  }

  return days;
};

export default function Agenda() {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const calendarRef = useRef<HTMLDivElement>(null);
  const { user } = useContext(AuthContext);

  const [searchQuery, setSearchQuery] = useState("");
  const [currentDate, setCurrentDate] = useState(new Date()); // Usar Date object
  const [selectedAppointment, setSelectedAppointment] =
    useState<Appointment | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"week" | "day">("week");
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isEditingAppointment, setIsEditingAppointment] = useState(false);
  const [editFormData, setEditFormData] = useState({
    date: "",
    time: "",
    duration: "",
  });

  // Estados para formulário de agendamento
  const [formData, setFormData] = useState({
    patientName: "",
    date: "",
    time: "",
    duration: "30",
    appointmentType: "Sessão de Terapia",
    notes: "",
  });

  // Estados para gerenciar agendamentos da API
  const [appointments, setAppointments] = useState<ApiAppointment[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Estados para gerenciar pacientes no Autocomplete
  const [patients, setPatients] = useState<PatientOption[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<PatientOption | null>(
    null
  );
  const [patientSearchLoading, setPatientSearchLoading] = useState(false);

  const today = new Date();
  const currentHour = currentTime.getHours();
  const currentMinutes = currentTime.getMinutes();

  // Gerar dias da semana baseado na data atual selecionada
  const weekDays = getWeekDays(currentDate);

  // Converter agendamentos da API para formato da UI
  const appointmentsForUI = Array.isArray(appointments)
    ? appointments.map(convertApiAppointmentToUI)
    : [];

  // Detectar tamanho da tela e ajustar modo de visualização
  useEffect(() => {
    if (isMobile) {
      setViewMode("day");
    } else {
      setViewMode("week");
    }
  }, [isMobile]);

  // Filtrar dias visíveis baseado no modo de visualização
  const visibleDays =
    viewMode === "day"
      ? weekDays.filter(
          (d) =>
            d.day === currentDate.getDate() &&
            d.month === currentDate.getMonth() + 1
        )
      : weekDays;

  // Scroll automático para horário de trabalho (7 AM) ao carregar
  useEffect(() => {
    if (calendarRef.current && !isMobile) {
      // Scroll para 7 AM (índice 7 no array HOURS)
      const workingHourIndex = 12;
      const hourHeight = 112; // minHeight definido nas células
      const scrollPosition = workingHourIndex * hourHeight;

      // Pequeno delay para garantir que o DOM foi renderizado
      setTimeout(() => {
        calendarRef.current?.scrollTo({
          top: scrollPosition,
          behavior: "smooth",
        });
      }, 100);
    }
  }, [isMobile, viewMode]);

  // Atualizar hora atual a cada minuto
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000); // Atualiza a cada minuto

    return () => clearInterval(timer);
  }, []);

  // Carregar agendamentos semanais quando a data mudar
  useEffect(() => {
    const loadWeeklyAppointments = async () => {
      try {
        setError(null);
        if (!weekDays || weekDays.length === 0) return;

        const firstDay = weekDays[0];
        const fromDate = `${firstDay.year}-${String(firstDay.month).padStart(2, "0")}-${String(firstDay.day).padStart(2, "0")}`;
        const data = await appointmentsService.listWeeklyAppointments(fromDate);
        setAppointments(data || []);
      } catch (err) {
        const errorMsg =
          err instanceof Error ? err.message : "Erro ao carregar agendamentos";
        setError(errorMsg);
        setAppointments([]);
      }
    };

    loadWeeklyAppointments();
  }, [currentDate]);

  const handleAppointmentClick = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedAppointment(null);
    setIsEditingAppointment(false);
  };

  const handleEditAppointment = () => {
    if (selectedAppointment) {
      // Extrair data no formato YYYY-MM-DD
      const [day, month, year] = selectedAppointment.date.split("/");
      const formattedDate = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;

      setEditFormData({
        date: formattedDate,
        time: selectedAppointment.startTime,
        duration: String(selectedAppointment.durationMin),
      });
      setIsEditingAppointment(true);
    }
  };

  const handleCancelEdit = () => {
    setIsEditingAppointment(false);
  };

  const handleSaveReschedule = async () => {
    if (!selectedAppointment) return;

    try {
      await appointmentsService.updateAppointment(selectedAppointment.id, {
        date: editFormData.date,
        startTime: editFormData.time,
        durationMin: Number(editFormData.duration),
      });

      // Recarregar agendamentos
      const firstDay = weekDays[0];
      const fromDate = `${firstDay.year}-${String(firstDay.month).padStart(2, "0")}-${String(firstDay.day).padStart(2, "0")}`;
      const data = await appointmentsService.listWeeklyAppointments(fromDate);
      setAppointments(data || []);

      handleCloseModal();
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : "Erro ao reagendar consulta";
      setError(errorMsg);
    }
  };

  const handleRegisterPresence = async (
    status: "PRESENT" | "ABSENT" | "SCHEDULED"
  ) => {
    if (!selectedAppointment) return;

    try {
      await appointmentsService.registerAttendance(
        selectedAppointment.id,
        status
      );

      // Atualizar o agendamento na lista local
      setAppointments(
        appointments.map((apt) =>
          apt.id === selectedAppointment.id ? { ...apt, status } : apt
        )
      );

      handleCloseModal();
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : "Erro ao registrar presença";
      setError(errorMsg);
    }
  };

  const handleStartSession = async () => {
    if (!selectedAppointment) return;

    try {
      // Verificar se o paciente tem um plano ativo
      const plansData = await plansService.listPlans(
        1,
        10,
        selectedAppointment.patientId,
        true
      );

      if (plansData.items.length === 0) {
        setError(
          "O paciente não possui um plano terapêutico ativo. Crie um plano antes de iniciar a sessão."
        );
        return;
      }

      // Navegar para a página de sessão com o ID do paciente
      navigate(`/pacientes/${selectedAppointment.patientId}/sessao`);
      handleCloseModal();
    } catch (err) {
      const errorMsg =
        err instanceof Error
          ? err.message
          : "Erro ao verificar plano do paciente";
      setError(errorMsg);
    }
  };

  const handlePreviousDay = () => {
    const newDate = new Date(currentDate);
    if (viewMode === "week") {
      // Navegar uma semana para trás
      newDate.setDate(newDate.getDate() - 7);
    } else {
      // Navegar um dia para trás
      newDate.setDate(newDate.getDate() - 1);
    }
    setCurrentDate(newDate);
  };

  const handleNextDay = () => {
    const newDate = new Date(currentDate);
    if (viewMode === "week") {
      // Navegar uma semana para frente
      newDate.setDate(newDate.getDate() + 7);
    } else {
      // Navegar um dia para frente
      newDate.setDate(newDate.getDate() + 1);
    }
    setCurrentDate(newDate);
  };

  const handleTodayClick = () => {
    setCurrentDate(new Date());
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
    setSelectedPatient(null);
    setPatients([]);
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

  const handlePatientSearch = async (searchValue: string) => {
    if (!searchValue || searchValue.length < 1) {
      setPatients([]);
      return;
    }

    setPatientSearchLoading(true);
    try {
      const results = await patientsService.listPatients(searchValue);
      const patientOptions: PatientOption[] = (results || []).map(
        (patient) => ({
          id: patient.id,
          fullName: patient.fullName,
          label: patient.fullName,
        })
      );
      setPatients(patientOptions);
    } catch (err) {
      setPatients([]);
    } finally {
      setPatientSearchLoading(false);
    }
  };

  const handleOpenNewPatientModal = () => {
    navigate("/pacientes/novo");
    handleCloseScheduleModal();
  };

  const handleScheduleAppointment = async () => {
    if (!formData.date || !formData.time || !selectedPatient || !user) {
      setError("Por favor, preencha os campos obrigatórios");
      return;
    }

    try {
      setError(null);

      const appointmentData = {
        patientId: selectedPatient.id,
        therapistId: user.id,
        date: formData.date,
        startTime: formData.time,
        durationMin: Number(formData.duration),
        notes: formData.notes,
        type: formData.appointmentType,
      };

      await appointmentsService.createAppointment(appointmentData);

      // Recarregar agendamentos
      const firstDay = weekDays[0];
      const fromDate = `${firstDay.year}-${String(firstDay.month).padStart(2, "0")}-${String(firstDay.day).padStart(2, "0")}`;
      const data = await appointmentsService.listWeeklyAppointments(fromDate);
      setAppointments(data || []);

      handleCloseScheduleModal();
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : "Erro ao agendar consulta";
      setError(errorMsg);
    }
  };

  const minutesTolerance = 30;
  const startTolerance = new Date().getTime() + minutesTolerance * 60000;
  // const finishTolerance = new Date().getTime() + minutesTolerance * 60000;

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        overflow: "hidden",
      }}
    >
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
          flexShrink: 0,
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 2,
            flexWrap: { xs: "wrap", sm: "nowrap" },
          }}
        >
          <Typography
            variant="h5"
            sx={{
              fontFamily: "Montserrat, sans-serif",
              fontSize: { xs: "20px", md: "24px" },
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
              padding: { xs: "8px 16px", md: "10px 24px" },
              fontSize: { xs: "12px", md: "14px" },
              borderRadius: "8px",
              boxShadow: "0 2px 4px rgba(26, 83, 92, 0.2)",
              "&:hover": {
                backgroundColor: "#215761",
                boxShadow: "0 4px 8px rgba(26, 83, 92, 0.3)",
              },
            }}
            variant="contained"
          >
            {isMobile ? "Agendar" : "Agendar Consulta"}
          </Button>
        </Box>

        <Box
          sx={{
            display: "flex",
            gap: 2,
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          {/* Date Navigation */}
          <ButtonGroup
            variant="contained"
            sx={{
              backgroundColor: "#E0E0E0",
              boxShadow: "0 1px 5px 0 rgba(0, 0, 0, 0.12)",
            }}
          >
            <Button
              onClick={handlePreviousDay}
              sx={{
                backgroundColor: "#E0E0E0",
                color: "rgba(0, 0, 0, 0.87)",
                minWidth: { xs: "36px", md: "40px" },
                padding: { xs: "4px 6px", md: "6px 8px" },
                "&:hover": {
                  backgroundColor: "#D5D5D5",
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
                fontSize: { xs: "12px", md: "14px" },
                fontWeight: 500,
                textTransform: "uppercase",
                padding: { xs: "4px 12px", md: "6px 16px" },
                "&:hover": {
                  backgroundColor: "#D5D5D5",
                },
              }}
            >
              HOJE ({today.getDate()})
            </Button>
            <Button
              onClick={handleNextDay}
              sx={{
                backgroundColor: "#E0E0E0",
                color: "rgba(0, 0, 0, 0.87)",
                minWidth: { xs: "36px", md: "40px" },
                padding: { xs: "4px 6px", md: "6px 8px" },
                "&:hover": {
                  backgroundColor: "#D5D5D5",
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

          {/* View Mode Toggle - Mobile/Tablet */}
          {!isMobile && (
            <ButtonGroup
              variant="outlined"
              sx={{
                display: { xs: "none", sm: "flex" },
                "& .MuiButton-root": {
                  borderColor: "#1A535C",
                  color: "#1A535C",
                  "&.active": {
                    backgroundColor: "#1A535C",
                    color: "#FFF",
                  },
                },
              }}
            >
              <Button
                onClick={() => setViewMode("day")}
                className={viewMode === "day" ? "active" : ""}
                sx={{
                  textTransform: "none",
                  fontSize: "12px",
                  padding: "4px 12px",
                }}
              >
                Dia
              </Button>
              <Button
                onClick={() => setViewMode("week")}
                className={viewMode === "week" ? "active" : ""}
                sx={{
                  textTransform: "none",
                  fontSize: "12px",
                  padding: "4px 12px",
                }}
              >
                Semana
              </Button>
            </ButtonGroup>
          )}

          {/* Search */}
          <TextField
            placeholder="Pesquisar"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            size="small"
            sx={{
              width: { xs: "100%", sm: "200px" },
              order: { xs: 3, sm: 0 },
              "& .MuiOutlinedInput-root": {
                fontFamily: "Roboto, sans-serif",
                fontSize: "14px",
              },
            }}
            InputProps={{
              endAdornment: (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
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

      {/* Error Alert */}
      {error && (
        <Box
          sx={{
            padding: "12px 16px",
            backgroundColor: "#ffebee",
            borderBottom: "1px solid #ef5350",
            zIndex: 9,
          }}
        >
          <Typography
            sx={{
              fontFamily: "Roboto, sans-serif",
              fontSize: "14px",
              color: "#c62828",
            }}
          >
            {error}
            <Button
              onClick={() => setError(null)}
              sx={{
                marginLeft: "8px",
                color: "#c62828",
                textTransform: "none",
                fontSize: "12px",
                padding: "0 4px",
              }}
            >
              Fechar
            </Button>
          </Typography>
        </Box>
      )}

      {/* Calendar Content - Responsive */}
      {isMobile ? (
        // Mobile View - Lista de compromissos
        <Box
          sx={{
            flex: 1,
            overflow: "auto",
            padding: "16px",
            backgroundColor: "#F5F5F5",
          }}
        >
          <Typography
            sx={{
              fontFamily: "Roboto, sans-serif",
              fontSize: "16px",
              fontWeight: 600,
              color: "#2C3E50",
              marginBottom: "12px",
            }}
          >
            {weekDays.find(
              (d) =>
                d.day === currentDate.getDate() &&
                d.month === currentDate.getMonth() + 1
            )?.short || ""}
            , {currentDate.getDate()} de{" "}
            {currentDate.toLocaleDateString("pt-BR", { month: "long" })}
          </Typography>

          <List
            sx={{
              width: "100%",
              bgcolor: "background.paper",
              borderRadius: "8px",
            }}
          >
            {HOURS.map((hour, hourIdx) => {
              const appointment = appointmentsForUI.find(
                (apt) =>
                  apt.day === currentDate.getDate() && apt.hour === hourIdx
              );

              if (!appointment) return null;

              return (
                <Box key={hour}>
                  <ListItem
                    onClick={() => handleAppointmentClick(appointment)}
                    sx={{
                      display: "flex",
                      gap: 2,
                      padding: "16px",
                      cursor: "pointer",
                      "&:hover": {
                        backgroundColor: "#F5F5F5",
                      },
                    }}
                  >
                    <Box sx={{ minWidth: "60px" }}>
                      <Typography
                        sx={{
                          fontFamily: "Roboto, sans-serif",
                          fontSize: "12px",
                          fontWeight: 500,
                          color: "#666",
                        }}
                      >
                        {hour}
                      </Typography>
                      <Typography
                        sx={{
                          fontFamily: "Roboto, sans-serif",
                          fontSize: "11px",
                          color: "#999",
                        }}
                      >
                        {appointment.startTime}
                      </Typography>
                    </Box>

                    <Box
                      sx={{
                        flex: 1,
                        backgroundColor: "#1A535C",
                        borderRadius: "8px",
                        padding: "12px",
                        borderLeft: "4px solid #0D3D44",
                      }}
                    >
                      <ListItemText
                        primary={appointment.patientName}
                        secondary={`${appointment.startTime} - ${appointment.endTime}`}
                        primaryTypographyProps={{
                          fontFamily: "Montserrat, sans-serif",
                          fontSize: "14px",
                          fontWeight: 600,
                          color: "#FFF",
                        }}
                        secondaryTypographyProps={{
                          fontFamily: "Roboto, sans-serif",
                          fontSize: "12px",
                          color: "rgba(255, 255, 255, 0.8)",
                          marginTop: "4px",
                        }}
                      />
                      <Chip
                        label={appointment.status}
                        size="small"
                        sx={{
                          marginTop: "8px",
                          backgroundColor: "#FFF",
                          color:
                            appointment.status === "PRESENT"
                              ? "#1A535C"
                              : "#C23400",
                          fontFamily: "Montserrat, sans-serif",
                          fontSize: "10px",
                          fontWeight: 600,
                          height: "20px",
                        }}
                      />
                    </Box>
                  </ListItem>
                  <Divider />
                </Box>
              );
            })}
            {appointmentsForUI.filter(
              (apt) => apt.day === currentDate.getDate()
            ).length === 0 && (
              <ListItem>
                <ListItemText
                  primary="Nenhum compromisso para este dia"
                  primaryTypographyProps={{
                    fontFamily: "Roboto, sans-serif",
                    fontSize: "14px",
                    color: "#999",
                    textAlign: "center",
                  }}
                />
              </ListItem>
            )}
          </List>
        </Box>
      ) : (
        // Desktop/Tablet View - Grid do calendário
        <Box
          ref={calendarRef}
          sx={{
            flex: 1,
            overflow: "auto",
            backgroundColor: "#FFF",
          }}
        >
          {/* Days Header Row */}
          <Box
            sx={{
              display: "flex",
              position: "sticky",
              top: 0,
              backgroundColor: "#FFF",
              zIndex: 5,
              borderBottom: "2px solid #E0E0E0",
            }}
          >
            <Box
              sx={{
                width: "80px",
                flexShrink: 0,
                borderRight: "1px solid #E0E0E0",
                backgroundColor: "#FAFAFA",
              }}
            />
            {visibleDays.map((dayInfo, idx) => {
              const isToday =
                dayInfo.day === today.getDate() &&
                dayInfo.month === today.getMonth() + 1 &&
                dayInfo.year === today.getFullYear();

              return (
                <Box
                  key={idx}
                  sx={{
                    flex: 1,
                    minWidth: viewMode === "day" ? "auto" : "120px",
                    padding: "12px",
                    borderRight: "1px solid #E0E0E0",
                    backgroundColor: isToday
                      ? "rgba(26, 83, 92, 0.08)"
                      : "#FAFAFA",
                    textAlign: "center",
                  }}
                >
                  <Typography
                    sx={{
                      fontFamily: "Roboto, sans-serif",
                      fontSize: "11px",
                      fontWeight: 500,
                      color: isToday ? "#1A535C" : "#666",
                      marginBottom: "4px",
                      textTransform: "uppercase",
                    }}
                  >
                    {dayInfo.short}
                  </Typography>
                  <Typography
                    sx={{
                      fontFamily: "Roboto, sans-serif",
                      fontSize: isToday ? "28px" : "24px",
                      fontWeight: 700,
                      color: isToday ? "#1A535C" : "#000",
                      lineHeight: 1,
                    }}
                  >
                    {dayInfo.day}
                  </Typography>
                  <Typography
                    sx={{
                      fontFamily: "Roboto, sans-serif",
                      fontSize: "10px",
                      fontWeight: 500,
                      color: isToday ? "#1A535C" : "#666",
                      marginTop: "2px",
                      textTransform: "uppercase",
                    }}
                  >
                    {new Date(
                      dayInfo.year,
                      dayInfo.month - 1,
                      dayInfo.day
                    ).toLocaleDateString("pt-BR", { month: "short" })}
                  </Typography>
                </Box>
              );
            })}
          </Box>

          {/* Time Rows */}
          <Box sx={{ position: "relative" }}>
            {HOURS.map((hour, hourIdx) => {
              // Calcular posição da linha de hora atual considerando minutos
              const isCurrentHourBlock =
                hourIdx === currentHour &&
                currentDate.getDate() === today.getDate() &&
                currentDate.getMonth() === today.getMonth() &&
                currentDate.getFullYear() === today.getFullYear();
              const currentTimeLinePosition = isCurrentHourBlock
                ? (currentMinutes / 60) * 112 // 112px é a altura de cada célula (minHeight)
                : 0;

              return (
                <Box
                  key={hour}
                  sx={{
                    display: "flex",
                    minHeight: "112px",
                    position: "relative",
                  }}
                >
                  {/* Indicador de hora atual */}
                  {isCurrentHourBlock && (
                    <Box
                      sx={{
                        position: "absolute",
                        top: `${currentTimeLinePosition}px`,
                        left: "80px",
                        right: 0,
                        height: "2px",
                        backgroundColor: "#EA4335",
                        zIndex: 10,
                        "&::before": {
                          content: '""',
                          position: "absolute",
                          left: "-6px",
                          top: "-5px",
                          width: "12px",
                          height: "12px",
                          borderRadius: "50%",
                          backgroundColor: "#EA4335",
                        },
                      }}
                    />
                  )}

                  {/* Hour Label */}
                  <Box
                    sx={{
                      width: "80px",
                      flexShrink: 0,
                      padding: "8px",
                      display: "flex",
                      alignItems: "flex-start",
                      justifyContent: "center",
                      borderRight: "1px solid #E0E0E0",
                      backgroundColor: "#FAFAFA",
                      position: "relative",
                      "&::after": {
                        content: '""',
                        position: "absolute",
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: "1px",
                        backgroundColor: "#E0E0E0",
                      },
                    }}
                  >
                    <Typography
                      sx={{
                        fontFamily: "Roboto, sans-serif",
                        fontSize: "11px",
                        fontWeight: 500,
                        color: hourIdx === currentHour ? "#EA4335" : "#70757a",
                        textTransform: "uppercase",
                      }}
                    >
                      {hour}
                    </Typography>
                  </Box>

                  {/* Day Cells */}
                  {visibleDays.map((dayInfo, dayIdx) => {
                    // Buscar TODOS os agendamentos desta célula (dia + hora)
                    const appointmentsInCell = appointmentsForUI.filter(
                      (apt) => apt.day === dayInfo.day && apt.hour === hourIdx
                    );

                    const isToday =
                      dayInfo.day === today.getDate() &&
                      dayInfo.month === today.getMonth() + 1 &&
                      dayInfo.year === today.getFullYear();

                    return (
                      <Box
                        key={dayIdx}
                        sx={{
                          flex: 1,
                          minWidth: viewMode === "day" ? "auto" : "120px",
                          borderRight:
                            dayIdx === visibleDays.length - 1
                              ? "none"
                              : "1px solid #DADCE0",
                          backgroundColor: isToday
                            ? "rgba(26, 83, 92, 0.02)"
                            : "#FFF",
                          position: "relative",
                          cursor:
                            appointmentsInCell.length > 0
                              ? "pointer"
                              : "default",
                          transition: "background-color 0.2s ease",
                          overflow: "visible",
                          "&::after": {
                            content: '""',
                            position: "absolute",
                            bottom: 0,
                            left: 0,
                            right: 0,
                            height: "1px",
                            backgroundColor: "#DADCE0",
                          },
                          "&:hover": {
                            backgroundColor:
                              appointmentsInCell.length > 0
                                ? isToday
                                  ? "rgba(26, 83, 92, 0.08)"
                                  : "#F8F9FA"
                                : isToday
                                  ? "rgba(26, 83, 92, 0.04)"
                                  : "#F8F9FA",
                          },
                        }}
                      >
                        {appointmentsInCell.map((appointment, aptIdx) => {
                          // Calcular offset de minutos para posicionar corretamente o agendamento
                          const [hour, minutes] = appointment.startTime
                            .split(":")
                            .map(Number);
                          const minuteOffset = (minutes / 60) * 112; // 112px é a altura da célula

                          // Verificar se há outros agendamentos no MESMO minuto exato
                          const appointmentsAtSameTime =
                            appointmentsInCell.filter(
                              (apt) => apt.startTime === appointment.startTime
                            );
                          const totalAtSameTime = appointmentsAtSameTime.length;
                          const indexAtSameTime =
                            appointmentsAtSameTime.findIndex(
                              (apt) => apt.id === appointment.id
                            );

                          // Calcular largura e posição horizontal apenas para agendamentos no MESMO minuto
                          const widthPercent =
                            totalAtSameTime > 1 ? 100 / totalAtSameTime : 100;
                          const leftPercent =
                            totalAtSameTime > 1
                              ? (indexAtSameTime / totalAtSameTime) * 100
                              : 0;

                          return (
                            <Box
                              key={appointment.id}
                              onClick={() =>
                                handleAppointmentClick(appointment)
                              }
                              sx={{
                                width: `${widthPercent}%`,
                                left: `${leftPercent}%`,
                                height: `${(appointment.durationMin / 60) * 112}px`, // Altura em pixels baseada na duração
                                top: `${minuteOffset}px`, // Posicionar baseado nos minutos de início
                                padding:
                                  appointment.durationMin <= 30
                                    ? "4px 6px"
                                    : "8px",
                                borderRadius: "6px",
                                backgroundColor: "#1A535C",
                                borderLeft: "4px solid #0D3D44",
                                cursor: "pointer",
                                transition: "all 0.2s ease",
                                position: "absolute",
                                zIndex: 1,
                                display: "flex",
                                flexDirection: "column",
                                justifyContent: "space-between",
                                overflow: "hidden",
                                "&:hover": {
                                  backgroundColor: "#215761",
                                  transform: "translateY(-1px)",
                                  boxShadow:
                                    "0 4px 12px rgba(26, 83, 92, 0.25)",
                                },
                              }}
                            >
                              <div>
                                <Box
                                  sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 0.5,
                                  }}
                                >
                                  <Typography
                                    sx={{
                                      fontFamily: "Montserrat, sans-serif",
                                      fontSize:
                                        appointment.durationMin <= 30
                                          ? "11px"
                                          : "13px",
                                      fontWeight: 600,
                                      color: "#FFF",
                                      lineHeight:
                                        appointment.durationMin <= 30
                                          ? 1.1
                                          : 1.2,
                                      overflow: "hidden",
                                      textOverflow: "ellipsis",
                                      whiteSpace: "nowrap",
                                    }}
                                  >
                                    {appointment.patientName}
                                  </Typography>
                                </Box>
                                <Typography
                                  sx={{
                                    fontFamily: "Roboto, sans-serif",
                                    fontSize:
                                      appointment.durationMin <= 30
                                        ? "9px"
                                        : "11px",
                                    fontWeight: 500,
                                    color: "rgba(255, 255, 255, 0.9)",
                                    marginBottom:
                                      appointment.durationMin <= 30
                                        ? "1px"
                                        : "6px",
                                    lineHeight:
                                      appointment.durationMin <= 30 ? 1.1 : 1.2,
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    whiteSpace: "nowrap",
                                  }}
                                >
                                  {appointment.startTime} -{" "}
                                  {appointment.endTime}
                                </Typography>
                              </div>
                              <Chip
                                label={STATUS_MAP[appointment.status]}
                                size="small"
                                sx={{
                                  backgroundColor: "#FFF",
                                  color:
                                    appointment.status === "PRESENT"
                                      ? "#1A535C"
                                      : "#C23400",
                                  fontFamily: "Montserrat, sans-serif",
                                  fontSize:
                                    appointment.durationMin <= 30
                                      ? "8px"
                                      : "10px",
                                  fontWeight: 600,
                                  height:
                                    appointment.durationMin <= 30
                                      ? "16px"
                                      : "20px",
                                  "& .MuiChip-label": {
                                    padding:
                                      appointment.durationMin <= 30
                                        ? "0 4px"
                                        : "0 6px",
                                  },
                                }}
                              />
                            </Box>
                          );
                        })}
                      </Box>
                    );
                  })}
                </Box>
              );
            })}
          </Box>
        </Box>
      )}

      {/* Attendance Modal */}
      <Dialog
        open={modalOpen}
        onClose={handleCloseModal}
        maxWidth="md"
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
          {isEditingAppointment ? "Reagendar Consulta" : "Registrar Presença"}
        </DialogTitle>
        <DialogContent
          sx={{
            paddingTop: "12px",
          }}
        >
          {!isEditingAppointment ? (
            <>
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
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "12px",
                  }}
                >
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
                      Dia: {selectedAppointment.date}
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
                      Horário: {selectedAppointment.startTime} -{" "}
                      {selectedAppointment.endTime}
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
                      Tipo: {selectedAppointment.type}
                    </Typography>
                  </Box>
                </Box>
              )}
            </>
          ) : (
            <>
              <Typography
                sx={{
                  fontFamily: "Roboto, sans-serif",
                  fontSize: "14px",
                  color: "rgba(0, 0, 0, 0.60)",
                  marginBottom: "16px",
                }}
              >
                Altere a data e horário da consulta
              </Typography>

              {selectedAppointment && (
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "16px",
                  }}
                >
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
                      Paciente: {selectedAppointment.patientName}
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: "12px",
                    }}
                  >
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
                        Nova Data
                      </Typography>
                      <TextField
                        fullWidth
                        type="date"
                        value={editFormData.date}
                        onChange={(e) =>
                          setEditFormData((prev) => ({
                            ...prev,
                            date: e.target.value,
                          }))
                        }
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
                        Novo Horário
                      </Typography>
                      <TextField
                        fullWidth
                        type="time"
                        value={editFormData.time}
                        onChange={(e) =>
                          setEditFormData((prev) => ({
                            ...prev,
                            time: e.target.value,
                          }))
                        }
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
                      type="number"
                      value={editFormData.duration}
                      onChange={(e) =>
                        setEditFormData((prev) => ({
                          ...prev,
                          duration: e.target.value,
                        }))
                      }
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
              )}
            </>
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
          {!isEditingAppointment ? (
            <>
              <Button
                onClick={handleCloseModal}
                sx={{
                  fontFamily: "Roboto, sans-serif",
                  fontSize: "12px",
                  fontWeight: 500,
                  textTransform: "none",
                  color: "#FFF",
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
                onClick={handleEditAppointment}
                sx={{
                  fontFamily: "Roboto, sans-serif",
                  fontSize: "12px",
                  fontWeight: 500,
                  textTransform: "none",
                  color: "#FFF",
                  backgroundColor: "#FF9800",
                  padding: "8px 22px",
                  minWidth: "100px",
                  borderRadius: "4px",
                  "&:hover": {
                    backgroundColor: "#F57C00",
                  },
                }}
                variant="contained"
              >
                Reagendar
              </Button>
              {selectedAppointment?.status !== "ABSENT" && (
                <Button
                  onClick={() => handleRegisterPresence("ABSENT")}
                  sx={{
                    fontFamily: "Roboto, sans-serif",
                    fontSize: "12px",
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
              )}
              {selectedAppointment?.status !== "SCHEDULED" && (
                <Button
                  onClick={() => handleRegisterPresence("SCHEDULED")}
                  sx={{
                    fontFamily: "Roboto, sans-serif",
                    fontSize: "12px",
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
                  Voltar a Agendado
                </Button>
              )}
              {selectedAppointment?.status !== "PRESENT" && (
                <Button
                  onClick={() => handleRegisterPresence("PRESENT")}
                  sx={{
                    fontFamily: "Roboto, sans-serif",
                    fontSize: "12px",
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
                  Compareceu
                </Button>
              )}
              <Button
                onClick={handleStartSession}
                sx={{
                  fontFamily: "Roboto, sans-serif",
                  fontSize: "12px",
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
                disabled={(() => {
                  if (!selectedAppointment) return true;

                  const [day, month, year] =
                    selectedAppointment.date.split("/");
                  const [startHour, startMin] = selectedAppointment.startTime
                    .split(":")
                    .map(Number);

                  const appointmentStart = new Date(
                    Number(year),
                    Number(month) - 1,
                    Number(day),
                    startHour,
                    startMin
                  );

                  const appointmentEnd = new Date(
                    appointmentStart.getTime() +
                      selectedAppointment.durationMin * 60000
                  );

                  const now = new Date();
                  const earliestStart = new Date(
                    appointmentStart.getTime() - minutesTolerance * 60000
                  );
                  const latestEnd = new Date(appointmentEnd.getTime());

                  return now < earliestStart || now > latestEnd;
                })()}
              >
                Iniciar Sessão
              </Button>
            </>
          ) : (
            <>
              <Button
                onClick={handleCancelEdit}
                sx={{
                  fontFamily: "Roboto, sans-serif",
                  fontSize: "12px",
                  fontWeight: 500,
                  textTransform: "none",
                  color: "#FFF",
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
                onClick={handleSaveReschedule}
                sx={{
                  fontFamily: "Roboto, sans-serif",
                  fontSize: "12px",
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
                Salvar
              </Button>
            </>
          )}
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
            <Box sx={{ display: "flex", gap: "8px" }}>
              <Autocomplete
                fullWidth
                options={patients}
                getOptionLabel={(option) => option.fullName}
                value={selectedPatient}
                onChange={(e, newValue) => setSelectedPatient(newValue)}
                onInputChange={(e, value) => handlePatientSearch(value)}
                loading={patientSearchLoading}
                noOptionsText="Digite para buscar pacientes"
                renderInput={(params) => (
                  <TextField
                    {...params}
                    placeholder="Buscar paciente..."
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
                )}
                sx={{
                  "& .MuiAutocomplete-listbox": {
                    maxHeight: "200px",
                  },
                }}
              />
              <Button
                onClick={handleOpenNewPatientModal}
                variant="outlined"
                sx={{
                  fontFamily: "Roboto, sans-serif",
                  fontSize: "14px",
                  fontWeight: 500,
                  textTransform: "none",
                  color: "#1A535C",
                  borderColor: "#1A535C",
                  padding: "10px 16px",
                  minWidth: "120px",
                  borderRadius: "4px",
                  "&:hover": {
                    backgroundColor: "rgba(26, 83, 92, 0.05)",
                    borderColor: "#215761",
                  },
                }}
              >
                + Novo
              </Button>
            </Box>
          </Box>

          {/* Data */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "12px",
            }}
          >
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
              onChange={(e) =>
                handleFormChange("appointmentType", e.target.value)
              }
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
