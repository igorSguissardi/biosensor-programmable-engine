import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardHeader from "@mui/material/CardHeader";
import LinearProgress from "@mui/material/LinearProgress";
import Chip from "@mui/material/Chip";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import PauseIcon from "@mui/icons-material/Pause";
import SkipNextIcon from "@mui/icons-material/SkipNext";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import GestureIcon from "@mui/icons-material/Gesture";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import { sessionsService, Session } from "../services/sessionsService";
import { plansService } from "../services/plansService";
import { patientsService } from "../services/patientsService";
import { appointmentsService } from "../services/appointmentsService";
import { bluetoothService, SensorData } from "../services/bluetooth";

interface Exercise {
  id: string;
  sessionExerciseId?: string; // ID do SessionExercise no backend
  name: string;
  icon: string;
  force: number;
  duration: number;
  repetitions: number;
  exerciseDefId: string;
  notes?: string;
}

// Mapear nomes de exercícios para ícones
const getExerciseIcon = (name: string): string => {
  const iconMap: Record<string, string> = {
    "Pinça Polpa-Polpa": "👌",
    "Pinça Trípode": "🤏",
    "Preensão Palmar": "✊",
    "Preensão Lateral": "👍",
    Gancho: "🪝",
  };
  return iconMap[name] || "🤲";
};

export default function RehabilitationSession() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [currentRepetition, setCurrentRepetition] = useState(1);
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentForce, setCurrentForce] = useState(0);
  const [sensorData, setSensorData] = useState<
    {
      time: string;
      value: number;
      status: string;
      hand: string;
      finger: string;
    }[]
  >([]);

  // Novos estados para integração
  const [session, setSession] = useState<Session | null>(null);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [patientName, setPatientName] = useState<string>("");
  const [appointmentDate, setAppointmentDate] = useState<string>("");

  // Estados para armazenamento local de telemetria
  const [telemetryBuffer, setTelemetryBuffer] = useState<
    Array<{
      timestamp: string;
      payload: Record<string, unknown>;
    }>
  >([]);
  const [isBluetoothConnected, setIsBluetoothConnected] = useState(false);
  const [latestSensorData, setLatestSensorData] = useState<SensorData | null>(
    null
  );

  // Estados para rastrear dados de cada exercício
  const [exerciseForceData, setExerciseForceData] = useState<number[]>([]); // Forças coletadas no exercício atual
  const [exerciseStartTime, setExerciseStartTime] = useState<Date | null>(null);

  // Estados para execução do código gerado (TOYA)
  const [isCompilerMode, setIsCompilerMode] = useState(false);
  const [toyaSessionId, setToyaSessionId] = useState<string | null>(null);
  const [toyaEvents, setToyaEvents] = useState<any[]>([]);
  const [activePlan, setActivePlan] = useState<any>(null);
  const [showDecisionModal, setShowDecisionModal] = useState(false);
  const [decisionExerciseName, setDecisionExerciseName] = useState("");

  // Refs para rastrear event listeners TOYA (padrão do CodeRunner)
  const toyaEventListenersRef = useRef<{ type: string; listener: EventListener }[]>([]);
  const toyaExecutionIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const currentExercise = exercises[currentExerciseIndex];
  const totalExercises = exercises.length;
  const totalRepetitions = currentExercise?.repetitions || 1;

  // Refs para acessar valores atualizados dentro do callback do Bluetooth
  const isRunningRef = useRef(isRunning);
  const sessionRef = useRef<Session | null>(null);
  const currentExerciseRef = useRef<Exercise | undefined>(undefined);
  const currentRepetitionRef = useRef(currentRepetition);

  // Ref para evitar chamadas duplicadas (React Strict Mode)
  const sessionInitializedRef = useRef(false);

  // Ref para evitar injeção duplicada de código TOYA
  const toyaCodeInjectedRef = useRef(false);

  /**
   * Cleanup da execução TOYA (padrão do CodeRunner)
   * Limpa intervals, remove script, remove listeners e deleta sessão do window
   */
  const cleanupToyaExecution = useCallback(() => {
    console.log("[TOYA Cleanup] Iniciando limpeza...");

    // Limpar interval de busca
    if (toyaExecutionIntervalRef.current) {
      clearInterval(toyaExecutionIntervalRef.current);
      toyaExecutionIntervalRef.current = null;
    }

    // Remover script
    const existingScript = document.getElementById("toya-generated-script");
    if (existingScript) {
      existingScript.remove();
      console.log("[TOYA Cleanup] Script removido do DOM");
    }

    // Limpar event emitter do window
    if (toyaSessionId) {
      const eventEmitter = (window as any)[toyaSessionId] as EventTarget | undefined;
      if (eventEmitter) {
        // Remover todos os listeners registrados
        toyaEventListenersRef.current.forEach(({ type, listener }) => {
          eventEmitter.removeEventListener(type, listener);
        });
        delete (window as any)[toyaSessionId];
        console.log("[TOYA Cleanup] Session removida do window:", toyaSessionId);
      }
    }

    // Limpar lista de listeners
    toyaEventListenersRef.current = [];

    // Limpar exercícios do window
    if ((window as any).exercicios) {
      delete (window as any).exercicios;
    }

    // Reset da flag de injeção
    toyaCodeInjectedRef.current = false;

    console.log("[TOYA Cleanup] Limpeza concluída");
  }, [toyaSessionId]);

  useEffect(() => {
    isRunningRef.current = isRunning;
  }, [isRunning]);

  // Effect para injetar e iniciar o código TOYA quando a sessão começar
  // Refatorado seguindo o padrão do CodeRunner que funciona 100%
  useEffect(() => {
    // Guard para evitar injeção duplicada (React StrictMode)
    if (toyaCodeInjectedRef.current) {
      console.log("⚠️ Código TOYA já injetado - ignorando chamada duplicada");
      return;
    }

    // Só injetar se todas as condições forem atendidas
    if (
      !isRunning ||
      !isCompilerMode ||
      toyaSessionId ||
      !activePlan?.generatedJsCode
    ) {
      return;
    }

    // Marcar como injetado ANTES de fazer qualquer operação
    toyaCodeInjectedRef.current = true;

    console.log("🚀 [TOYA] Iniciando execução do código TOYA...");

    // PASSO 1: Limpeza completa antes de injetar (padrão CodeRunner)
    // Limpar exercícios anteriores
    if ((window as any).exercicios) {
      delete (window as any).exercicios;
    }

    // Limpar TODAS as sessões TOYA anteriores do window
    Object.keys(window)
      .filter((k) => k.startsWith("toya_session_"))
      .forEach((k) => {
        console.log("🗑️ [TOYA] Removendo sessão anterior:", k);
        delete (window as any)[k];
      });

    // Remover script anterior se existir
    const existingScript = document.getElementById("toya-generated-script");
    if (existingScript) {
      existingScript.remove();
    }

    // Limpar exercícios do state apenas se em modo compilador puro
    // (evita conflito com exercícios carregados do backend)
    if (!activePlan.items || activePlan.items.length === 0) {
      setExercises([]);
    }

    // PASSO 2: Criar e injetar o script (padrão CodeRunner)
    try {
      const script = document.createElement("script");
      script.textContent = activePlan.generatedJsCode;
      script.type = "text/javascript";
      script.id = "toya-generated-script";
      document.body.appendChild(script);
      console.log("✅ [TOYA] Script injetado no DOM");

      // PASSO 3: Polling para detectar sessão TOYA (padrão CodeRunner - 50ms interval)
      toyaExecutionIntervalRef.current = setInterval(() => {
        const keys = Object.keys(window).filter((k) =>
          k.startsWith("toya_session_")
        );

        if (keys.length > 0) {
          // Pegar a sessão mais recente (última criada)
          const latestSessionId = keys[keys.length - 1];
          console.log("✓ [TOYA] Sessão detectada:", latestSessionId);

          // Parar o interval imediatamente
          if (toyaExecutionIntervalRef.current) {
            clearInterval(toyaExecutionIntervalRef.current);
            toyaExecutionIntervalRef.current = null;
          }

          // Configurar listeners e atualizar estado
          setToyaSessionId(latestSessionId);
          setupToyaListeners(latestSessionId);
        }
      }, 50); // 50ms como no CodeRunner

      // PASSO 4: Polling separado para exercícios do window.exercicios
      const exercisesInterval = setInterval(() => {
        const globalExercises = (window as any).exercicios;
        if (globalExercises && Object.keys(globalExercises).length > 0) {
          console.log("✓ [TOYA] Exercícios detectados:", Object.keys(globalExercises).length);

          const loadedExercises: Exercise[] = Object.values(globalExercises).map(
            (ex: any) => ({
              id: ex.id.toString(),
              name: ex.nome || "Exercício",
              icon: getExerciseIcon(ex.nome || ""),
              force: ex.forca_alvo || 0,
              duration: ex.tempo_execucao || 0,
              repetitions: ex.repeticoes || 1,
              exerciseDefId: "",
              notes: "",
            })
          );

          // Ordenar por ID
          loadedExercises.sort((a, b) => parseInt(a.id) - parseInt(b.id));

          setExercises((prev) => {
            // Evitar duplicatas
            const existingIds = new Set(prev.map((e) => e.id));
            const newExercises = loadedExercises.filter(
              (e) => !existingIds.has(e.id)
            );
            return newExercises.length > 0 ? [...prev, ...newExercises] : prev;
          });
        }
      }, 500);

      // PASSO 5: Timeout de segurança (5 segundos como no CodeRunner)
      const timeoutId = setTimeout(() => {
        if (toyaExecutionIntervalRef.current) {
          clearInterval(toyaExecutionIntervalRef.current);
          toyaExecutionIntervalRef.current = null;
        }
        clearInterval(exercisesInterval);

        // Verificar se encontrou a sessão
        const keys = Object.keys(window).filter((k) =>
          k.startsWith("toya_session_")
        );
        if (keys.length === 0) {
          console.error("❌ [TOYA] Timeout: Sessão não encontrada após 5s");
          setError("Erro: não foi possível iniciar o código TOYA");
          setIsRunning(false);
          toyaCodeInjectedRef.current = false;
        }
      }, 5000);

      // Cleanup function
      return () => {
        if (toyaExecutionIntervalRef.current) {
          clearInterval(toyaExecutionIntervalRef.current);
          toyaExecutionIntervalRef.current = null;
        }
        clearInterval(exercisesInterval);
        clearTimeout(timeoutId);
      };
    } catch (e) {
      console.error("❌ [TOYA] Erro ao executar código:", e);
      setError("Erro ao executar código do plano.");
      setIsRunning(false);
      toyaCodeInjectedRef.current = false;
    }
  }, [isRunning, isCompilerMode, toyaSessionId, activePlan]);

  useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  useEffect(() => {
    currentExerciseRef.current = currentExercise;
  }, [currentExercise]);

  useEffect(() => {
    currentRepetitionRef.current = currentRepetition;
  }, [currentRepetition]);

  const overallProgress = currentExercise
    ? Math.round(
        (currentExerciseIndex * 100 +
          (currentRepetition - 1) * (100 / currentExercise.repetitions)) /
          totalExercises
      )
    : 0;

  /**
   * HOOK: Inicializar Sessão
   *
   * Ao carregar a página:
   * 1. Busca informações do paciente
   * 2. Busca plano ativo do paciente
   * 3. Cria sessão no backend
   * 4. Carrega exercícios do plano
   */
  useEffect(() => {
    const initializeSession = async () => {
      // Evitar execução duplicada (React Strict Mode double-invoke)
      if (sessionInitializedRef.current) {
        console.log("⚠️ Sessão já inicializada - ignorando chamada duplicada");
        return;
      }

      if (!id) {
        setError("ID do paciente não encontrado");
        setLoading(false);
        return;
      }

      try {
        // Marcar como iniciada ANTES de fazer qualquer operação
        sessionInitializedRef.current = true;
        setLoading(true);

        // 1. Buscar informações do paciente
        const patient = await patientsService.getPatientById(id);
        setPatientName(patient.fullName);

        // 2. Buscar plano ativo atual do paciente
        let plan;
        try {
          plan = await plansService.getCurrentActivePlan(id);
          setActivePlan(plan);
        } catch (error) {
          setError(
            "Este paciente não possui um plano de exercícios ativo. Por favor, crie um plano antes de iniciar a sessão."
          );
          setLoading(false);
          return;
        }

        if ((!plan.items || plan.items.length === 0) && !plan.generatedJsCode) {
          setError(
            "O plano ativo não possui exercícios. Por favor, adicione exercícios ao plano antes de iniciar a sessão."
          );
          setLoading(false);
          return;
        }

        // 3. Buscar próximo appointment disponível para este paciente (OBRIGATÓRIO)
        let appointmentId: string | undefined;
        let existingSession: any = null;
        let selectedAppointment: any = null;

        try {
          const today = new Date();
          // Normalizar para início do dia
          today.setHours(0, 0, 0, 0);
          const todayStr = today.toISOString().split("T")[0];

          const appointments = await appointmentsService.listWeeklyAppointments(
            todayStr,
            id
          );

          // Buscar o próximo appointment disponível (hoje ou futuro)
          // que NÃO tenha sessão completada/cancelada
          const availableAppointments = appointments.filter((apt) => {
            if (apt.patientId !== id) return false;

            const aptDate = new Date(apt.date);
            aptDate.setHours(0, 0, 0, 0);

            // Só considera agendamentos de hoje em diante
            if (aptDate < today) return false;

            // Se não tem sessão, está disponível
            if (!apt.session) return true;

            // Se tem sessão CREATED ou RUNNING, está disponível
            const status = apt.session.status;
            return status === "CREATED" || status === "RUNNING";
          });

          // Ordena por data (mais próximo primeiro)
          availableAppointments.sort(
            (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
          );

          console.log(
            "Agendamentos disponíveis encontrados:",
            availableAppointments.length
          );
          console.log(
            "Todos os agendamentos:",
            appointments.map((a) => ({
              id: a.id,
              date: a.date,
              patientId: a.patientId,
              sessionStatus: a.session?.status || "sem sessão",
            }))
          );

          selectedAppointment = availableAppointments[0];

          if (!selectedAppointment) {
            setError(
              "Não há agendamento disponível. Todos os agendamentos existentes já possuem sessões concluídas. Por favor, crie um novo agendamento para iniciar uma sessão."
            );
            setLoading(false);
            return;
          }

          appointmentId = selectedAppointment.id;
          const aptDate = new Date(selectedAppointment.date);
          const aptDateStr = aptDate.toLocaleDateString("pt-BR");
          setAppointmentDate(aptDateStr);
          console.log(
            "Agendamento selecionado:",
            appointmentId,
            "data:",
            aptDateStr
          );
          console.log(
            "Appointment completo:",
            JSON.stringify(selectedAppointment, null, 2)
          );
          console.log(
            "selectedAppointment.session =",
            selectedAppointment.session
          );

          // Verificar se já existe uma sessão para este appointment
          if (selectedAppointment.session) {
            const sessionStatus = selectedAppointment.session.status;

            // Esta validação não deveria acontecer aqui porque já filtramos acima
            // mas deixamos como segurança extra
            if (sessionStatus === "COMPLETED") {
              setError(
                "Este agendamento já possui uma sessão concluída. Por favor, crie um novo agendamento para iniciar outra sessão."
              );
              setLoading(false);
              return;
            }

            if (sessionStatus === "CANCELLED") {
              setError(
                "Este agendamento possui uma sessão cancelada. Por favor, crie um novo agendamento para iniciar outra sessão."
              );
              setLoading(false);
              return;
            }

            // Se CREATED ou RUNNING, pode reutilizar
            console.log(
              "✓ Sessão existente encontrada para este agendamento:",
              selectedAppointment.session.id
            );
            existingSession = selectedAppointment.session;
          } else {
            console.log(
              "⚠ Nenhuma sessão existente para este agendamento - criando nova"
            );
          }
        } catch (err) {
          console.error("Erro ao buscar appointment:", err);
          setError("Erro ao buscar agendamento. Por favor, tente novamente.");
          setLoading(false);
          return;
        }

        // 4. Usar sessão existente ou criar nova
        let newSession;

        if (existingSession) {
          // Buscar sessão completa do backend
          newSession = await sessionsService.getSessionById(existingSession.id);
          console.log("Reutilizando sessão existente:", newSession.id);
          console.log("Status da sessão:", newSession.status);
          console.log("Plano da sessão:", newSession.planId);
          console.log("Plano ativo atual:", plan.id);

          // Se sessão está CREATED (não iniciada) E o plano mudou, atualizar para usar plano ativo
          if (
            newSession.status === "CREATED" &&
            newSession.planId !== plan.id
          ) {
            console.log(
              "⚠️ Plano mudou! Atualizando sessão para usar plano ativo:",
              plan.id,
              plan.title
            );

            // Atualizar sessão para usar o novo plano
            newSession = await sessionsService.updateSession(newSession.id, {
              planId: plan.id,
            });

            console.log("✓ Sessão atualizada para plano ativo");
          }
        } else {
          // Criar nova sessão (appointmentId é obrigatório)
          if (!appointmentId) {
            setError(
              "Erro: agendamento não encontrado. Por favor, recarregue a página."
            );
            setLoading(false);
            return;
          }

          newSession = await sessionsService.createSession({
            patientId: id,
            planId: plan.id,
            appointmentId: appointmentId,
          });
          console.log(
            "Nova sessão criada:",
            newSession.id,
            "vinculada ao agendamento:",
            appointmentId
          );
        }

        setSession(newSession);

        // 5. Carregar exercícios e código gerado

        // Verificar se o plano tem código gerado
        if (plan.generatedJsCode) {
          console.log(
            "✓ Plano possui código gerado (TOYA). Ativando modo compilador."
          );
          setIsCompilerMode(true);
          // O código será executado apenas quando o usuário clicar em Iniciar
        }

        const loadedExercises: Exercise[] = [];

        // Se sessão já foi INICIADA (não está mais CREATED), manter exercícios existentes
        if (
          newSession.status !== "CREATED" &&
          newSession.exercises &&
          newSession.exercises.length > 0
        ) {
          // Sessão já foi iniciada - usar exercícios salvos
          console.log("Sessão já iniciada - carregando exercícios existentes");
          for (const exercise of newSession.exercises) {
            const exerciseDef = exercise.therapyPlanItem?.exerciseDef;
            const exerciseDefId = exercise.therapyPlanItem?.exerciseDefId || "";

            loadedExercises.push({
              id: exerciseDefId,
              sessionExerciseId: exercise.id,
              name: exerciseDef?.name || "Exercício",
              icon: getExerciseIcon(exerciseDef?.name || ""),
              force: exercise.targetForcePct,
              duration: exercise.durationSec,
              repetitions: exercise.repetitionsPlanned,
              exerciseDefId: exerciseDefId,
            });
          }
        } else {
          // Sessão está CREATED ou sem exercícios - criar/recriar do plano ATIVO
          console.log(
            "Criando exercícios do plano ATIVO:",
            plan.id,
            plan.title
          );

          if (!plan.items || plan.items.length === 0) {
            // Se não tiver itens mas tiver código gerado, tudo bem (modo compilador puro)
            if (!plan.generatedJsCode) {
              setError(
                "O plano ativo não possui exercícios. Por favor, adicione exercícios ao plano antes de iniciar a sessão."
              );
              setLoading(false);
              return;
            }
          }

          if (plan.items) {
            for (let i = 0; i < plan.items.length; i++) {
              const item = plan.items[i];

              // Criar exercício no backend
              const createdExercise = await sessionsService.createExercise(
                newSession.id,
                {
                  theraphyPlanItemId: item.id,
                  order: i + 1,
                  targetForcePct: item.targetForcePct,
                  durationSec: item.durationSec,
                  repetitionsPlanned: item.repetitions,
                }
              );

              loadedExercises.push({
                id: item.id,
                sessionExerciseId: createdExercise.id,
                name: item.exerciseDef?.name || "Exercício",
                icon: getExerciseIcon(item.exerciseDef?.name || ""),
                force: item.targetForcePct,
                duration: item.durationSec,
                repetitions: item.repetitions,
                exerciseDefId: item.exerciseDefId,
                notes: item.notes, // Passar notas para o exercício
              });
            }
          }

          console.log(
            "✓ Exercícios criados do plano ativo:",
            loadedExercises.map((ex) => ex.name)
          );
        }

        setExercises(loadedExercises);

        setLoading(false);
      } catch (err) {
        // Resetar flag em caso de erro para permitir retry
        sessionInitializedRef.current = false;
        const errorMessage =
          err instanceof Error ? err.message : "Erro ao inicializar sessão";
        setError(errorMessage);
        setLoading(false);
      }
    };

    initializeSession();
  }, [id]);

  /**
   * Configurar listeners para eventos TOYA
   * Refatorado seguindo o padrão do CodeRunner (com rastreamento de listeners)
   */
  const setupToyaListeners = useCallback((sid: string) => {
    const emitter = (window as any)[sid];
    if (!emitter) {
      console.error("[TOYA] EventEmitter não encontrado para:", sid);
      return;
    }

    console.log("✓ [TOYA] Configurando listeners para sessão:", sid);

    // Limpar listeners anteriores (padrão CodeRunner)
    toyaEventListenersRef.current = [];

    // Helper para adicionar listener e rastrear para limpeza posterior
    const addListener = (type: string, handler: (e: Event) => void) => {
      emitter.addEventListener(type, handler);
      toyaEventListenersRef.current.push({ type, listener: handler });
    };

    // Log genérico de todos os eventos
    const logEvent = (type: string, detail: Record<string, unknown>) => {
      setToyaEvents((prev) => [
        ...prev,
        { type, timestamp: Date.now(), detail },
      ]);
    };

    // Eventos de sessão
    addListener("session:start", (e: Event) => {
      const detail = (e as CustomEvent).detail;
      logEvent("session:start", detail);
      console.log("[TOYA] Sessão iniciada:", detail.name);
    });

    addListener("session:end", (e: Event) => {
      const detail = (e as CustomEvent).detail;
      logEvent("session:end", detail);
      console.log("[TOYA] Sessão finalizada:", detail.name);
      // Não finalizar automaticamente - deixar o usuário decidir
    });

    // Eventos de output
    addListener("output:show", (e: Event) => {
      const detail = (e as CustomEvent).detail;
      logEvent("output:show", detail);
    });

    addListener("input:request", (e: Event) => {
      const detail = (e as CustomEvent).detail;
      logEvent("input:request", detail);
    });

    // Eventos de luva/sensores
    addListener("glove:connecting", (e: Event) => {
      const detail = (e as CustomEvent).detail;
      logEvent("glove:connecting", detail);
    });

    addListener("glove:connected", (e: Event) => {
      const detail = (e as CustomEvent).detail;
      logEvent("glove:connected", detail);
      setIsBluetoothConnected(true);
    });

    addListener("glove:disconnected", (e: Event) => {
      logEvent("glove:disconnected", {});
      setIsBluetoothConnected(false);
    });

    addListener("glove:data", (e: Event) => {
      const detail = (e as CustomEvent).detail;
      const sensors = detail.sensors as number[];
      if (sensors && sensors.length >= 5) {
        // Atualizar dados dos sensores via evento TOYA
        const avgForce = sensors.reduce((a, b) => a + b, 0) / sensors.length;
        setCurrentForce(avgForce);
      }
    });

    addListener("glove:error", (e: Event) => {
      const detail = (e as CustomEvent).detail;
      logEvent("glove:error", detail);
      console.error("[TOYA] Erro na luva:", detail.error);
    });

    // Eventos de exercício
    addListener("exercise:created", (e: Event) => {
      const detail = (e as CustomEvent).detail;
      logEvent("exercise:created", detail);
      console.log("[TOYA] Exercício criado:", detail);

      setExercises((prev) => {
        // Verificar se já existe para evitar duplicatas
        if (prev.some((ex) => ex.id === String(detail.id))) return prev;

        const newExercise: Exercise = {
          id: String(detail.id),
          name: detail.name || "Exercício",
          icon: getExerciseIcon(detail.name || ""),
          force: detail.targetForce || 0,
          duration: detail.duration || 0,
          repetitions: detail.repetitions || 1,
          exerciseDefId: detail.exerciseDefId || "",
          notes: detail.description,
        };
        return [...prev, newExercise];
      });
    });

    addListener("exercise:prepared", (e: Event) => {
      const detail = (e as CustomEvent).detail;
      logEvent("exercise:prepared", detail);
      console.log("[TOYA] Exercício preparado:", detail.name);
    });

    addListener("exercise:start", (e: Event) => {
      const detail = (e as CustomEvent).detail;
      logEvent("exercise:start", detail);
      console.log("[TOYA] Exercício iniciado:", detail.name);

      // Encontrar e selecionar o exercício na lista
      if (detail.name || detail.id) {
        setExercises((prev) => {
          const index = prev.findIndex(
            (ex) => ex.name === detail.name || ex.id === String(detail.id)
          );

          if (index !== -1) {
            setCurrentExerciseIndex(index);
            // Atualizar detalhes se necessário
            if (detail.targetForce !== undefined) {
              const updated = [...prev];
              updated[index] = {
                ...updated[index],
                force: detail.targetForce,
                duration: detail.duration || updated[index].duration,
              };
              return updated;
            }
          } else {
            // Criar exercício temporário
            const newExercise: Exercise = {
              id: String(detail.id) || `temp-${Date.now()}`,
              name: detail.name || "Exercício",
              icon: getExerciseIcon(detail.name || ""),
              force: detail.targetForce || 0,
              duration: detail.duration || 0,
              repetitions: detail.repetitions || 1,
              exerciseDefId: "",
            };
            setCurrentExerciseIndex(prev.length);
            return [...prev, newExercise];
          }
          return prev;
        });
      }
    });

    addListener("exercise:progress", (e: Event) => {
      const detail = (e as CustomEvent).detail;
      // Atualizar força
      if (detail.averageForce !== undefined) {
        setCurrentForce(detail.averageForce);
      }
      // Atualizar progresso baseado no tempo
      if (detail.time !== undefined && currentExerciseRef.current) {
        const totalTimeMs = currentExerciseRef.current.duration;
        const progressPct = Math.min(100, (detail.time / totalTimeMs) * 100);
        setProgress(progressPct);
      }
    });

    addListener("exercise:repetition:start", (e: Event) => {
      const detail = (e as CustomEvent).detail;
      logEvent("exercise:repetition:start", detail);
      setCurrentRepetition(detail.repetition || 1);
      setProgress(0);
    });

    addListener("exercise:repetition:end", (e: Event) => {
      const detail = (e as CustomEvent).detail;
      logEvent("exercise:repetition:end", detail);
      console.log("[TOYA] Repetição concluída:", detail.repetition);
      setCurrentRepetition((detail.repetition || 0) + 1);
      setProgress(0);
    });

    addListener("exercise:end", (e: Event) => {
      const detail = (e as CustomEvent).detail;
      logEvent("exercise:end", detail);
      console.log("[TOYA] Exercício finalizado:", detail.name);
      setProgress(100);
    });

    addListener("exercise:decision_request", (e: Event) => {
      const detail = (e as CustomEvent).detail;
      logEvent("exercise:decision_request", detail);
      setDecisionExerciseName(detail.name || "Exercício");
      setShowDecisionModal(true);
    });

    addListener("control:action", (e: Event) => {
      const detail = (e as CustomEvent).detail;
      logEvent("control:action", detail);
    });

    console.log(`✓ [TOYA] ${toyaEventListenersRef.current.length} listeners configurados`);
  }, []);

  /**
   * HOOK: Conectar ao Bluetooth e Registrar Callback
   *
   * Registra um callback para receber dados dos sensores da luva em tempo real
   */
  useEffect(() => {
    console.log("Registrando callback de sensor Bluetooth");

    let sensorCallCount = 0;
    const handleSensorUpdate = (data: SensorData) => {
      sensorCallCount++;

      // Log a cada 5 chamadas para verificar se está recebendo dados
      if (sensorCallCount % 5 === 0) {
        console.log(
          `✓ Callback de sensor chamado ${sensorCallCount} vezes, isRunning: ${isRunningRef.current}`
        );
      }

      setLatestSensorData(data);
      setIsBluetoothConnected(true);

      // Calcula força média de todos os dedos
      const averageForce =
        (data.polegar +
          data.indicador +
          data.medio +
          data.anular +
          data.mindinho) /
        5;

      setCurrentForce(averageForce);

      // Log quando isRunning for true
      if (isRunningRef.current && sensorCallCount % 5 === 0) {
        console.log(
          `✓ Sensor ATIVO - averageForce: ${averageForce.toFixed(1)}%`
        );
      }

      // Armazena dados de força para cálculo de média do exercício
      if (isRunningRef.current) {
        setExerciseForceData((prev) => {
          const newData = [...prev, averageForce];
          if (newData.length % 10 === 0) {
            // Log a cada 10 leituras
            console.log(
              `✓ Dados de força coletados: ${newData.length} leituras, média atual: ${Math.round(newData.reduce((a, b) => a + b, 0) / newData.length)}%`
            );
          }
          return newData;
        });
      }

      // Adiciona ao buffer de telemetria (armazenamento local)
      if (sessionRef.current && isRunningRef.current) {
        const telemetryEntry = {
          timestamp: new Date().toISOString(),
          payload: {
            polegar: data.polegar,
            indicador: data.indicador,
            medio: data.medio,
            anular: data.anular,
            mindinho: data.mindinho,
            rawPolegar: data.rawValues.polegar,
            rawIndicador: data.rawValues.indicador,
            rawMedio: data.rawValues.medio,
            rawAnular: data.rawValues.anular,
            rawMindinho: data.rawValues.mindinho,
            averageForce,
            exerciseId: currentExerciseRef.current?.id,
            exerciseDefId: currentExerciseRef.current?.exerciseDefId,
            exerciseName: currentExerciseRef.current?.name,
            repetition: currentRepetitionRef.current,
            targetForce: currentExerciseRef.current?.force,
            sessionId: sessionRef.current.id,
          } as Record<string, unknown>,
        };

        setTelemetryBuffer((prev) => {
          const newBuffer = [...prev, telemetryEntry];
          if (newBuffer.length % 10 === 0) {
            console.log(
              `✓ Telemetria adicionada ao buffer: ${newBuffer.length} leituras (avg força: ${averageForce.toFixed(1)}%)`
            );
          }

          // Envia telemetria para o backend a cada 50 leituras para evitar perda de dados
          if (newBuffer.length >= 50) {
            const sessionId = sessionRef.current?.id;
            if (sessionId) {
              console.log(
                `📤 Enviando ${newBuffer.length} leituras de telemetria para o backend...`
              );
              sessionsService
                .sendTelemetry(sessionId, {
                  readings: newBuffer,
                })
                .then(() => {
                  console.log("✓ Telemetria enviada com sucesso");
                  // Limpa o buffer após envio bem-sucedido
                  setTelemetryBuffer([]);
                })
                .catch((err) => {
                  console.error("❌ Erro ao enviar telemetria:", err);
                  // Mantém o buffer em caso de erro para tentar novamente depois
                });
            }
          }

          return newBuffer;
        });

        // Atualiza UI com dados da luva - mostra os 5 dedos
        const now = new Date().toLocaleTimeString("pt-BR");
        const targetForce = currentExerciseRef.current?.force || 0;

        const fingerData = [
          { name: "Polegar", value: data.polegar },
          { name: "Indicador", value: data.indicador },
          { name: "Médio", value: data.medio },
          { name: "Anular", value: data.anular },
          { name: "Mindinho", value: data.mindinho },
        ];

        setSensorData(
          fingerData.map((finger) => ({
            time: now,
            value: finger.value,
            status: finger.value >= targetForce * 0.9 ? "✓ OK" : "↑ Aumentar",
            hand: "Luva",
            finger: finger.name,
          }))
        );
      }
    };

    // Registra callback
    bluetoothService.onSensorUpdate(handleSensorUpdate);
    console.log("Callback de sensor registrado com sucesso");

    // Cleanup: remove callback ao desmontar
    return () => {
      console.log("Removendo callback de sensor");
      bluetoothService.offSensorUpdate(handleSensorUpdate);
    };
  }, []); // Array vazio - callback registrado apenas uma vez, usando refs para acessar valores atualizados

  /**
   * HOOK: Cleanup do TOYA ao desmontar componente (padrão CodeRunner)
   */
  useEffect(() => {
    return () => {
      console.log("[TOYA] Componente desmontando - executando cleanup");
      cleanupToyaExecution();
    };
  }, [cleanupToyaExecution]);

  /**
   * HOOK: Controlar Exercício em Execução
   */
  useEffect(() => {
    // Se estiver em modo compilador, não usar o loop de progresso legado
    if (isCompilerMode) return;

    let interval: NodeJS.Timeout;
    if (isRunning && progress < 100) {
      interval = setInterval(() => {
        setProgress((prev) => {
          const newProgress = prev + 100 / currentExercise.duration;
          if (newProgress >= 100) {
            setIsRunning(false);
            handleRepetitionComplete();
            return 100;
          }
          return newProgress;
        });

        // Se não há conexão Bluetooth, simula dados (modo fallback)
        if (!isBluetoothConnected) {
          // Simula valores para cada dedo
          const simulatedFingers = {
            polegar: Math.random() * currentExercise.force * 1.2,
            indicador: Math.random() * currentExercise.force * 1.2,
            medio: Math.random() * currentExercise.force * 1.2,
            anular: Math.random() * currentExercise.force * 1.2,
            mindinho: Math.random() * currentExercise.force * 1.2,
          };

          const simulatedForce =
            (simulatedFingers.polegar +
              simulatedFingers.indicador +
              simulatedFingers.medio +
              simulatedFingers.anular +
              simulatedFingers.mindinho) /
            5;

          setCurrentForce(simulatedForce);

          // Armazenar dados de força para cálculo de média (igual ao modo Bluetooth)
          setExerciseForceData((prev) => [...prev, simulatedForce]);

          const now = new Date().toLocaleTimeString("pt-BR");
          const targetForce = currentExercise.force;

          const fingerData = [
            { name: "Polegar", value: simulatedFingers.polegar },
            { name: "Indicador", value: simulatedFingers.indicador },
            { name: "Médio", value: simulatedFingers.medio },
            { name: "Anular", value: simulatedFingers.anular },
            { name: "Mindinho", value: simulatedFingers.mindinho },
          ];

          setSensorData(
            fingerData.map((finger) => ({
              time: now,
              value: finger.value,
              status: finger.value >= targetForce * 0.9 ? "✓ OK" : "↑ Aumentar",
              hand: "Simulado",
              finger: finger.name,
            }))
          );

          // Armazena telemetria simulada localmente
          const telemetryEntry = {
            timestamp: new Date().toISOString(),
            payload: {
              polegar: simulatedFingers.polegar,
              indicador: simulatedFingers.indicador,
              medio: simulatedFingers.medio,
              anular: simulatedFingers.anular,
              mindinho: simulatedFingers.mindinho,
              averageForce: simulatedForce,
              targetForce: currentExercise.force,
              exerciseId: currentExercise.id,
              exerciseDefId: currentExercise.exerciseDefId,
              exerciseName: currentExercise.name,
              repetition: currentRepetition,
              sessionId: session?.id,
              mode: "simulated",
            } as Record<string, unknown>,
          };

          setTelemetryBuffer((prev) => {
            const newBuffer = [...prev, telemetryEntry];

            // Envia telemetria simulada a cada 50 leituras
            if (newBuffer.length >= 50 && session?.id) {
              console.log(
                `📤 Enviando ${newBuffer.length} leituras simuladas para o backend...`
              );
              sessionsService
                .sendTelemetry(session.id, {
                  readings: newBuffer,
                })
                .then(() => {
                  console.log("✓ Telemetria simulada enviada com sucesso");
                  setTelemetryBuffer([]);
                })
                .catch((err) => {
                  console.error("❌ Erro ao enviar telemetria simulada:", err);
                });
            }

            return newBuffer;
          });
        }
        // Nota: Dados reais da luva são capturados no useEffect do bluetooth
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning, progress, currentExercise]);

  const handleRepetitionComplete = async () => {
    if (currentRepetition < currentExercise.repetitions) {
      setCurrentRepetition((prev) => prev + 1);
      setProgress(0);
    } else {
      await handleNextExercise();
    }
  };

  const handleNextExercise = async () => {
    // Atualizar exercício atual no backend antes de passar para o próximo
    if (session && currentExercise && currentExercise.sessionExerciseId) {
      try {
        console.log(`Tentando atualizar exercício:`, {
          sessionId: session.id,
          exerciseId: currentExercise.sessionExerciseId,
          exerciseName: currentExercise.name,
          currentRepetition,
        });

        // Calcular média de força
        const avgForcePct =
          exerciseForceData.length > 0
            ? Math.round(
                exerciseForceData.reduce((a, b) => a + b, 0) /
                  exerciseForceData.length
              )
            : 0;

        // Calcular taxa de sucesso (% das leituras que atingiram a força alvo)
        const successReadings = exerciseForceData.filter(
          (f) => f >= currentExercise.force
        ).length;
        const successRatePct =
          exerciseForceData.length > 0
            ? Math.round((successReadings / exerciseForceData.length) * 100)
            : 0;

        // Atualizar exercício no backend
        await sessionsService.updateExercise(
          session.id,
          currentExercise.sessionExerciseId,
          {
            repetitionsDone: currentRepetition,
            avgForcePct,
            successRatePct,
          }
        );

        console.log(
          `Exercício ${currentExerciseIndex + 1} atualizado: ${currentRepetition} reps, ${avgForcePct}% força, ${successRatePct}% sucesso`
        );
      } catch (err) {
        console.error("Erro ao atualizar exercício:", err);
        console.error("Dados do exercício atual:", currentExercise);
        console.error("Session ID:", session?.id);
        // Não bloqueia a navegação se falhar
      }
    } else {
      console.warn("Não foi possível atualizar exercício - dados ausentes:", {
        hasSession: !!session,
        hasCurrentExercise: !!currentExercise,
        hasSessionExerciseId: !!currentExercise?.sessionExerciseId,
      });
    }

    // Passar para o próximo exercício
    if (currentExerciseIndex < totalExercises - 1) {
      setCurrentExerciseIndex((prev) => prev + 1);
      setCurrentRepetition(1);
      setProgress(0);
      setCurrentForce(0);
      setExerciseForceData([]); // Limpar dados de força do exercício anterior
    }
  };

  const handleDecision = (action: "next" | "repeat") => {
    if (isCompilerMode && toyaSessionId) {
      const emitter = (window as any)[toyaSessionId];
      if (emitter) {
        console.log(`Enviando decisão: ${action}`);
        const event = new CustomEvent("control:decision", {
          detail: { action },
        });
        emitter.dispatchEvent(event);
      }
    }
    setShowDecisionModal(false);
  };

  const handlePlayPause = async () => {
    // Verificar conexão com a luva antes de iniciar (opcional em modo compilador)
    if (!isRunning && !isBluetoothConnected && !isCompilerMode) {
      alert("Por favor, conecte a luva antes de iniciar a sessão.");
      return;
    }

    // Se estiver em modo compilador com sessão TOYA ativa
    if (isCompilerMode && toyaSessionId) {
      const emitter = (window as any)[toyaSessionId];
      if (emitter) {
        if (isRunning) {
          // Pausar execução
          console.log("[TOYA] Enviando sinal de pause");
          const pauseEvent = new CustomEvent("control:action", { detail: { action: "pause" } });
          emitter.dispatchEvent(pauseEvent);
          setIsRunning(false);
        } else {
          // Iniciar ou retomar execução
          // O código TOYA aguarda o evento 'exercise:start-command' para iniciar o exercício
          // (conforme GeradorCodigo.py linha 983-988)
          console.log("[TOYA] Enviando sinal de start + exercise:start-command");

          // Primeiro enviar control:action para retomar se estava pausado
          const startEvent = new CustomEvent("control:action", { detail: { action: "start" } });
          emitter.dispatchEvent(startEvent);

          // Depois enviar exercise:start-command para iniciar o exercício
          // Este é o evento que o código TOYA aguarda na função executar_exercicio()
          const exerciseStartEvent = new CustomEvent("exercise:start-command", { detail: {} });
          emitter.dispatchEvent(exerciseStartEvent);

          setIsRunning(true);
        }
        return; // Retorna para não executar a lógica padrão abaixo
      }
    }

    // Iniciar sessão no backend na primeira vez
    if (!isRunning && session && session.status === "CREATED") {
      try {
        console.log("Iniciando sessão no backend:", session.id);
        const startedSession = await sessionsService.startSession(session.id);
        console.log("Sessão iniciada com sucesso:", startedSession);
        setSession(startedSession); // Usar a sessão retornada pelo backend com startedAt
      } catch (err) {
        console.error("Erro ao iniciar sessão:", err);
        alert("Erro ao iniciar sessão. Por favor, tente novamente.");
        return; // Não permitir continuar se falhar
      }
    }

    setIsRunning(!isRunning);
    if (!isRunning && progress === 100) {
      setProgress(0);
    }
  };

  const handleFinishSession = async () => {
    if (!session) return;

    try {
      console.log(
        `Finalizando sessão... ${telemetryBuffer.length} leituras armazenadas localmente`
      );
      console.log("Estado da sessão antes de finalizar:", {
        id: session.id,
        status: session.status,
        startedAt: session.startedAt,
        hasStartedAt: !!session.startedAt,
      });

      // 1. Atualizar último exercício no backend
      if (currentExercise && currentExercise.sessionExerciseId) {
        try {
          // Calcular média de força do último exercício
          const avgForcePct =
            exerciseForceData.length > 0
              ? Math.round(
                  exerciseForceData.reduce((a, b) => a + b, 0) /
                    exerciseForceData.length
                )
              : 0;

          // Calcular taxa de sucesso do último exercício
          const successReadings = exerciseForceData.filter(
            (f) => f >= currentExercise.force
          ).length;
          const successRatePct =
            exerciseForceData.length > 0
              ? Math.round((successReadings / exerciseForceData.length) * 100)
              : 0;

          // Atualizar último exercício
          await sessionsService.updateExercise(
            session.id,
            currentExercise.sessionExerciseId,
            {
              repetitionsDone: currentRepetition,
              avgForcePct,
              successRatePct,
            }
          );

          console.log(
            `Último exercício atualizado: ${currentRepetition} reps, ${avgForcePct}% força, ${successRatePct}% sucesso`
          );
        } catch (err) {
          console.error("Erro ao atualizar último exercício:", err);
        }
      }

      // 2. Enviar todas as leituras armazenadas localmente em lote
      if (telemetryBuffer.length > 0) {
        console.log("Enviando telemetria em lote para o backend...");

        // Envia em chunks de 100 leituras para não sobrecarregar o servidor
        const chunkSize = 100;
        for (let i = 0; i < telemetryBuffer.length; i += chunkSize) {
          const chunk = telemetryBuffer.slice(i, i + chunkSize);

          await sessionsService.sendTelemetry(session.id, {
            readings: chunk,
          });

          console.log(
            `Chunk ${Math.floor(i / chunkSize) + 1} enviado (${chunk.length} leituras)`
          );
        }

        console.log("Todas as leituras foram enviadas com sucesso!");
      } else {
        console.warn(
          "Nenhuma leitura de telemetria foi coletada durante a sessão"
        );
      }

      // 3. Completar sessão no backend
      console.log("Chamando completeSession...");
      const completedSession = await sessionsService.completeSession(
        session.id
      );
      console.log("Sessão completada com sucesso:", {
        id: completedSession.id,
        status: completedSession.status,
        totalDurationSec: completedSession.totalDurationSec,
        successRatePct: completedSession.successRatePct,
        startedAt: completedSession.startedAt,
        endedAt: completedSession.endedAt,
      });

      // 4. Se a sessão está vinculada a um appointment, marcar como PRESENT
      if (session.appointmentId) {
        try {
          await appointmentsService.registerAttendance(
            session.appointmentId,
            "PRESENT"
          );
          console.log("Agendamento marcado como PRESENT");
        } catch (err) {
          console.error("Erro ao atualizar status do agendamento:", err);
          // Não bloqueia a finalização da sessão se falhar
        }
      }

      // 5. Limpar buffer local
      setTelemetryBuffer([]);

      // 6. Redirecionar para resumo da sessão
      navigate(`/sessoes/${session.id}`);
    } catch (err) {
      console.error("Erro ao finalizar sessão:", err);
      alert("Erro ao finalizar sessão. Por favor, tente novamente.");
    }
  };

  const isSessionComplete =
    currentExerciseIndex === totalExercises - 1 &&
    currentRepetition === currentExercise?.repetitions;

  // Estados de loading e erro
  if (loading) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#FAFAFA",
        }}
      >
        <Box sx={{ textAlign: "center" }}>
          <LinearProgress sx={{ width: "200px", mb: 2 }} />
          <Typography sx={{ color: "#666", fontFamily: "Roboto, sans-serif" }}>
            Carregando sessão...
          </Typography>
        </Box>
      </Box>
    );
  }

  if (error || (!currentExercise && !isCompilerMode)) {
    const isAppointmentError = error?.includes("agendamento");
    const isCompletedSessionError =
      error?.includes("concluída") || error?.includes("cancelada");

    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#FAFAFA",
          p: 3,
        }}
      >
        <Card sx={{ maxWidth: "600px", p: 4, textAlign: "center" }}>
          <Typography
            variant="h5"
            sx={{
              fontFamily: "Montserrat, sans-serif",
              fontWeight: 700,
              color: "#D32F2F",
              mb: 2,
            }}
          >
            {isAppointmentError || isCompletedSessionError
              ? "⚠️ Atenção"
              : "Erro ao Carregar Sessão"}
          </Typography>
          <Typography
            sx={{
              color: "#666",
              fontFamily: "Roboto, sans-serif",
              mb: 3,
              fontSize: "16px",
            }}
          >
            {error || "Não foi possível carregar os exercícios"}
          </Typography>

          <Box sx={{ display: "flex", gap: 2, justifyContent: "center" }}>
            <Button
              variant="contained"
              onClick={() => navigate(`/pacientes/${id}`)}
              sx={{
                backgroundColor: "#1A535C",
                "&:hover": { backgroundColor: "#0D2D33" },
              }}
            >
              Voltar para Detalhes
            </Button>

            {(isAppointmentError || isCompletedSessionError) && (
              <Button
                variant="outlined"
                onClick={() => navigate(`/agenda`)}
                sx={{
                  borderColor: "#1A535C",
                  color: "#1A535C",
                  "&:hover": {
                    borderColor: "#0D2D33",
                    backgroundColor: "rgba(26, 83, 92, 0.08)",
                  },
                }}
              >
                Ir para Agenda
              </Button>
            )}
          </Box>
        </Card>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: "100vh", backgroundColor: "#FAFAFA", p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 3, pb: 2, borderBottom: "2px solid #E8E8E8" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
          <Button
            variant="text"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate(`/pacientes/${id}`)}
            sx={{ color: "#1A535C" }}
          >
            Voltar
          </Button>
        </Box>

        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Box>
            <Typography
              variant="h5"
              sx={{
                fontFamily: "Montserrat, sans-serif",
                fontWeight: 700,
                color: "#1A1A1A",
                mb: 0.5,
              }}
            >
              Sessão de Reabilitação Manual
            </Typography>
            <Typography
              sx={{
                color: "#666",
                fontFamily: "Roboto, sans-serif",
                fontSize: "14px",
              }}
            >
              Exercício {currentExerciseIndex + 1}/{totalExercises} • Repetição{" "}
              {currentRepetition}/{totalRepetitions}
              {appointmentDate && ` • Agendamento: ${appointmentDate}`}
            </Typography>
          </Box>

          <Box sx={{ display: "flex", gap: 1 }}>
            <Chip
              label={
                isBluetoothConnected ? "🔗 Luva Conectada" : "📱 Modo Simulado"
              }
              sx={{
                backgroundColor: isBluetoothConnected ? "#4ECDC4" : "#FFB515",
                color: "#FFF",
                fontFamily: "Roboto, sans-serif",
                fontWeight: 600,
                fontSize: "12px",
                height: "auto",
              }}
            />
            <Chip
              label={`📊 ${telemetryBuffer.length} leituras`}
              sx={{
                backgroundColor: "#7F8C8D",
                color: "#FFF",
                fontFamily: "Roboto, sans-serif",
                fontWeight: 600,
                fontSize: "12px",
                height: "auto",
              }}
            />
            <Chip
              label={`${overallProgress}% CONCLUÍDO`}
              sx={{
                backgroundColor: "#1A535C",
                color: "#FFF",
                fontFamily: "Roboto, sans-serif",
                fontWeight: 600,
                fontSize: "14px",
                padding: "8px 16px",
                height: "auto",
              }}
            />
          </Box>
        </Box>
      </Box>

      {/* Main Content - 3 Column Layout */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "1fr 1fr" },
          gap: 3,
          height: "calc(100vh - 200px)",
        }}
      >
        {/* Left Column - Exercise Visualization */}
        <Box>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 2,
              height: "100%",
            }}
          >
            {/* Main Exercise Card */}
            <Card
              sx={{
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
                border: "2px solid #1A535C",
                borderRadius: "12px",
                flex: 1,
                display: "flex",
                flexDirection: "column",
              }}
            >
              <CardContent
                sx={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 2,
                  p: 4,
                }}
              >
                {currentExercise ? (
                  <>
                    <Typography sx={{ fontSize: "80px", mb: 2 }}>
                      {currentExercise.icon}
                    </Typography>
                    <Typography
                      sx={{
                        fontFamily: "Inter, sans-serif",
                        fontSize: "24px",
                        fontWeight: 600,
                        color: "#1A1A1A",
                      }}
                    >
                      {currentExercise.name}
                    </Typography>
                    <Typography
                      sx={{
                        color: "#666",
                        fontFamily: "Roboto, sans-serif",
                        fontSize: "14px",
                      }}
                    >
                      {currentExercise.force}% - {currentExercise.duration}s
                    </Typography>
                  </>
                ) : (
                  <>
                    <Typography sx={{ fontSize: "80px", mb: 2 }}>🤖</Typography>
                    <Typography
                      sx={{
                        fontFamily: "Inter, sans-serif",
                        fontSize: "24px",
                        fontWeight: 600,
                        color: "#1A1A1A",
                        textAlign: "center",
                      }}
                    >
                      Programa Personalizado
                    </Typography>
                    <Typography
                      sx={{
                        color: "#666",
                        fontFamily: "Roboto, sans-serif",
                        fontSize: "14px",
                        textAlign: "center",
                      }}
                    >
                      Executando código gerado pelo compilador TOYA
                    </Typography>
                    {isCompilerMode && (
                      <Chip
                        label="Modo Compilador Ativo"
                        color="primary"
                        variant="outlined"
                        sx={{ mt: 2 }}
                      />
                    )}
                  </>
                )}
              </CardContent>
            </Card>

            {/* Progress Section */}
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <Box>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    mb: 1,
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
                    Progresso da repetição
                  </Typography>
                  <Typography
                    sx={{
                      fontFamily: "Roboto, sans-serif",
                      fontSize: "14px",
                      fontWeight: 600,
                      color: "#1A535C",
                    }}
                  >
                    {Math.round(progress)}%
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={progress}
                  sx={{
                    height: "12px",
                    borderRadius: "6px",
                    backgroundColor: "#E8E8E8",
                    "& .MuiLinearProgress-bar": {
                      backgroundColor: "#1A535C",
                      borderRadius: "6px",
                    },
                  }}
                />
              </Box>

              {/* Force Display */}
              <Box
                sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}
              >
                <Box>
                  <Card
                    sx={{
                      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
                      border: "1px solid #E8E8E8",
                      borderRadius: "12px",
                    }}
                  >
                    <CardContent sx={{ textAlign: "center", p: 2 }}>
                      <Typography
                        sx={{
                          fontFamily: "Roboto, sans-serif",
                          fontSize: "12px",
                          color: "#666",
                          mb: 1,
                        }}
                      >
                        Força Alvo
                      </Typography>
                      <Typography
                        sx={{
                          fontFamily: "Inter, sans-serif",
                          fontSize: "32px",
                          fontWeight: 600,
                          color: "#1A1A1A",
                        }}
                      >
                        {currentExercise ? `${currentExercise.force}%` : "-"}
                      </Typography>
                    </CardContent>
                  </Card>
                </Box>
                <Box>
                  <Card
                    sx={{
                      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
                      border: "1px solid #E8E8E8",
                      borderRadius: "12px",
                    }}
                  >
                    <CardContent sx={{ textAlign: "center", p: 2 }}>
                      <Typography
                        sx={{
                          fontFamily: "Roboto, sans-serif",
                          fontSize: "12px",
                          color: "#666",
                          mb: 1,
                        }}
                      >
                        Força Atual
                      </Typography>
                      <Typography
                        sx={{
                          fontFamily: "Inter, sans-serif",
                          fontSize: "32px",
                          fontWeight: 600,
                          color:
                            currentExercise &&
                            currentForce >= currentExercise.force * 0.9
                              ? "#4ECDC4"
                              : "#C23400",
                        }}
                      >
                        {Math.round(currentForce)}%
                      </Typography>
                    </CardContent>
                  </Card>
                </Box>
              </Box>
            </Box>

            {/* Exercise Sequence */}
            <Card
              sx={{
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
                border: "1px solid #E8E8E8",
                borderRadius: "12px",
              }}
            >
              <CardContent sx={{ p: 2 }}>
                <Typography
                  sx={{
                    fontFamily: "Roboto, sans-serif",
                    fontSize: "12px",
                    fontWeight: 600,
                    color: "#666",
                    mb: 2,
                    textTransform: "uppercase",
                  }}
                >
                  Sequência da sessão
                </Typography>
                <Box
                  sx={{
                    display: "flex",
                    gap: 2,
                    overflowX: "auto",
                    pb: 1,
                    "&::-webkit-scrollbar": {
                      height: "4px",
                    },
                    "&::-webkit-scrollbar-track": {
                      background: "#E8E8E8",
                      borderRadius: "2px",
                    },
                    "&::-webkit-scrollbar-thumb": {
                      background: "#1A535C",
                      borderRadius: "2px",
                    },
                  }}
                >
                  {exercises.map((ex, idx) => (
                    <Box
                      key={`${ex.id}-${idx}`}
                      sx={{
                        minWidth: "100px",
                        p: 2,
                        borderRadius: "10px",
                        border: "2px solid",
                        borderColor:
                          idx === currentExerciseIndex
                            ? "#1A535C"
                            : idx < currentExerciseIndex
                              ? "#4ECDC4"
                              : "#E8E8E8",
                        backgroundColor:
                          idx === currentExerciseIndex
                            ? "#E8F4F5"
                            : idx < currentExerciseIndex
                              ? "#E8F5F4"
                              : "#FFF",
                        textAlign: "center",
                        transition: "all 0.2s",
                        position: "relative",
                      }}
                    >
                      <Typography sx={{ fontSize: "28px", mb: 1 }}>
                        {ex.icon}
                      </Typography>
                      <Typography
                        sx={{
                          fontFamily: "Inter, sans-serif",
                          fontSize: "11px",
                          fontWeight: 600,
                          color: "#1A1A1A",
                          mb: 0.5,
                        }}
                      >
                        {ex.name}
                      </Typography>
                      <Typography
                        sx={{
                          fontFamily: "Roboto, sans-serif",
                          fontSize: "10px",
                          color: "#999",
                        }}
                      >
                        {ex.force}% • {ex.duration}s
                      </Typography>
                      {idx < currentExerciseIndex && (
                        <CheckCircleIcon
                          sx={{
                            position: "absolute",
                            top: -8,
                            right: -8,
                            color: "#4ECDC4",
                            fontSize: "24px",
                            backgroundColor: "#FFF",
                            borderRadius: "50%",
                            border: "2px solid #FFF",
                          }}
                        />
                      )}
                    </Box>
                  ))}
                </Box>
              </CardContent>
            </Card>

            {/* Control Buttons */}
            <Box sx={{ display: "flex", gap: 2 }}>
              <Button
                variant="contained"
                startIcon={isRunning ? <PauseIcon /> : <PlayArrowIcon />}
                onClick={handlePlayPause}
                fullWidth
                sx={{
                  backgroundColor: "#1A535C",
                  color: "#FFF",
                  fontFamily: "Roboto, sans-serif",
                  fontWeight: 600,
                  textTransform: "none",
                  fontSize: "16px",
                  padding: "12px 24px",
                  borderRadius: "8px",
                  "&:hover": {
                    backgroundColor: "#215761",
                  },
                }}
              >
                {isRunning
                  ? "Pausar"
                  : progress === 0
                    ? "Iniciar"
                    : "Continuar"}
              </Button>
              <Button
                variant="outlined"
                startIcon={<SkipNextIcon />}
                onClick={handleNextExercise}
                disabled={isSessionComplete}
                sx={{
                  borderColor: "#1A535C",
                  color: "#1A535C",
                  fontFamily: "Roboto, sans-serif",
                  fontWeight: 600,
                  textTransform: "none",
                  fontSize: "16px",
                  padding: "12px 24px",
                  borderRadius: "8px",
                  "&:hover": {
                    borderColor: "#1A535C",
                    backgroundColor: "rgba(26, 83, 92, 0.08)",
                  },
                }}
              >
                Próximo
              </Button>
            </Box>

            {/* Finalize Button */}
            {isSessionComplete && (
              <Button
                variant="contained"
                fullWidth
                startIcon={<CheckCircleIcon />}
                onClick={handleFinishSession}
                sx={{
                  backgroundColor: "#4ECDC4",
                  color: "#FFF",
                  fontFamily: "Roboto, sans-serif",
                  fontWeight: 600,
                  textTransform: "none",
                  fontSize: "16px",
                  padding: "12px 24px",
                  borderRadius: "8px",
                  "&:hover": {
                    backgroundColor: "#3EBCB4",
                  },
                }}
              >
                Finalizar Sessão
              </Button>
            )}
          </Box>
        </Box>

        {/* Right Column - Sensor Readings */}
        <Box>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 2,
              height: "100%",
            }}
          >
            {/* Sensor Data Card */}
            <Card
              sx={{
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
                border: "1px solid #E8E8E8",
                borderRadius: "12px",
                flex: 1,
                display: "flex",
                flexDirection: "column",
              }}
            >
              <CardHeader
                avatar={
                  <GestureIcon sx={{ color: "#1A535C", fontSize: "24px" }} />
                }
                title={
                  <Typography
                    sx={{
                      fontFamily: "Inter, sans-serif",
                      fontSize: "16px",
                      fontWeight: 600,
                      color: "#1A1A1A",
                    }}
                  >
                    Leituras em tempo real
                  </Typography>
                }
              />
              <CardContent
                sx={{
                  flex: 1,
                  overflowY: "auto",
                  display: "flex",
                  flexDirection: "column",
                  gap: 2,
                  "&::-webkit-scrollbar": {
                    width: "6px",
                  },
                  "&::-webkit-scrollbar-track": {
                    background: "#E8E8E8",
                    borderRadius: "3px",
                  },
                  "&::-webkit-scrollbar-thumb": {
                    background: "#1A535C",
                    borderRadius: "3px",
                  },
                }}
              >
                {sensorData.length === 0 ? (
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      flex: 1,
                      color: "#999",
                    }}
                  >
                    <GestureIcon
                      sx={{ fontSize: "48px", mb: 1, opacity: 0.4 }}
                    />
                    <Typography sx={{ fontSize: "14px" }}>
                      Aguardando dados...
                    </Typography>
                  </Box>
                ) : (
                  sensorData.map((data, idx) => (
                    <Box
                      key={idx}
                      sx={{
                        p: 1.5,
                        backgroundColor: "#FAFAFA",
                        border: "1px solid #E8E8E8",
                        borderRadius: "8px",
                        animation: "fadeIn 0.3s ease-in",
                        "@keyframes fadeIn": {
                          from: { opacity: 0, transform: "translateY(-5px)" },
                          to: { opacity: 1, transform: "translateY(0)" },
                        },
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <Box sx={{ flex: 1 }}>
                          <Typography
                            sx={{
                              fontFamily: "Roboto, sans-serif",
                              fontSize: "11px",
                              fontWeight: 600,
                              color: "#1A1A1A",
                            }}
                          >
                            {data.finger}
                          </Typography>
                        </Box>
                        <Typography
                          sx={{
                            fontFamily: "Inter, sans-serif",
                            fontSize: "16px",
                            fontWeight: 600,
                            color: "#1A535C",
                            mx: 1,
                          }}
                        >
                          {Math.round(data.value)}%
                        </Typography>
                        <Chip
                          label={data.status}
                          size="small"
                          sx={{
                            backgroundColor: data.status.includes("OK")
                              ? "#E8F4F5"
                              : "#FFE8E8",
                            color: data.status.includes("OK")
                              ? "#1A535C"
                              : "#C23400",
                            fontFamily: "Roboto, sans-serif",
                            fontWeight: 600,
                            fontSize: "10px",
                            height: "20px",
                          }}
                        />
                      </Box>
                    </Box>
                  ))
                )}
              </CardContent>
            </Card>

            {/* Sensor Details Card - Só aparece quando a luva está conectada */}
            {isBluetoothConnected && latestSensorData && (
              <Card
                sx={{
                  boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
                  border: "2px solid #4ECDC4",
                  borderRadius: "12px",
                }}
              >
                <CardHeader
                  avatar={
                    <Box
                      sx={{
                        width: "40px",
                        height: "40px",
                        borderRadius: "50%",
                        backgroundColor: "#E8F5F4",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "20px",
                      }}
                    >
                      🤚
                    </Box>
                  }
                  title={
                    <Typography
                      sx={{
                        fontFamily: "Inter, sans-serif",
                        fontSize: "16px",
                        fontWeight: 600,
                        color: "#1A1A1A",
                      }}
                    >
                      Sensores da Luva
                    </Typography>
                  }
                  subheader={
                    <Typography
                      sx={{
                        fontFamily: "Roboto, sans-serif",
                        fontSize: "12px",
                        color: "#4ECDC4",
                        fontWeight: 600,
                      }}
                    >
                      Conectada via Bluetooth
                    </Typography>
                  }
                />
                <CardContent sx={{ pt: 0 }}>
                  <Box
                    sx={{ display: "flex", flexDirection: "column", gap: 1 }}
                  >
                    {[
                      {
                        name: "Polegar",
                        value: latestSensorData.polegar,
                        raw: latestSensorData.rawValues.polegar,
                      },
                      {
                        name: "Indicador",
                        value: latestSensorData.indicador,
                        raw: latestSensorData.rawValues.indicador,
                      },
                      {
                        name: "Médio",
                        value: latestSensorData.medio,
                        raw: latestSensorData.rawValues.medio,
                      },
                      {
                        name: "Anular",
                        value: latestSensorData.anular,
                        raw: latestSensorData.rawValues.anular,
                      },
                      {
                        name: "Mindinho",
                        value: latestSensorData.mindinho,
                        raw: latestSensorData.rawValues.mindinho,
                      },
                    ].map((sensor) => (
                      <Box
                        key={sensor.name}
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          p: 1.5,
                          backgroundColor: "#FAFAFA",
                          borderRadius: "8px",
                          border: "1px solid #E8E8E8",
                        }}
                      >
                        <Typography
                          sx={{
                            fontFamily: "Roboto, sans-serif",
                            fontSize: "13px",
                            fontWeight: 500,
                            color: "#1A1A1A",
                          }}
                        >
                          {sensor.name}
                        </Typography>
                        <Box
                          sx={{ display: "flex", alignItems: "center", gap: 2 }}
                        >
                          <Box sx={{ width: "100px" }}>
                            <LinearProgress
                              variant="determinate"
                              value={sensor.value}
                              sx={{
                                height: "8px",
                                borderRadius: "4px",
                                backgroundColor: "#E8E8E8",
                                "& .MuiLinearProgress-bar": {
                                  backgroundColor:
                                    sensor.value >= 80
                                      ? "#4ECDC4"
                                      : sensor.value >= 60
                                        ? "#FFB515"
                                        : "#EE3F00",
                                  borderRadius: "4px",
                                },
                              }}
                            />
                          </Box>
                          <Typography
                            sx={{
                              fontFamily: "Roboto, sans-serif",
                              fontSize: "14px",
                              fontWeight: 600,
                              color: "#1A535C",
                              minWidth: "40px",
                              textAlign: "right",
                            }}
                          >
                            {sensor.value}%
                          </Typography>
                          <Typography
                            sx={{
                              fontFamily: "Roboto, sans-serif",
                              fontSize: "11px",
                              color: "#999",
                              minWidth: "60px",
                              textAlign: "right",
                            }}
                          >
                            ADC: {sensor.raw}
                          </Typography>
                        </Box>
                      </Box>
                    ))}
                  </Box>
                </CardContent>
              </Card>
            )}

            {/* Decision Modal */}
            <Dialog
              open={showDecisionModal}
              onClose={() => {}} // Prevent closing by clicking outside
              aria-labelledby="alert-dialog-title"
              aria-describedby="alert-dialog-description"
            >
              <DialogTitle id="alert-dialog-title">
                {"Exercício Concluído"}
              </DialogTitle>
              <DialogContent>
                <DialogContentText id="alert-dialog-description">
                  O exercício "{decisionExerciseName}" foi finalizado. O que
                  deseja fazer a seguir?
                </DialogContentText>
              </DialogContent>
              <DialogActions>
                <Button
                  onClick={() => handleDecision("repeat")}
                  color="primary"
                >
                  Repetir Exercício
                </Button>
                <Button
                  onClick={() => handleDecision("next")}
                  variant="contained"
                  color="primary"
                  autoFocus
                >
                  Próximo Exercício
                </Button>
              </DialogActions>
            </Dialog>
            {/* Logs Section */}
            <Card
              sx={{
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
                border: "1px solid #E0E0E0",
                borderRadius: "12px",
                display: "flex",
                flexDirection: "column",
                height: "300px",
                mt: 2,
              }}
            >
              <CardHeader
                title="Logs do Sistema"
                titleTypographyProps={{
                  fontFamily: "Montserrat, sans-serif",
                  fontSize: "16px",
                  fontWeight: 600,
                  color: "#1A1A1A",
                }}
                sx={{ pb: 1 }}
              />
              <CardContent sx={{ flex: 1, overflow: "auto", pt: 0 }}>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                  {toyaEvents
                    .slice()
                    .reverse()
                    .map((event, index) => (
                      <Box
                        key={index}
                        sx={{
                          p: 1,
                          borderRadius: "4px",
                          backgroundColor:
                            event.type === "output:show"
                              ? "#E3F2FD"
                              : "#F5F5F5",
                          borderLeft:
                            event.type === "output:show"
                              ? "3px solid #2196F3"
                              : "3px solid #9E9E9E",
                          fontSize: "12px",
                          fontFamily: "monospace",
                        }}
                      >
                        <span
                          style={{ fontWeight: "bold", marginRight: "8px" }}
                        >
                          {new Date(event.timestamp).toLocaleTimeString()}
                        </span>
                        <span style={{ color: "#555", marginRight: "8px" }}>
                          [{event.type}]
                        </span>
                        <span>
                          {event.type === "output:show"
                            ? String(event.detail.value)
                            : JSON.stringify(event.detail, (key, value) => {
                                if (key === "forces") return "[...]"; // Simplificar arrays grandes
                                return value;
                              })}
                        </span>
                      </Box>
                    ))}
                  {toyaEvents.length === 0 && (
                    <Typography
                      sx={{
                        color: "#999",
                        fontSize: "12px",
                        fontStyle: "italic",
                        textAlign: "center",
                        mt: 2,
                      }}
                    >
                      Nenhum evento registrado
                    </Typography>
                  )}
                </Box>
              </CardContent>
            </Card>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
