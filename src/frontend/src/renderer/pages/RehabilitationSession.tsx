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
import Switch from "@mui/material/Switch";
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
  fingers?: number[]; // Dedos ativos para o exercício (do TOYA)
}

// Mapear exercícios para dedos ativos
const getActiveFingers = (exerciseName: string): number[] => {
  const fingerMap: Record<string, number[]> = {
    "Pinça Polpa-Polpa": [0, 1], // Polegar + Indicador
    "Pinça Trípode": [0, 1, 2], // Polegar + Indicador + Médio
    "Preensão Palmar": [0, 1, 2, 3, 4], // Todos os dedos
    "Preensão Lateral": [0, 1], // Polegar + Indicador
    Gancho: [1, 2, 3, 4], // Todos exceto polegar
    "Pinça palmar": [0, 1, 2, 3, 4], // Alternativa minúscula
  };
  return fingerMap[exerciseName] || [0, 1, 2, 3, 4];
};

// Componente de visualização da mão com SVG real
const HandVisualization = ({ activeFingers }: { activeFingers: number[] }) => {
  const fingerNames = ["Polegar", "Indicador", "Médio", "Anular", "Mindinho"];

  // Posições dos círculos de sensor no SVG (x, y) - [polegar, indicador, médio, anular, mindinho]
  const sensorPositions = [
    { cx: 390.5, cy: 296.5 }, // Polegar
    { cx: 301.5, cy: 97.5 }, // Indicador
    { cx: 237.5, cy: 54.5 }, // Médio
    { cx: 173.5, cy: 76.5 }, // Anular
    { cx: 109.5, cy: 154.5 }, // Mindinho
  ];

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 2,
        py: 2,
      }}
    >
      <svg
        width="100%"
        height="300"
        viewBox="0 0 512 512"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Mão base */}
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M236.75 0.0500133C243.88 0.0100133 245.92 0.420013 251.75 3.06001C255.46 4.75001 260.3 7.60001 262.5 9.40001C264.7 11.2 268.06 15.1 269.97 18.08C271.88 21.06 274.24 26.09 275.22 29.25C276.45 33.22 277 38.25 277 45.5C277 53.25 277.33 55.99 278.25 55.97C278.94 55.95 280.85 55.08 282.5 54.03C284.15 52.97 288.43 51.36 292 50.44C296.48 49.28 300.37 48.95 304.5 49.37C308.3 49.76 313.06 51.24 317.5 53.41C321.95 55.58 326.23 58.67 329.25 61.91C331.86 64.71 335.46 70.04 340.5 80.5L340.75 180.5C340.9 235.5 341.23 281.06 341.5 281.75C341.79 282.47 345.19 279.17 349.5 274C353.63 269.05 358.91 263.59 361.25 261.87C363.59 260.16 368.65 257.23 372.5 255.38C376.94 253.24 382.43 251.57 387.5 250.82C394.16 249.83 396.84 249.88 403.5 251.16C407.9 252 413.98 253.82 417 255.2C420.02 256.58 425.2 259.75 428.5 262.25C431.8 264.75 436.63 268.75 439.23 271.15C442.63 274.28 443.96 276.27 443.98 278.25C443.99 279.96 426.38 314.9 397.34 370.75C371.68 420.11 348.21 464.32 345.18 469C342.16 473.68 336.48 480.65 332.58 484.5C328.67 488.35 322.1 493.74 317.99 496.47C313.87 499.2 307.57 502.67 304 504.17C300.43 505.67 293.11 508.05 278 512H153L143.25 509.44C137.89 508.03 130.35 505.42 126.5 503.63C122.65 501.85 116.57 498.41 113 496C109.42 493.59 103.86 489.12 100.63 486.06C97.4 483 92.85 478.02 90.51 475C88.17 471.98 84.8 467.02 83.03 464C81.25 460.98 78.47 455.35 76.85 451.5C75.23 447.65 72.96 441.12 71.81 437C69.8 429.81 69.68 426.31 68.96 352C68.54 309.37 68.42 244.12 68.69 207C69.1 149.87 69.41 138.73 70.73 134.5C71.58 131.75 73.32 127.7 74.59 125.5C75.86 123.3 79.07 119.39 81.7 116.81C84.34 114.24 88.75 111.01 91.5 109.65C94.25 108.28 99.42 106.65 103 106.01C108.01 105.13 111.11 105.15 116.5 106.1C120.35 106.78 125.53 108.38 128 109.66C130.47 110.94 132.61 111.99 132.75 112C132.89 112 133 101.54 132.99 88.75C132.99 70.85 133.35 64.12 134.56 59.5C135.42 56.2 137.33 51.29 138.81 48.6C140.29 45.9 143.52 41.68 146 39.21C148.47 36.74 153.43 33.35 157 31.68C161.68 29.48 165.46 28.5 170.5 28.18C175.26 27.88 179.42 28.29 183.5 29.44C186.8 30.38 191.07 32.19 196.5 35.78L198.19 30.14C199.11 27.04 201.61 21.8 203.74 18.5C205.87 15.2 209.39 11.07 211.56 9.33001C213.73 7.58001 218.43 4.79001 222 3.12001C227.54 0.540013 229.72 0.0900133 236.75 0.0500133ZM221.19 23.75C218.03 26.86 215.79 30.22 214.68 33.5C213.12 38.09 212.98 47.68 212.99 149.75L213 261C208.8 265.78 207.24 266.5 204.61 266.5C202.243 266.5 200.3 265.74 198.78 264.22L196.5 261.95L195.5 62.5C191.62 54.87 189.15 51.54 187.5 50.18C185.85 48.81 183.04 47.09 181.25 46.35C179.46 45.61 175.64 45.01 172.75 45.01C169.32 45.02 165.96 45.81 163.08 47.26C160.64 48.49 157.54 50.85 156.18 52.5C154.81 54.15 152.98 57.07 152.1 59C150.68 62.11 150.44 73.67 150 162.22L149.5 261.95C145.82 265.62 143.78 266.42 141.44 266.45C138.71 266.49 137.23 265.82 135.41 263.75L133 261C133.02 152.49 132.79 142.81 131.51 139C130.68 136.52 128.54 132.75 126.75 130.61C124.96 128.46 121.7 125.78 119.5 124.64C116.69 123.19 113.56 122.56 109 122.54C103.75 122.51 101.64 123 98 125.13C95.53 126.57 92.29 129.5 90.81 131.63C89.32 133.76 87.52 136.85 86.81 138.5C85.76 140.91 85.44 167.69 85.2 274C84.99 364.69 85.25 410.13 86 418C86.73 425.69 88.09 432.49 90.1 438.5C91.75 443.45 94.99 450.87 97.3 455C100.11 460.03 104.63 465.66 111 472.09C119.43 480.6 121.68 482.26 131 486.82C137.67 490.08 144.33 492.51 149.25 493.48C155.67 494.74 167.16 495 216.25 494.98C262.32 494.97 276.95 494.66 282 493.6C285.57 492.86 291.43 491.06 295 489.62C298.57 488.17 303.93 485.53 306.91 483.74C309.88 481.96 315.77 477.12 319.98 473C324.2 468.87 329.19 463.09 331.08 460.15C332.96 457.2 354.85 415.8 379.72 368.15L424.95 281.5C418.4 275.54 413.57 272.4 410 270.68C404.4 267.98 402.39 267.55 395.5 267.53C390.37 267.52 385.71 268.15 382.5 269.28C379.75 270.25 375.36 272.61 372.75 274.52C370.14 276.44 361.14 286.34 352.75 296.53C342.15 309.4 336.74 315.22 335 315.57C333.62 315.86 331.26 315.62 329.75 315.05C328.24 314.47 326.55 313.1 326 312C325.37 310.74 324.96 286.34 324.88 245.75C324.82 210.41 324.48 159.23 324.13 132C323.58 89.08 323.28 82.1 321.88 79.5C320.99 77.85 318.74 74.98 316.88 73.12C315.02 71.26 312.26 69.12 310.75 68.37C309.24 67.62 306.09 66.73 303.75 66.4C301.41 66.06 297.59 66.29 295.25 66.9C292.89 67.51 289.15 69.67 286.84 71.75C284.56 73.81 281.64 77.75 280.35 80.5L278.02 85.5C278 227.73 277.64 259.9 277 261.5C276.45 262.87 274.65 264.68 273 265.5C271.05 266.47 269.06 266.74 267.34 266.25C265.87 265.84 263.83 264.37 262.8 263C261 260.59 260.93 256.46 260.98 150C261.01 55.81 260.8 38.76 259.55 34.5C258.75 31.75 256.38 27.51 254.29 25.08C252.21 22.64 248.7 19.84 246.5 18.85C244.25 17.83 240.32 17.07 237.5 17.11C234.75 17.15 231.04 17.59 229.25 18.09C227.46 18.59 223.83 21.14 221.19 23.75Z"
          fill="#1A535C"
        />

        {/* Círculos de sensores */}
        {sensorPositions.map((pos, index) => {
          const isActive = activeFingers.includes(index);
          return (
            <circle
              key={index}
              cx={pos.cx}
              cy={pos.cy}
              r={isActive ? 28 : 21.5}
              fill={isActive ? "#4ECDC4" : "#95A5A6"}
              stroke={isActive ? "#FF6B6B" : "#7F8C8D"}
              strokeWidth={isActive ? 4 : 2}
              style={{
                transition: "all 0.3s ease",
                filter: isActive ? "drop-shadow(0 0 8px #4ECDC4)" : "none",
              }}
            />
          );
        })}
      </svg>

      {/* Legenda dos dedos */}
      <Box
        sx={{
          display: "flex",
          gap: 2,
          flexWrap: "wrap",
          justifyContent: "center",
        }}
      >
        {fingerNames.map((name, index) => {
          const isActive = activeFingers.includes(index);
          return (
            <Chip
              key={index}
              label={name}
              size="small"
              sx={{
                backgroundColor: isActive ? "#4ECDC4" : "#E0E0E0",
                color: isActive ? "#FFF" : "#666",
                fontWeight: isActive ? 700 : 500,
                fontSize: "11px",
                transition: "all 0.3s ease",
              }}
            />
          );
        })}
      </Box>
    </Box>
  );
};

// Mapear nomes de exercícios para ícones (manter para compatibilidade)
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
  const [elapsedTime, setElapsedTime] = useState(0); // Tempo decorrido em ms
  const [remainingTime, setRemainingTime] = useState(0); // Tempo restante em ms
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
  const [isToyaSessionEnded, setIsToyaSessionEnded] = useState(false);
  const [isAbsoluteValues, setIsAbsoluteValues] = useState(true); // Toggle entre valores absolutos (0-4095) e porcentagem

  // Refs para rastrear event listeners TOYA (padrão do CodeRunner)
  const toyaEventListenersRef = useRef<
    { type: string; listener: EventListener }[]
  >([]);
  const toyaExecutionIntervalRef = useRef<ReturnType<
    typeof setInterval
  > | null>(null);

  // Ref para rastrear IDs de exercícios TOYA já criados no backend (evitar duplicação)
  const createdToyaExercisesRef = useRef<Set<string>>(new Set());

  const currentExercise = exercises[currentExerciseIndex];
  const totalExercises = exercises.length;
  const totalRepetitions = currentExercise?.repetitions || 1;

  // Helper para formatar valor de força baseado no toggle
  const formatForceValue = (value: number): string => {
    if (isAbsoluteValues) {
      return Math.round(value).toString();
    } else {
      // Converter de 0-4095 para 0-100%
      const percentage = (value / 4095) * 100;
      return `${Math.round(percentage)}%`;
    }
  };

  // Helper para formatar força alvo
  const formatTargetForce = (force: number): string => {
    if (isAbsoluteValues) {
      return Math.round(force).toString();
    } else {
      const percentage = (force / 4095) * 100;
      return `${Math.round(percentage)}%`;
    }
  };

  // Refs para acessar valores atualizados dentro do callback do Bluetooth
  const isRunningRef = useRef(isRunning);
  const sessionRef = useRef<Session | null>(null);
  const currentExerciseRef = useRef<Exercise | undefined>(undefined);
  const currentRepetitionRef = useRef(currentRepetition);
  const isExerciseActiveRef = useRef(false); // Rastreia se um exercício está ativo (entre exercise:start e exercise:end)
  const isCompilerModeRef = useRef(isCompilerMode); // Rastreia se está em modo TOYA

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

    // REMOVER SCRIPT PRIMEIRO (antes de limpar listeners)
    const existingScript = document.getElementById("toya-generated-script");
    if (existingScript) {
      existingScript.remove();
      console.log("[TOYA Cleanup] Script removido do DOM");
    }

    // Limpar TODAS as sessões TOYA do window (não apenas a atual)
    Object.keys(window)
      .filter((k) => k.startsWith("toya_session_"))
      .forEach((sessionKey) => {
        const eventEmitter = (window as any)[sessionKey] as
          | EventTarget
          | undefined;
        if (eventEmitter) {
          // Remover todos os listeners registrados
          toyaEventListenersRef.current.forEach(({ type, listener }) => {
            try {
              eventEmitter.removeEventListener(type, listener);
            } catch (e) {
              console.warn("[TOYA Cleanup] Erro ao remover listener:", e);
            }
          });
        }
        delete (window as any)[sessionKey];
        console.log("[TOYA Cleanup] Sessão removida:", sessionKey);
      });

    // Limpar lista de listeners
    toyaEventListenersRef.current = [];

    // Limpar rastreamento de exercícios criados (evitar duplicação entre sessões)
    createdToyaExercisesRef.current.clear();
    console.log("[TOYA Cleanup] Rastreamento de exercícios limpo");

    // Limpar exercícios do window
    if ((window as any).exercicios) {
      delete (window as any).exercicios;
      console.log("[TOYA Cleanup] window.exercicios removido");
    }

    // Reset da flag de injeção
    toyaCodeInjectedRef.current = false;

    // Limpar sessionId
    setToyaSessionId(null);

    console.log("[TOYA Cleanup] Limpeza completa concluída");
  }, [toyaSessionId]);

  /**
   * Despachar evento para o código TOYA
   */
  const dispatchToyaEvent = useCallback(
    (eventType: string, detail: Record<string, unknown> = {}) => {
      if (!toyaSessionId) {
        console.warn(
          "[TOYA] Tentou enviar evento mas sessão não está inicializada:",
          eventType
        );
        return false;
      }

      const emitter = (window as any)[toyaSessionId];
      if (!emitter) {
        console.error("[TOYA] EventEmitter não encontrado:", toyaSessionId);
        return false;
      }

      console.log(`[TOYA] Enviando evento: ${eventType}`, detail);
      const event = new CustomEvent(eventType, { detail });
      emitter.dispatchEvent(event);
      return true;
    },
    [toyaSessionId]
  );

  useEffect(() => {
    isRunningRef.current = isRunning;
    isCompilerModeRef.current = isCompilerMode;
  }, [isRunning, isCompilerMode]);

  /**
   * Configurar listeners para eventos TOYA
   * Refatorado seguindo o padrão do CodeRunner (com rastreamento de listeners)
   * IMPORTANTE: Definido ANTES do useEffect de injeção para evitar erro de referência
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
      // Marcar que a sessão TOYA terminou para exibir botão de finalizar
      setIsToyaSessionEnded(true);
      setIsRunning(false);
      isExerciseActiveRef.current = false; // Marcar exercício como inativo

      // Enviar telemetria restante no buffer antes de limpar
      setTelemetryBuffer((buffer) => {
        if (buffer.length > 0 && sessionRef.current) {
          console.log(
            `📤 [TOYA] Enviando ${buffer.length} leituras finais de telemetria...`
          );
          sessionsService
            .sendTelemetry(sessionRef.current.id, { readings: buffer })
            .then(() => {
              console.log("✓ Telemetria final enviada com sucesso");
            })
            .catch((err) => {
              console.error("❌ Erro ao enviar telemetria final:", err);
            });
        }
        return []; // Limpar buffer
      });

      // Limpar todos os listeners e código TOYA
      setTimeout(() => {
        cleanupToyaExecution();
        console.log("[TOYA] Limpeza completa após session:end");
      }, 100); // Pequeno delay para permitir processamento de eventos finais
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
        // Calcular força média de TODOS os dedos (para telemetria completa)
        const avgForceAllFingers =
          sensors.reduce((a, b) => a + b, 0) / sensors.length;

        // Atualizar leituras em tempo real SOMENTE se exercício ativo
        if (isExerciseActiveRef.current) {
          const now = new Date().toLocaleTimeString("pt-BR");
          const targetForce = currentExerciseRef.current?.force || 0;

          const fingerNames = [
            "Polegar",
            "Indicador",
            "Médio",
            "Anular",
            "Mindinho",
          ];

          setSensorData(
            sensors.map((value, index) => ({
              time: now,
              value: value,
              status: value >= targetForce * 0.9 ? "✓ OK" : "↑ Aumentar",
              hand: "Luva",
              finger: fingerNames[index] || `Dedo ${index + 1}`,
            }))
          );

          // ACUMULAR FORÇA PARA CÁLCULO DE MÉTRICAS (modo TOYA)
          // IMPORTANTE: Calcular média APENAS dos dedos ativos do exercício
          if (isCompilerModeRef.current && currentExerciseRef.current) {
            const activeFingers = currentExerciseRef.current.fingers || [
              0, 1, 2, 3, 4,
            ];

            // Calcular força média apenas dos dedos ativos
            const activeFingerForces = activeFingers.map(
              (index) => sensors[index]
            );
            const avgForceActiveFingers =
              activeFingerForces.reduce((a, b) => a + b, 0) /
              activeFingerForces.length;

            setExerciseForceData((prev) => [...prev, avgForceActiveFingers]);

            // Log ocasional para debug
            if (Math.random() < 0.01) {
              console.log(
                `[Métricas TOYA] Acumulando força: ${avgForceActiveFingers.toFixed(1)} (alvo: ${targetForce}) - Dedos ativos: [${activeFingers.join(", ")}]`
              );
            }
          }
        }

        // TELEMETRIA: Adicionar ao buffer (SEMPRE quando há sessão ativa)
        if (sessionRef.current) {
          const telemetryEntry = {
            timestamp: new Date().toISOString(),
            payload: {
              polegar: sensors[0],
              indicador: sensors[1],
              medio: sensors[2],
              anular: sensors[3],
              mindinho: sensors[4],
              averageForce: avgForceAllFingers,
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

            // Log periódico
            if (newBuffer.length % 20 === 0) {
              console.log(
                `✓ [TOYA Telemetria] ${newBuffer.length} leituras no buffer (força média: ${avgForceAllFingers.toFixed(1)})`
              );
            }

            // Envia telemetria para o backend a cada 50 leituras
            if (newBuffer.length >= 50) {
              const sessionId = sessionRef.current?.id;
              if (sessionId) {
                console.log(
                  `📤 [TOYA] Enviando ${newBuffer.length} leituras de telemetria...`
                );
                sessionsService
                  .sendTelemetry(sessionId, {
                    readings: newBuffer,
                  })
                  .then(() => {
                    console.log("✓ Telemetria enviada com sucesso");
                    setTelemetryBuffer([]);
                  })
                  .catch((err) => {
                    console.error("❌ Erro ao enviar telemetria:", err);
                  });
              }
            }

            return newBuffer;
          });
        }
      }
    });

    addListener("glove:error", (e: Event) => {
      const detail = (e as CustomEvent).detail;
      logEvent("glove:error", detail);

      // Ignorar erro de "user gesture" - é esperado se o código TOYA tenta conectar sem ação do usuário
      const errorMessage = detail.error?.message || detail.error || "";
      if (errorMessage.includes("Must be handling a user gesture")) {
        console.warn(
          "[TOYA] Ignorando erro de user gesture - Bluetooth será conectado pelo nosso serviço"
        );
        return;
      }

      console.error("[TOYA] Erro na luva:", detail.error);
    });

    // Eventos de exercício
    addListener("exercise:created", (e: Event) => {
      const detail = (e as CustomEvent).detail;
      logEvent("exercise:created", detail);
      console.log("[TOYA] Exercício criado:", detail);

      setExercises((prev) => {
        // Verificar se já existe para evitar duplicatas
        if (prev.some((ex) => ex.id === String(detail.id))) {
          console.log("[TOYA] Exercício duplicado ignorado:", detail.id);
          return prev;
        }

        // Buscar dados completos de window.exercicios (fonte confiável)
        const globalExercises = (window as any).exercicios;
        const exerciseData =
          globalExercises && detail.id ? globalExercises[detail.id] : null;

        const newExercise: Exercise = {
          id: String(detail.id),
          name: detail.name || exerciseData?.nome || "Exercício",
          icon: getExerciseIcon(detail.name || exerciseData?.nome || ""),
          force: exerciseData?.forca_alvo || detail.targetForce || 50,
          duration: exerciseData?.tempo_execucao || detail.duration || 30,
          repetitions: exerciseData?.repeticoes || detail.repetitions || 1,
          exerciseDefId: detail.exerciseDefId || "",
          notes: detail.description,
          fingers: exerciseData?.dedos
            ? exerciseData.dedos.map((f: number) => f - 1)
            : detail.fingers
              ? detail.fingers.map((f: number) => f - 1)
              : getActiveFingers(detail.name || ""), // Converter de 1-based para 0-based
        };

        console.log("[TOYA] Exercício criado com valores:", {
          name: newExercise.name,
          force: newExercise.force,
          duration: newExercise.duration,
          repetitions: newExercise.repetitions,
          fingers: newExercise.fingers,
          source: exerciseData ? "window.exercicios" : "event detail",
        });

        // CRIAR SessionExercise no backend se houver sessão ativa
        // IMPORTANTE: Verificar se já existe no backend para evitar duplicação
        if (
          sessionRef.current &&
          !createdToyaExercisesRef.current.has(String(detail.id))
        ) {
          console.log("[TOYA] Criando SessionExercise no backend...");

          // Marcar como em criação IMEDIATAMENTE para evitar corrida
          createdToyaExercisesRef.current.add(String(detail.id));

          // Buscar therapyPlanItem correspondente ao exercício (se existir)
          const planItem = activePlan?.items?.find(
            (item: any) => item.exerciseDef?.name === newExercise.name
          );

          if (planItem) {
            console.log("[TOYA] TherapyPlanItem encontrado:", planItem.id);
          } else {
            console.log(
              "[TOYA] Criando SessionExercise sem TherapyPlanItem (modo TOYA puro)"
            );
          }

          sessionsService
            .createExercise(sessionRef.current.id, {
              theraphyPlanItemId: planItem?.id, // Opcional - pode ser undefined
              order: prev.length + 1,
              targetForcePct: newExercise.force,
              durationSec: newExercise.duration,
              repetitionsPlanned: newExercise.repetitions,
              notes: newExercise.name || `Exercício ${prev.length + 1}`,
            })
            .then((createdExercise) => {
              console.log(
                `✓ [TOYA] SessionExercise ${createdExercise.id} criado no backend`,
                {
                  name: detail.name,
                  order: prev.length + 1,
                  targetForce:
                    detail.targetForce || planItem?.targetForcePct || 50,
                  duration: detail.duration || planItem?.durationSec || 30,
                  repetitions: detail.repetitions || planItem?.repetitions || 1,
                }
              );
              // Atualizar exercício com sessionExerciseId
              setExercises((current) =>
                current.map((ex) =>
                  ex.id === String(detail.id)
                    ? { ...ex, sessionExerciseId: createdExercise.id }
                    : ex
                )
              );
            })
            .catch((err) => {
              console.error("[TOYA] Erro ao criar SessionExercise:", err);
            });
        }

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
      isExerciseActiveRef.current = true; // Marca exercício como ativo
      console.log(
        "✓ [SensorData] isExerciseActiveRef marcado como TRUE - leituras serão exibidas"
      );

      // Resetar dados de força ao iniciar novo exercício
      setExerciseForceData([]);
      setExerciseStartTime(new Date());
      console.log(
        "[Métricas TOYA] Dados de força resetados para novo exercício"
      );

      // IMPORTANTE: Buscar dados completos de window.exercicios
      // porque o evento exercise:start não envia targetForce/duration
      const globalExercises = (window as any).exercicios;
      const exerciseData =
        globalExercises && detail.id ? globalExercises[detail.id] : null;

      if (exerciseData) {
        console.log(
          "[TOYA] Dados completos de window.exercicios:",
          exerciseData
        );
      }

      // Encontrar e selecionar o exercício na lista
      if (detail.name || detail.id) {
        setExercises((prev) => {
          const index = prev.findIndex(
            (ex) => ex.name === detail.name || ex.id === String(detail.id)
          );

          if (index !== -1) {
            setCurrentExerciseIndex(index);
            // Atualizar com dados de window.exercicios se disponível
            const updated = [...prev];
            updated[index] = {
              ...updated[index],
              force:
                exerciseData?.forca_alvo ||
                detail.targetForce ||
                updated[index].force,
              duration:
                exerciseData?.tempo_execucao ||
                detail.duration ||
                updated[index].duration,
              repetitions:
                exerciseData?.repeticoes ||
                detail.repetitions ||
                updated[index].repetitions,
              fingers: exerciseData?.dedos
                ? exerciseData.dedos.map((f: number) => f - 1)
                : detail.fingers
                  ? detail.fingers.map((f: number) => f - 1)
                  : updated[index].fingers,
            };
            console.log(
              "[TOYA] Exercício atualizado no start com dados completos:",
              updated[index]
            );
            return updated;
          } else {
            // Criar exercício temporário com dados de window.exercicios
            const newExercise: Exercise = {
              id: String(detail.id) || `temp-${Date.now()}`,
              name: detail.name || "Exercício",
              icon: getExerciseIcon(detail.name || ""),
              force: exerciseData?.forca_alvo || detail.targetForce || 0,
              duration: exerciseData?.tempo_execucao || detail.duration || 0,
              repetitions: exerciseData?.repeticoes || detail.repetitions || 1,
              exerciseDefId: "",
              fingers: exerciseData?.dedos
                ? exerciseData.dedos.map((f: number) => f - 1)
                : detail.fingers
                  ? detail.fingers.map((f: number) => f - 1)
                  : getActiveFingers(detail.name || ""),
            };
            console.log(
              "[TOYA] Exercício criado no start com dados completos:",
              newExercise
            );
            setCurrentExerciseIndex(prev.length);
            return [...prev, newExercise];
          }
        });
      }
    });

    addListener("exercise:progress", (e: Event) => {
      const detail = (e as CustomEvent).detail;
      // Atualizar força (fonte primária em modo TOYA)
      if (detail.averageForce !== undefined) {
        setCurrentForce(detail.averageForce);
        // Log ocasional para debug
        if (Math.floor(detail.averageForce) % 50 === 0) {
          console.log(
            `✓ [TOYA] Força do progress: ${detail.averageForce.toFixed(1)}`
          );
        }
      }
      // Atualizar progresso e tempo baseado no evento
      if (detail.time !== undefined && currentExerciseRef.current) {
        const totalTimeMs = currentExerciseRef.current.duration;
        const elapsed = detail.time; // Tempo decorrido em ms
        const remaining = Math.max(0, totalTimeMs - elapsed);

        setElapsedTime(elapsed);
        setRemainingTime(remaining);

        const progressPct = Math.min(100, (elapsed / totalTimeMs) * 100);
        setProgress(progressPct);

        // Log para debug (a cada 10% de progresso)
        if (Math.floor(progressPct) % 10 === 0) {
          console.log(
            `[Progress] ${progressPct.toFixed(1)}% - ${(elapsed / 1000).toFixed(1)}s/${(totalTimeMs / 1000).toFixed(1)}s`
          );
        }
      }
    });

    addListener("exercise:repetition:start", (e: Event) => {
      const detail = (e as CustomEvent).detail;
      logEvent("exercise:repetition:start", detail);
      setCurrentRepetition(detail.repetition || 1);
      setProgress(0);
      setElapsedTime(0);
      if (currentExerciseRef.current) {
        setRemainingTime(currentExerciseRef.current.duration);
      }

      console.log(
        `[Métricas TOYA] Repetição ${detail.repetition} iniciada - mantendo ${exerciseForceData.length} leituras acumuladas`
      );

      // Se estiver rodando, automaticamente enviar comando para continuar
      // (o código TOYA agora aguarda este comando antes de iniciar cada repetição)
      if (isRunningRef.current && isCompilerModeRef.current) {
        console.log(
          "[TOYA] Repetição iniciada - enviando comando para continuar"
        );
        // Pequeno delay para garantir que o listener do TOYA já está pronto
        setTimeout(() => {
          dispatchToyaEvent("exercise:repetition:start-command", {});
        }, 100);
      }
    });

    addListener("exercise:repetition:end", (e: Event) => {
      const detail = (e as CustomEvent).detail;
      logEvent("exercise:repetition:end", detail);
      console.log("[TOYA] Repetição concluída:", detail.repetition);
      // Não resetar progress aqui - deixar o próximo repetition:start fazer isso
    });

    addListener("exercise:end", (e: Event) => {
      const detail = (e as CustomEvent).detail;
      logEvent("exercise:end", detail);
      console.log("[TOYA] Exercício finalizado:", detail.name);
      isExerciseActiveRef.current = false; // Marca exercício como inativo
      console.log(
        "ℹ️ [SensorData] isExerciseActiveRef marcado como FALSE - leituras pausadas"
      );
      setSensorData([]); // Limpar leituras ao finalizar exercício
      setProgress(100);

      // CALCULAR E ENVIAR MÉTRICAS AO BACKEND (modo TOYA)
      if (
        isCompilerModeRef.current &&
        sessionRef.current &&
        currentExerciseRef.current?.sessionExerciseId
      ) {
        // Usar callback funcional para pegar o estado mais recente de exerciseForceData
        setExerciseForceData((currentForceData) => {
          if (currentForceData.length === 0) {
            console.warn(
              `[Métricas TOYA] Nenhuma leitura de força coletada para o exercício`
            );
            return currentForceData;
          }

          const targetForce = currentExerciseRef.current!.force; // Porcentagem alvo
          const tolerance = 10; // Tolerância de ±10%

          // Calcular força média
          const avgForcePct = Math.round(
            currentForceData.reduce((a, b) => a + b, 0) /
              currentForceData.length
          );

          // Calcular taxa de sucesso (% de leituras dentro da tolerância)
          const successReadings = currentForceData.filter(
            (f) => Math.abs(f - targetForce) <= tolerance
          ).length;
          const successRatePct = Math.round(
            (successReadings / currentForceData.length) * 100
          );

          console.log(
            `[Métricas TOYA] Exercício concluído:`,
            `\n  - ${currentForceData.length} leituras`,
            `\n  - Força média: ${avgForcePct}% (alvo: ${targetForce}%)`,
            `\n  - Taxa de sucesso: ${successRatePct}%`,
            `\n  - Repetições: ${currentRepetitionRef.current}/${currentExerciseRef.current!.repetitions}`
          );

          // Atualizar exercício no backend
          sessionsService
            .updateExercise(
              sessionRef.current!.id,
              currentExerciseRef.current!.sessionExerciseId!,
              {
                repetitionsDone: currentRepetitionRef.current,
                avgForcePct,
                successRatePct,
              }
            )
            .then(() => {
              console.log(
                `✓ [Métricas TOYA] SessionExercise ${currentExerciseRef.current?.sessionExerciseId} atualizado no backend`
              );
            })
            .catch((err) => {
              console.error(
                "[Métricas TOYA] Erro ao atualizar exercício:",
                err
              );
            });

          // Resetar dados de força para o próximo exercício
          return [];
        });
      }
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

    console.log(
      `✓ [TOYA] ${toyaEventListenersRef.current.length} listeners configurados`
    );

    // O código TOYA inicia automaticamente após ser injetado
    // NÃO disparar control:action aqui para evitar re-execução após session:end
  }, []);

  // Effect para injetar e iniciar o código TOYA quando a sessão começar
  // Refatorado seguindo o padrão do CodeRunner que funciona 100%
  useEffect(() => {
    // Guard 1: evitar injeção duplicada (React StrictMode)
    if (toyaCodeInjectedRef.current) {
      console.log("⚠️ Código TOYA já injetado - ignorando chamada duplicada");
      return;
    }

    // Guard 2: evitar injeção se já existe sessão TOYA ativa
    const existingSession = Object.keys(window).find((k) =>
      k.startsWith("toya_session_")
    );
    if (existingSession) {
      console.log(
        "⚠️ Sessão TOYA já existe - ignorando injeção:",
        existingSession
      );
      toyaCodeInjectedRef.current = true; // Marcar como injetado para prevenir re-tentativas
      return;
    }

    // Guard 3: Não re-injetar se a sessão TOYA já terminou
    if (isToyaSessionEnded) {
      console.log("⚠️ Sessão TOYA já finalizada - não re-injetar código");
      return;
    }

    // Só injetar se todas as condições forem atendidas
    // NÃO depender de isRunning - o código deve estar pronto antes do usuário apertar play
    if (!isCompilerMode || toyaSessionId || !activePlan?.generatedJsCode) {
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

    // Remover TODOS os scripts TOYA anteriores (incluindo scripts VM gerados dinamicamente)
    const existingScript = document.getElementById("toya-generated-script");
    if (existingScript) {
      console.log("🗑️ [TOYA] Removendo script existente");
      existingScript.remove();
    }

    // Remover TODOS os scripts gerados dinamicamente que possam estar rodando
    const allScripts = document.querySelectorAll(
      'script[type="text/javascript"]'
    );
    allScripts.forEach((script) => {
      if (script.textContent?.includes("__TOYA_SESSION_ID")) {
        console.log("🗑️ [TOYA] Removendo script VM dinâmico");
        script.remove();
      }
    });

    // Limpar exercícios do state apenas se em modo compilador puro
    // (evita conflito com exercícios carregados do backend)
    if (!activePlan.items || activePlan.items.length === 0) {
      setExercises([]);
    }

    // PASSO 2: Criar e injetar o script usando Blob URL (contorna limitações de appendChild)
    try {
      const blob = new Blob([activePlan.generatedJsCode], {
        type: "application/javascript",
      });
      const blobUrl = URL.createObjectURL(blob);
      const script = document.createElement("script");
      script.type = "module";
      script.src = blobUrl;
      script.id = "toya-generated-script";
      script.onload = () => URL.revokeObjectURL(blobUrl);
      script.onerror = (e) => {
        URL.revokeObjectURL(blobUrl);
        console.error("❌ [TOYA] Erro ao carregar script:", e);
      };
      document.body.appendChild(script);
      console.log("✅ [TOYA] Script injetado no DOM via Blob URL");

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
          console.log(
            "✓ [TOYA] Exercícios detectados:",
            Object.keys(globalExercises).length
          );

          const loadedExercises: Exercise[] = Object.values(
            globalExercises
          ).map((ex: any) => ({
            id: ex.id.toString(),
            name: ex.nome || "Exercício",
            icon: getExerciseIcon(ex.nome || ""),
            force: ex.forca_alvo || 0,
            duration: ex.tempo_execucao || 0,
            repetitions: ex.repeticoes || 1,
            exerciseDefId: "",
            notes: "",
          }));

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
      toyaCodeInjectedRef.current = false;
    }
  }, [isCompilerMode, toyaSessionId, activePlan, setupToyaListeners]);

  useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  useEffect(() => {
    currentExerciseRef.current = currentExercise;
  }, [currentExercise]);

  useEffect(() => {
    currentRepetitionRef.current = currentRepetition;
  }, [currentRepetition]);

  const overallProgress =
    currentExercise && totalExercises > 0
      ? Math.round(
          ((currentExerciseIndex +
            currentRepetition / currentExercise.repetitions) /
            totalExercises) *
            100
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

  // Callback de Bluetooth REMOVIDO - TOYA controla 100% via eventos glove:data

  /**
   * HOOK: Cleanup do TOYA ao desmontar componente (padrão CodeRunner)
   */
  useEffect(() => {
    return () => {
      console.log("[TOYA] Componente desmontando - executando cleanup");
      // Limpar diretamente sem depender da função no array de dependências
      // para evitar loop infinito de re-execução

      // Parar intervals
      if (toyaExecutionIntervalRef.current) {
        clearInterval(toyaExecutionIntervalRef.current);
        toyaExecutionIntervalRef.current = null;
      }

      // Remover script do DOM PRIMEIRO
      const existingScript = document.getElementById("toya-generated-script");
      if (existingScript) {
        existingScript.remove();
      }

      // Limpar TODAS as sessões TOYA do window
      Object.keys(window)
        .filter((k) => k.startsWith("toya_session_"))
        .forEach((sessionKey) => {
          delete (window as any)[sessionKey];
        });

      // Limpar exercicios
      if ((window as any).exercicios) {
        delete (window as any).exercicios;
      }

      // Resetar flag de código injetado
      toyaCodeInjectedRef.current = false;
    };
  }, []); // Array vazio - executar apenas ao desmontar o componente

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
      // Marcar como inativo temporariamente ao trocar
      isExerciseActiveRef.current = false;
      setSensorData([]); // Limpar dados de sensor ao trocar

      setCurrentExerciseIndex((prev) => prev + 1);
      setCurrentRepetition(1);
      setProgress(0);
      setCurrentForce(0);
      setExerciseForceData([]); // Limpar dados de força do exercício anterior

      // Em modo não-TOYA, se estava rodando, manter como ativo
      if (!isCompilerMode && isRunningRef.current) {
        isExerciseActiveRef.current = true;
      }
    } else {
      // Último exercício completo - marcar como inativo
      isExerciseActiveRef.current = false;
      setSensorData([]);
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
    // Se estiver em modo compilador com sessão TOYA ativa
    if (isCompilerMode && toyaSessionId) {
      if (isRunning) {
        // Pausar execução
        dispatchToyaEvent("control:action", { action: "pause" });
        setIsRunning(false);
      } else {
        // Iniciar sessão no backend se ainda estiver CREATED
        if (session && session.status === "CREATED") {
          try {
            console.log("[TOYA] Iniciando sessão no backend...");
            await sessionsService.startSession(session.id);
            // Atualizar estado local da sessão
            setSession({
              ...session,
              status: "RUNNING",
              startedAt: new Date().toISOString(),
            });
            console.log("✓ Sessão iniciada no backend");
          } catch (error) {
            console.error("Erro ao iniciar sessão:", error);
            setError("Erro ao iniciar sessão. Por favor, tente novamente.");
            return;
          }
        }

        // Iniciar próximo exercício ou repetição
        // O código TOYA aguarda o evento 'exercise:start-command' para iniciar o primeiro exercício
        // e 'exercise:repetition:start-command' para cada repetição
        console.log("[TOYA] Enviando comando de início...");

        // Enviar ambos os eventos para garantir que o código continue
        // O TOYA só vai responder ao evento que está aguardando no momento
        dispatchToyaEvent("exercise:start-command", {});
        dispatchToyaEvent("exercise:repetition:start-command", {});

        setIsRunning(true);
      }
      return; // Em modo compilador, não executar a lógica padrão abaixo
    }

    // Todas as sessões usam código TOYA agora - não há mais modo legado
    console.warn(
      "[TOYA] Modo legado não está mais disponível - use apenas código TOYA"
    );
  };

  const handleFinishSession = async () => {
    if (!session) return;

    // Marcar exercício como inativo ao finalizar
    isExerciseActiveRef.current = false;
    setSensorData([]);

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
          <Button
            variant="outlined"
            onClick={() => navigate(`/pacientes/${id}`)}
            sx={{
              color: "#1A535C",
              borderColor: "#1A535C",
              "&:hover": {
                backgroundColor: "#1A535C",
                color: "#FFF",
                borderColor: "#1A535C",
              },
            }}
          >
            🔄 Recarregar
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
                isBluetoothConnected
                  ? "🔗 Luva Conectada"
                  : "⏳ Aguardando Luva"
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
                    <HandVisualization
                      activeFingers={
                        currentExercise.fingers ||
                        getActiveFingers(currentExercise.name)
                      }
                    />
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
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 2,
                      width: "100%",
                    }}
                  >
                    <Typography
                      sx={{
                        fontFamily: "Roboto, sans-serif",
                        fontSize: "14px",
                        fontWeight: 600,
                        color: "#1A535C",
                      }}
                    >
                      {Math.round(progress)}%
                      {currentExercise &&
                        ` • ${(elapsedTime / 1000).toFixed(1)}s / ${(currentExercise.duration / 1000).toFixed(1)}s`}
                    </Typography>

                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 0.5,
                        ml: "auto",
                      }}
                    >
                      <Typography
                        variant="caption"
                        sx={{ fontSize: "11px", color: "#999" }}
                      >
                        0-4095
                      </Typography>
                      <Switch
                        checked={!isAbsoluteValues}
                        onChange={(e) => setIsAbsoluteValues(!e.target.checked)}
                        size="small"
                        sx={{
                          "& .MuiSwitch-switchBase.Mui-checked": {
                            color: "#4ECDC4",
                          },
                          "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track":
                            {
                              backgroundColor: "#4ECDC4",
                            },
                        }}
                      />
                      <Typography
                        variant="caption"
                        sx={{ fontSize: "11px", color: "#999" }}
                      >
                        %
                      </Typography>
                    </Box>
                  </Box>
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
                <Typography
                  sx={{
                    fontFamily: "Roboto, sans-serif",
                    fontSize: "11px",
                    color: "#999",
                    mt: 0.5,
                    textAlign: "center",
                  }}
                >
                  {currentExercise && currentExercise.duration > 0
                    ? `Tempo restante: ${(remainingTime / 1000).toFixed(1)}s / ${(currentExercise.duration / 1000).toFixed(1)}s`
                    : "Aguardando início..."}
                </Typography>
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
                        {currentExercise && currentExercise.force > 0
                          ? formatTargetForce(currentExercise.force)
                          : "Aguardando..."}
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
                        {formatForceValue(currentForce)}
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
            {isToyaSessionEnded && (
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
              onClose={() => {
                console.log("Fechamento do modal de decisão prevenido");
              }} // Prevent closing by clicking outside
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
