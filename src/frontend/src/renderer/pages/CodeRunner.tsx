import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import CircularProgress from "@mui/material/CircularProgress";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import BuildIcon from "@mui/icons-material/Build";
import CodeIcon from "@mui/icons-material/Code";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DeleteIcon from "@mui/icons-material/Delete";
import TerminalIcon from "@mui/icons-material/Terminal";
import AccountTreeIcon from "@mui/icons-material/AccountTree";
import TableChartIcon from "@mui/icons-material/TableChart";
import TokenIcon from "@mui/icons-material/Token";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import StopIcon from "@mui/icons-material/Stop";
import PauseIcon from "@mui/icons-material/Pause";
import FitnessCenterIcon from "@mui/icons-material/FitnessCenter";
import SensorsIcon from "@mui/icons-material/Sensors";
import ListAltIcon from "@mui/icons-material/ListAlt";
import LinearProgress from "@mui/material/LinearProgress";
import Collapse from "@mui/material/Collapse";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import SendIcon from "@mui/icons-material/Send";
import { compilerService } from "../services/compilerService";

/**
 * ESTRUTURA DE DADOS DO TOKEN
 */
interface Token {
  tipo: string;
  valor: string;
  linha: number;
}

/**
 * ESTRUTURA DE DADOS DO NÓ DA AST
 */
interface ASTNode {
  tipo: string;
  op: string;
  valor?: string;
  linha?: number;
  filhos?: Record<string, ASTNode | null>;
}

/**
 * ESTRUTURA DA TABELA DE SÍMBOLOS
 */
interface SymbolEntry {
  nome?: string;
  tipo?: string;
  valor?: unknown;
  linha?: number;
  escopo?: string;
}

/**
 * Aba ativa da IDE
 */
type TabValue = "editor" | "execution";

/**
 * Aba de resultado
 */
type ResultTab = "tokens" | "ast" | "symbols";

/**
 * ESTRUTURA DE LOG DE EVENTO TOYA
 */
export interface ToyaEventLog {
  type: string;
  timestamp: number;
  detail: Record<string, unknown>;
}

/**
 * ESTRUTURA DE DADOS DOS SENSORES
 */
export interface SensorData {
  polegar: number;
  indicador: number;
  medio: number;
  anelar: number;
  minimo: number;
}

/**
 * ESTRUTURA DE PROGRESSO DO EXERCÍCIO
 */
export interface ExerciseProgress {
  active: boolean;
  id: number | null;
  name: string;
  currentRep: number;
  totalReps: number;
  averageForce: number;
  status: string;
  timeElapsed: number;
}

/**
 * ESTRUTURA DE EVENTO CUSTOMIZADO PARA ENVIO
 */
export interface CustomEventAction {
  id: string;
  label: string;
  eventType: string;
  payload: Record<string, unknown>;
  color?: string;
  icon?: "play" | "pause" | "stop" | "send" | "fitness";
}

/**
 * Componente para renderizar a AST recursivamente
 */
const ASTTreeNode = ({
  node,
  depth = 0,
}: {
  node: ASTNode | null;
  depth?: number;
}) => {
  if (!node) return null;

  const hasChildren = node.filhos && Object.keys(node.filhos).length > 0;

  return (
    <Box sx={{ ml: depth * 2 }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          py: 0.5,
          px: 1,
          borderRadius: "4px",
          backgroundColor: depth % 2 === 0 ? "#F8F9FA" : "#FFF",
          border: "1px solid #E8E8E8",
          mb: 0.5,
        }}
      >
        <Box
          sx={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            backgroundColor: node.tipo === "NoFolha" ? "#4ECDC4" : "#1A535C",
          }}
        />
        <Typography
          sx={{
            fontFamily: "monospace",
            fontSize: "12px",
            fontWeight: 600,
            color: "#1A535C",
          }}
        >
          {node.op}
        </Typography>
        {node.valor && (
          <Typography
            sx={{
              fontFamily: "monospace",
              fontSize: "11px",
              color: "#666",
              backgroundColor: "#E8F4F5",
              px: 1,
              borderRadius: "4px",
            }}
          >
            "{node.valor}"
          </Typography>
        )}
        {node.linha && (
          <Typography
            sx={{
              fontFamily: "monospace",
              fontSize: "10px",
              color: "#999",
            }}
          >
            L{node.linha}
          </Typography>
        )}
        <Typography
          sx={{
            fontFamily: "monospace",
            fontSize: "10px",
            color: node.tipo === "NoFolha" ? "#4ECDC4" : "#999",
            ml: "auto",
          }}
        >
          {node.tipo}
        </Typography>
      </Box>

      {hasChildren && node.filhos && (
        <Box sx={{ borderLeft: "2px solid #E8E8E8", ml: 1, pl: 1 }}>
          {Object.entries(node.filhos).map(([key, childNode]) => {
            if (!childNode) return null;
            return (
              <Box key={key} sx={{ mb: 0.5 }}>
                <Typography
                  sx={{
                    fontFamily: "monospace",
                    fontSize: "10px",
                    color: "#999",
                    mb: 0.25,
                  }}
                >
                  {key}:
                </Typography>
                <ASTTreeNode node={childNode} depth={depth + 1} />
              </Box>
            );
          })}
        </Box>
      )}
    </Box>
  );
};

/**
 * CodeRunner - IDE para código TOYA
 *
 * Esta página permite ao usuário:
 * 1. Escrever código na linguagem TOYA
 * 2. Compilar o código (verifica erros léxicos, sintáticos e semânticos)
 * 3. Gerar código JavaScript a partir do código TOYA
 * 4. Visualizar o código gerado na aba de execução
 *
 * IMPORTANTE: A lógica de execução do código gerado deve ser implementada pelo desenvolvedor
 */
export default function CodeRunner() {
  const navigate = useNavigate();

  // Estado das abas
  const [activeTab, setActiveTab] = useState<TabValue>("editor");
  const [resultTab, setResultTab] = useState<ResultTab>("tokens");

  // Estado do editor
  const [toyaCode, setToyaCode] = useState<string>(`// Exemplo de código TOYA
INICIA_SESSAO "Treino de Força" {
    
    // Conexão e preparação da luva
    logico conectado = conectar_luva()
    
    se (conectado == falso) {
        mostrar "Erro: não foi possível conectar a luva."
        retorna
    }
    
    numero luva_direita = adicionar_luva("luva_direita", "direita")
    
    mostrar "Luva conectada. Iniciando calibração..."
    calibrar_luva()
    mostrar "Calibração concluída."
    
    // Criação do exercício
    numero ex1 = criar_exercicio("Pinça palmar", 1, 2)
    
    // Configuração: força alvo 3000, 4 repetições
    configurar_exercicio_forca(ex1, 3000, 4)
    
    // Tempo máximo de 5 segundos por repetição
    configurar_exercicio_tempo(ex1, 5000)
    
    // Execução do exercício
    mostrar "Iniciando exercício: Pinça palmar"
    executar_exercicio(ex1)
    mostrar "Exercício concluído."

} FINALIZA_SESSAO
`);

  // Ref para sincronizar scroll
  const lineNumbersRef = useRef<HTMLDivElement>(null);

  // Estado e refs para painel redimensionável
  const [resultPanelWidth, setResultPanelWidth] = useState(400);
  const [isResultPanelVisible, setIsResultPanelVisible] = useState(true);
  const [isResizing, setIsResizing] = useState(false);
  const resizeRef = useRef<HTMLDivElement>(null);
  const minPanelWidth = 250;
  const maxPanelWidth = 700;

  // Estado da compilação
  const [isCompiling, setIsCompiling] = useState(false);
  const [compileResult, setCompileResult] = useState<{
    success: boolean;
    tokens?: Token[];
    ast?: ASTNode;
    symbolTable?: Record<string, SymbolEntry>;
    error?: Record<string, unknown>;
  } | null>(null);

  // Estado da geração de código
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedCode, setGeneratedCode] = useState<string>("");

  // ============================================================
  // ESTADOS PARA EXECUÇÃO - Implementar lógica aqui
  // ============================================================
  const [isExecuting, setIsExecuting] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [executionLogs, setExecutionLogs] = useState<ToyaEventLog[]>([]);
  const [sensorData, setSensorData] = useState<SensorData>({
    polegar: 0,
    indicador: 0,
    medio: 0,
    anelar: 0,
    minimo: 0,
  });
  const [exerciseProgress, setExerciseProgress] =
    useState<ExerciseProgress | null>(null);
  const [outputMessages, setOutputMessages] = useState<string[]>([]);
  const [isCodeExpanded, setIsCodeExpanded] = useState(false);

  // Estado para eventos customizados (pode ser configurado dinamicamente)
  const [customEventActions, setCustomEventActions] = useState<
    CustomEventAction[]
  >([
    {
      id: "start-exercise",
      label: "Iniciar Exercício",
      eventType: "exercise:start-command",
      payload: {},
      color: "#4CAF50",
      icon: "play",
    },
    {
      id: "pause",
      label: "Pausar",
      eventType: "control:action",
      payload: { action: "pause" },
      color: "#FFC107",
      icon: "pause",
    },
    {
      id: "resume",
      label: "Retomar",
      eventType: "control:action",
      payload: { action: "resume" },
      color: "#2196F3",
      icon: "play",
    },
    {
      id: "stop",
      label: "Parar",
      eventType: "control:action",
      payload: { action: "stop" },
      color: "#F44336",
      icon: "stop",
    },
  ]);

  const eventListenersRef = useRef<{ type: string; listener: EventListener }[]>(
    []
  );
  const executionIntervalRef = useRef<ReturnType<typeof setInterval> | null>(
    null
  );

  const cleanupExecution = useCallback(() => {
    // Limpar interval de busca
    if (executionIntervalRef.current) {
      clearInterval(executionIntervalRef.current);
      executionIntervalRef.current = null;
    }

    // Remover script
    const existingScript = document.getElementById("toya-execution-script");
    if (existingScript) {
      existingScript.remove();
    }

    // Limpar event emitter do window
    if (sessionId) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const eventEmitter = (window as any)[sessionId] as
        | EventTarget
        | undefined;
      if (eventEmitter) {
        // Remover todos os listeners registrados
        eventListenersRef.current.forEach(({ type, listener }) => {
          eventEmitter.removeEventListener(type, listener);
        });
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        delete (window as any)[sessionId];
      }
    }

    // Limpar lista de listeners
    eventListenersRef.current = [];
  }, [sessionId]);

  // Estado do snackbar
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState<
    "success" | "error" | "warning" | "info"
  >("success");

  /**
   * Toggle painel de resultados (Cmd/Ctrl + B)
   */
  const toggleResultPanel = useCallback(() => {
    setIsResultPanelVisible((prev) => !prev);
  }, []);

  /**
   * Handler para redimensionamento do painel
   */
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  }, []);

  /**
   * Effect para keyboard shortcut e mouse events de resize
   */
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd+B (Mac) ou Ctrl+B (Windows/Linux)
      if ((e.metaKey || e.ctrlKey) && e.key === "b") {
        e.preventDefault();
        toggleResultPanel();
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return;

      const containerRect = document
        .querySelector(".editor-container")
        ?.getBoundingClientRect();
      if (!containerRect) return;

      const newWidth = containerRect.right - e.clientX;
      if (newWidth >= minPanelWidth && newWidth <= maxPanelWidth) {
        setResultPanelWidth(newWidth);
      }
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isResizing, toggleResultPanel]);

  /**
   * Mostrar mensagem no snackbar
   */
  const showMessage = (
    message: string,
    severity: "success" | "error" | "warning" | "info"
  ) => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  /**
   * Compilar código TOYA
   * Faz análise léxica, sintática e semântica
   */
  const handleCompile = async () => {
    if (!toyaCode.trim()) {
      showMessage(
        "Por favor, escreva algum código antes de compilar",
        "warning"
      );
      return;
    }

    setIsCompiling(true);
    setCompileResult(null);

    try {
      const result = await compilerService.compileCode(toyaCode);

      setCompileResult({
        success: true,
        tokens: result.lexical_analysis?.tokens || [],
        ast: result.syntactic_analysis?.ast || null,
        symbolTable: result.semantic_analysis?.tabela_simbolos || {},
      });

      showMessage(
        `Compilação bem-sucedida! ${result.lexical_analysis?.total_tokens || 0} tokens identificados.`,
        "success"
      );
    } catch (error: unknown) {
      const errorData = error as Record<string, unknown>;
      const errorDetail = (errorData.detail || errorData) as Record<
        string,
        unknown
      >;
      setCompileResult({
        success: false,
        error: errorDetail,
      });
      showMessage("Erro na compilação. Verifique o código.", "error");
    } finally {
      setIsCompiling(false);
    }
  };

  /**
   * Gerar código JavaScript e mover para aba de execução
   */
  const handleGenerateAndRun = async () => {
    if (!toyaCode.trim()) {
      showMessage("Por favor, escreva algum código antes de gerar", "warning");
      return;
    }

    setIsGenerating(true);

    try {
      const { jsCode, sessionId } =
        await compilerService.generateCodeWithSessionID(toyaCode);

      setGeneratedCode(jsCode);
      setSessionId(sessionId);
      setActiveTab("execution");

      showMessage(
        "Código gerado com sucesso! Movendo para aba de execução...",
        "success"
      );
    } catch (error: unknown) {
      const err = error as Error;
      showMessage(err.message || "Erro ao gerar código", "error");
    } finally {
      setIsGenerating(false);
    }
  };

  /**
   * Copiar código gerado para a área de transferência
   */
  const handleCopyCode = async () => {
    if (!generatedCode) {
      showMessage("Nenhum código para copiar", "warning");
      return;
    }

    try {
      await navigator.clipboard.writeText(generatedCode);
      showMessage("Código copiado para a área de transferência!", "success");
    } catch {
      showMessage("Erro ao copiar código", "error");
    }
  };

  const setupEventListeners = useCallback(
    (eventEmitter: EventTarget) => {
      // Limpar listeners anteriores
      eventListenersRef.current = [];

      // Log genérico de todos os eventos
      const logEvent = (type: string, detail: Record<string, unknown>) => {
        setExecutionLogs((prev) => [
          ...prev,
          {
            type,
            timestamp: Date.now(),
            detail,
          },
        ]);
      };

      // Helper para adicionar listener e rastrear para limpeza
      const addListener = (type: string, handler: (e: Event) => void) => {
        eventEmitter.addEventListener(type, handler);
        eventListenersRef.current.push({ type, listener: handler });
      };

      // Eventos de sessão
      addListener("session:start", (e: Event) => {
        const detail = (e as CustomEvent).detail;
        logEvent("session:start", detail);
      });

      addListener("session:end", (e: Event) => {
        const detail = (e as CustomEvent).detail;
        logEvent("session:end", detail);

        // Finaliza execução e limpa tudo
        cleanupExecution();
        setIsExecuting(false);
      });

      // Eventos de output (mostrar)
      addListener("output:show", (e: Event) => {
        const detail = (e as CustomEvent).detail;
        logEvent("output:show", detail);
        setOutputMessages((prev) => [...prev, String(detail.value)]);
      });

      // Eventos de luva/sensores
      addListener("glove:connected", (e: Event) => {
        const detail = (e as CustomEvent).detail;
        logEvent("glove:connected", detail);
      });

      addListener("glove:data", (e: Event) => {
        const detail = (e as CustomEvent).detail;
        const sensors = detail.sensors as number[];
        if (sensors && sensors.length >= 5) {
          setSensorData({
            polegar: sensors[0],
            indicador: sensors[1],
            medio: sensors[2],
            anelar: sensors[3],
            minimo: sensors[4],
          });
        }
      });

      addListener("glove:disconnected", (e: Event) => {
        logEvent("glove:disconnected", {});
      });

      addListener("exercise:prepared", (e: Event) => {
        const detail = (e as CustomEvent).detail;
        logEvent("exercise:prepared", detail);
      });

      addListener("glove:error", (e: Event) => {
        const detail = (e as CustomEvent).detail;
        logEvent("glove:error", detail);
        showMessage(`Erro na luva: ${detail.error}`, "error");
      });

      // Eventos de exercício
      addListener("exercise:created", (e: Event) => {
        const detail = (e as CustomEvent).detail;
        logEvent("exercise:created", detail);
      });

      addListener("exercise:start", (e: Event) => {
        const detail = (e as CustomEvent).detail;
        logEvent("exercise:start", detail);
        setExerciseProgress({
          active: true,
          id: detail.id as number,
          name: detail.name as string,
          currentRep: 0,
          totalReps: detail.repetitions as number,
          averageForce: 0,
          status: "Iniciando...",
          timeElapsed: 0,
        });
      });

      addListener("exercise:progress", (e: Event) => {
        const detail = (e as CustomEvent).detail;
        setExerciseProgress((prev) =>
          prev
            ? {
                ...prev,
                currentRep: detail.repetition as number,
                averageForce: detail.averageForce as number,
                status: detail.status as string,
                timeElapsed: detail.time as number,
              }
            : null
        );
      });

      addListener("exercise:end", (e: Event) => {
        const detail = (e as CustomEvent).detail;
        logEvent("exercise:end", detail);
        setExerciseProgress((prev) =>
          prev ? { ...prev, active: false, status: "Concluído" } : null
        );
      });
    },
    [cleanupExecution]
  );

  const handleExecuteCode = useCallback(() => {
    cleanupExecution();

    const jsCode = generatedCode;
    if (!jsCode) {
      showMessage("Nenhum código para executar", "warning");
      return;
    }

    // Limpa estados anteriores
    setOutputMessages([]);
    setExecutionLogs([]);
    setExerciseProgress(null);
    setSensorData({
      polegar: 0,
      indicador: 0,
      medio: 0,
      anelar: 0,
      minimo: 0,
    });

    // Criar e adicionar novo script
    const script = document.createElement("script");
    script.textContent = jsCode;
    script.type = "text/javascript";
    script.id = "toya-execution-script";

    try {
      document.body.appendChild(script);
      setIsExecuting(true);

      // Usar um pequeno delay para garantir que o código TOYA tenha inicializado
      executionIntervalRef.current = setInterval(() => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const eventEmitter = (window as any)[sessionId as string];
        // checando se o eventTarget está definido
        if (eventEmitter) {
          console.log(
            "Event source definido, parando o intervalo. sessionId:",
            sessionId
          );
          if (executionIntervalRef.current) {
            clearInterval(executionIntervalRef.current);
            executionIntervalRef.current = null;
          }
          setupEventListeners(eventEmitter);
        }
      }, 50);

      // Timeout de segurança para parar de buscar após 5 segundos
      setTimeout(() => {
        if (executionIntervalRef.current) {
          clearInterval(executionIntervalRef.current);
          executionIntervalRef.current = null;
        }
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        if (!(window as any)[sessionId as string]) {
          console.error(
            "Timeout: EventEmitter não encontrado para sessionId:",
            sessionId
          );
          setIsExecuting(false);
          showMessage(
            "Erro: não foi possível conectar ao código TOYA",
            "error"
          );
        }
      }, 5000);
    } catch (error) {
      console.error("Erro ao executar script TOYA:", error);
      showMessage("Erro ao executar código", "error");
      setIsExecuting(false);
    }
  }, [generatedCode, sessionId, cleanupExecution, setupEventListeners]);

  // Cleanup ao desmontar componente
  useEffect(() => {
    return () => {
      cleanupExecution();
    };
  }, [cleanupExecution]);

  /**
   * Limpar código gerado
   */
  const handleClearGeneratedCode = () => {
    setGeneratedCode("");
    showMessage("Código gerado limpo", "info");
  };

  /**
   * Publica um evento para o código TOYA em execução
   */
  const publishEvent = (
    eventType: string,
    detail: Record<string, unknown> = {}
  ) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const eventEmitter = (window as any)[sessionId] as EventTarget | undefined;
    if (eventEmitter) {
      const event = new CustomEvent(eventType, { detail });
      eventEmitter.dispatchEvent(event);
      console.log(`[Frontend -> TOYA] ${eventType}:`, detail);

      // Adiciona ao log
      setExecutionLogs((prev) => [
        ...prev,
        {
          type: `📤 ${eventType}`,
          timestamp: Date.now(),
          detail,
        },
      ]);
    } else {
      showMessage("Nenhuma sessão TOYA ativa", "warning");
    }
  };

  /**
   * Handler para enviar evento customizado
   */
  const handleSendCustomEvent = (action: CustomEventAction) => {
    publishEvent(action.eventType, action.payload);
  };

  /**
   * Adiciona um novo evento customizado à lista
   * Pode ser chamado externamente para adicionar eventos dinamicamente
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const addCustomEventAction = (action: CustomEventAction) => {
    setCustomEventActions((prev) => [...prev, action]);
  };

  /**
   * Remove um evento customizado da lista
   * Pode ser chamado externamente para remover eventos dinamicamente
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const removeCustomEventAction = (actionId: string) => {
    setCustomEventActions((prev) => prev.filter((a) => a.id !== actionId));
  };

  /**
   * Limpa o console de saída
   */
  const handleClearConsole = () => {
    setOutputMessages([]);
  };

  /**
   * Limpa o log de eventos
   */
  const handleClearEventLogs = () => {
    setExecutionLogs([]);
  };

  /**
   * Limpar editor
   */
  const handleClearEditor = () => {
    setToyaCode("");
    setCompileResult(null);
    showMessage("Editor limpo", "info");
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        backgroundColor: "#FAFAFA",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Header */}
      <Box
        sx={{
          px: 4,
          py: 2,
          backgroundColor: "#1A535C",
          color: "#FFF",
          display: "flex",
          alignItems: "center",
          gap: 2,
          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.15)",
        }}
      >
        <IconButton
          onClick={() => navigate(-1)}
          sx={{
            color: "#FFF",
            "&:hover": { backgroundColor: "rgba(255, 255, 255, 0.1)" },
          }}
        >
          <ArrowBackIcon />
        </IconButton>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <TerminalIcon sx={{ fontSize: 28 }} />
          <Typography
            variant="h5"
            sx={{
              fontFamily: "Montserrat, sans-serif",
              fontWeight: 700,
            }}
          >
            TOYA IDE
          </Typography>
        </Box>

        <Box sx={{ flex: 1 }} />

        {/* Tabs no header */}
        <Tabs
          value={activeTab}
          onChange={(_, newValue) => setActiveTab(newValue)}
          sx={{
            "& .MuiTab-root": {
              color: "rgba(255, 255, 255, 0.7)",
              fontFamily: "Roboto, sans-serif",
              fontWeight: 500,
              textTransform: "none",
              fontSize: "14px",
              minHeight: "48px",
              "&.Mui-selected": {
                color: "#FFF",
              },
            },
            "& .MuiTabs-indicator": {
              backgroundColor: "#4ECDC4",
              height: 3,
            },
          }}
        >
          <Tab
            value="editor"
            icon={<CodeIcon sx={{ fontSize: 20 }} />}
            iconPosition="start"
            label="Editor"
          />
          <Tab
            value="execution"
            icon={<PlayArrowIcon sx={{ fontSize: 20 }} />}
            iconPosition="start"
            label="Execução"
            disabled={!generatedCode}
          />
        </Tabs>
      </Box>

      {/* Conteúdo Principal */}
      <Box sx={{ flex: 1, display: "flex", overflow: "hidden" }}>
        {activeTab === "editor" ? (
          /* ===== ABA EDITOR ===== */
          <Box
            className="editor-container"
            sx={{
              flex: 1,
              display: "flex",
              position: "relative",
            }}
          >
            {/* Painel do Editor */}
            <Box
              sx={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                borderRight: isResultPanelVisible
                  ? "none"
                  : "1px solid #E8E8E8",
                minWidth: 0,
              }}
            >
              {/* Toolbar do Editor */}
              <Box
                sx={{
                  px: 3,
                  py: 1.5,
                  backgroundColor: "#F5F5F5",
                  borderBottom: "1px solid #E8E8E8",
                  display: "flex",
                  alignItems: "center",
                  gap: 2,
                }}
              >
                <Typography
                  sx={{
                    fontFamily: "Roboto, sans-serif",
                    fontSize: "13px",
                    fontWeight: 600,
                    color: "#666",
                  }}
                >
                  codigo.to
                </Typography>

                <Box sx={{ flex: 1 }} />

                <Tooltip title="Limpar editor">
                  <IconButton
                    size="small"
                    onClick={handleClearEditor}
                    sx={{ color: "#666" }}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Tooltip>

                <Button
                  variant="outlined"
                  size="small"
                  startIcon={
                    isCompiling ? <CircularProgress size={16} /> : <BuildIcon />
                  }
                  onClick={handleCompile}
                  disabled={isCompiling || !toyaCode.trim()}
                  sx={{
                    borderColor: "#4ECDC4",
                    color: "#4ECDC4",
                    fontFamily: "Roboto, sans-serif",
                    fontSize: "13px",
                    fontWeight: 500,
                    textTransform: "none",
                    "&:hover": {
                      borderColor: "#45B8B0",
                      backgroundColor: "rgba(78, 205, 196, 0.08)",
                    },
                    "&:disabled": {
                      borderColor: "#CCC",
                      color: "#999",
                    },
                  }}
                >
                  {isCompiling ? "Compilando..." : "Compilar"}
                </Button>

                <Button
                  variant="contained"
                  size="small"
                  startIcon={
                    isGenerating ? (
                      <CircularProgress size={16} color="inherit" />
                    ) : (
                      <PlayArrowIcon />
                    )
                  }
                  onClick={handleGenerateAndRun}
                  disabled={isGenerating || !toyaCode.trim()}
                  sx={{
                    backgroundColor: "#1A535C",
                    color: "#FFF",
                    fontFamily: "Roboto, sans-serif",
                    fontSize: "13px",
                    fontWeight: 500,
                    textTransform: "none",
                    "&:hover": {
                      backgroundColor: "#215761",
                    },
                    "&:disabled": {
                      backgroundColor: "#CCC",
                      color: "#999",
                    },
                  }}
                >
                  {isGenerating ? "Gerando..." : "Rodar"}
                </Button>
              </Box>

              {/* Editor de Código com números de linha integrados */}
              <Box
                sx={{
                  flex: 1,
                  display: "flex",
                  backgroundColor: "#1E1E1E",
                  overflow: "hidden",
                }}
              >
                {/* Números de linha */}
                <Box
                  ref={lineNumbersRef}
                  sx={{
                    minWidth: "50px",
                    backgroundColor: "#252526",
                    borderRight: "1px solid #3C3C3C",
                    py: 2,
                    px: 1,
                    overflow: "hidden",
                    userSelect: "none",
                  }}
                >
                  {toyaCode.split("\n").map((_, index) => (
                    <Box
                      key={index}
                      sx={{
                        fontFamily: "'Fira Code', 'Consolas', monospace",
                        fontSize: "14px",
                        lineHeight: "22px",
                        color: "#858585",
                        textAlign: "right",
                        pr: 1,
                      }}
                    >
                      {index + 1}
                    </Box>
                  ))}
                </Box>

                {/* Textarea do código */}
                <Box sx={{ flex: 1, position: "relative" }}>
                  <textarea
                    value={toyaCode}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                      setToyaCode(e.target.value)
                    }
                    onScroll={(e: React.UIEvent<HTMLTextAreaElement>) => {
                      if (lineNumbersRef.current) {
                        lineNumbersRef.current.scrollTop =
                          e.currentTarget.scrollTop;
                      }
                    }}
                    placeholder="// Escreva seu código TOYA aqui..."
                    spellCheck={false}
                    style={{
                      width: "100%",
                      height: "100%",
                      backgroundColor: "transparent",
                      color: "#D4D4D4",
                      border: "none",
                      outline: "none",
                      resize: "none",
                      fontFamily: "'Fira Code', 'Consolas', monospace",
                      fontSize: "14px",
                      lineHeight: "22px",
                      padding: "16px",
                      boxSizing: "border-box",
                    }}
                  />
                </Box>
              </Box>
            </Box>

            {/* Botão para mostrar painel quando escondido */}
            {!isResultPanelVisible && (
              <Tooltip title="Mostrar painel de resultados (⌘B)">
                <IconButton
                  onClick={toggleResultPanel}
                  sx={{
                    position: "absolute",
                    right: 8,
                    top: "50%",
                    transform: "translateY(-50%)",
                    backgroundColor: "#F5F5F5",
                    border: "1px solid #E8E8E8",
                    borderRadius: "4px 0 0 4px",
                    "&:hover": { backgroundColor: "#E8E8E8" },
                  }}
                >
                  <ChevronRightIcon sx={{ transform: "rotate(180deg)" }} />
                </IconButton>
              </Tooltip>
            )}

            {/* Resize Handle */}
            {isResultPanelVisible && (
              <Box
                ref={resizeRef}
                onMouseDown={handleMouseDown}
                sx={{
                  width: "6px",
                  cursor: "col-resize",
                  backgroundColor: isResizing ? "#4ECDC4" : "transparent",
                  borderLeft: "1px solid #E8E8E8",
                  transition: "background-color 0.15s",
                  flexShrink: 0,
                  "&:hover": {
                    backgroundColor: "#4ECDC4",
                  },
                }}
              />
            )}

            {/* Painel de Resultados */}
            {isResultPanelVisible && (
              <Box
                sx={{
                  width: resultPanelWidth,
                  minWidth: minPanelWidth,
                  maxWidth: maxPanelWidth,
                  display: "flex",
                  flexDirection: "column",
                  backgroundColor: "#FFF",
                  overflow: "hidden",
                  transition: isResizing ? "none" : "width 0.2s ease",
                  flexShrink: 0,
                }}
              >
                {/* Header com Tabs */}
                <Box
                  sx={{
                    px: 2,
                    pt: 1,
                    backgroundColor: "#F5F5F5",
                    borderBottom: "1px solid #E8E8E8",
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                  }}
                >
                  <Tooltip title="Esconder painel (⌘B)">
                    <IconButton
                      size="small"
                      onClick={toggleResultPanel}
                      sx={{ color: "#666" }}
                    >
                      <VisibilityOffIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tabs
                    value={resultTab}
                    onChange={(_, newValue) => setResultTab(newValue)}
                    sx={{
                      minHeight: "36px",
                      flex: 1,
                      "& .MuiTab-root": {
                        minHeight: "36px",
                        py: 0.5,
                        px: 2,
                        fontFamily: "Roboto, sans-serif",
                        fontSize: "12px",
                        fontWeight: 500,
                        textTransform: "none",
                        color: "#666",
                        "&.Mui-selected": { color: "#1A535C" },
                      },
                      "& .MuiTabs-indicator": {
                        backgroundColor: "#1A535C",
                        height: 2,
                      },
                    }}
                  >
                    <Tab
                      value="tokens"
                      icon={<TokenIcon sx={{ fontSize: 16 }} />}
                      iconPosition="start"
                      label="Tokens"
                    />
                    <Tab
                      value="ast"
                      icon={<AccountTreeIcon sx={{ fontSize: 16 }} />}
                      iconPosition="start"
                      label="AST"
                    />
                    <Tab
                      value="symbols"
                      icon={<TableChartIcon sx={{ fontSize: 16 }} />}
                      iconPosition="start"
                      label="Símbolos"
                    />
                  </Tabs>
                </Box>

                {/* Conteúdo do Resultado */}
                <Box sx={{ flex: 1, overflow: "auto", p: 2 }}>
                  {!compileResult ? (
                    <Box
                      sx={{
                        height: "100%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#999",
                      }}
                    >
                      <Box sx={{ textAlign: "center" }}>
                        <BuildIcon
                          sx={{ fontSize: 48, color: "#DDD", mb: 2 }}
                        />
                        <Typography
                          sx={{
                            fontFamily: "Roboto, sans-serif",
                            fontSize: "14px",
                          }}
                        >
                          Clique em "Compilar" para verificar seu código
                        </Typography>
                      </Box>
                    </Box>
                  ) : compileResult.success ? (
                    <Box
                      sx={{ display: "flex", flexDirection: "column", gap: 2 }}
                    >
                      {/* Card de Sucesso */}
                      <Card
                        sx={{
                          backgroundColor: "#E8F5E9",
                          border: "1px solid #4CAF50",
                        }}
                      >
                        <CardContent
                          sx={{ py: 1.5, "&:last-child": { pb: 1.5 } }}
                        >
                          <Typography
                            sx={{
                              fontFamily: "Roboto, sans-serif",
                              fontSize: "13px",
                              fontWeight: 600,
                              color: "#2E7D32",
                            }}
                          >
                            ✅ Compilação bem-sucedida
                          </Typography>
                        </CardContent>
                      </Card>

                      {/* Aba Tokens */}
                      {resultTab === "tokens" &&
                        compileResult.tokens &&
                        compileResult.tokens.length > 0 && (
                          <TableContainer
                            component={Paper}
                            sx={{ maxHeight: "calc(100vh - 300px)" }}
                          >
                            <Table size="small" stickyHeader>
                              <TableHead>
                                <TableRow>
                                  <TableCell
                                    sx={{
                                      fontWeight: 600,
                                      backgroundColor: "#F5F5F5",
                                    }}
                                  >
                                    #
                                  </TableCell>
                                  <TableCell
                                    sx={{
                                      fontWeight: 600,
                                      backgroundColor: "#F5F5F5",
                                    }}
                                  >
                                    Tipo
                                  </TableCell>
                                  <TableCell
                                    sx={{
                                      fontWeight: 600,
                                      backgroundColor: "#F5F5F5",
                                    }}
                                  >
                                    Valor
                                  </TableCell>
                                  <TableCell
                                    sx={{
                                      fontWeight: 600,
                                      backgroundColor: "#F5F5F5",
                                    }}
                                  >
                                    Linha
                                  </TableCell>
                                </TableRow>
                              </TableHead>
                              <TableBody>
                                {compileResult.tokens.map(
                                  (token: Token, index: number) => (
                                    <TableRow key={index} hover>
                                      <TableCell
                                        sx={{
                                          fontFamily: "monospace",
                                          fontSize: "11px",
                                          color: "#999",
                                        }}
                                      >
                                        {index + 1}
                                      </TableCell>
                                      <TableCell
                                        sx={{
                                          fontFamily: "monospace",
                                          fontSize: "12px",
                                          color: "#1A535C",
                                          fontWeight: 600,
                                        }}
                                      >
                                        {token.tipo}
                                      </TableCell>
                                      <TableCell
                                        sx={{
                                          fontFamily: "monospace",
                                          fontSize: "12px",
                                          color: "#666",
                                        }}
                                      >
                                        {token.valor || "-"}
                                      </TableCell>
                                      <TableCell
                                        sx={{
                                          fontFamily: "monospace",
                                          fontSize: "11px",
                                          color: "#999",
                                        }}
                                      >
                                        {token.linha}
                                      </TableCell>
                                    </TableRow>
                                  )
                                )}
                              </TableBody>
                            </Table>
                          </TableContainer>
                        )}

                      {/* Aba AST */}
                      {resultTab === "ast" && compileResult.ast && (
                        <Box
                          sx={{
                            maxHeight: "calc(100vh - 300px)",
                            overflow: "auto",
                            backgroundColor: "#FAFAFA",
                            borderRadius: "8px",
                            border: "1px solid #E8E8E8",
                            p: 2,
                          }}
                        >
                          <Typography
                            sx={{
                              fontFamily: "Roboto, sans-serif",
                              fontSize: "12px",
                              fontWeight: 600,
                              color: "#666",
                              mb: 2,
                            }}
                          >
                            Árvore Sintática Abstrata
                          </Typography>
                          <ASTTreeNode node={compileResult.ast} />
                        </Box>
                      )}

                      {/* Aba Tabela de Símbolos */}
                      {resultTab === "symbols" && compileResult.symbolTable && (
                        <Box
                          sx={{
                            maxHeight: "calc(100vh - 300px)",
                            overflow: "auto",
                          }}
                        >
                          {Object.keys(compileResult.symbolTable).length > 0 ? (
                            <TableContainer component={Paper}>
                              <Table size="small" stickyHeader>
                                <TableHead>
                                  <TableRow>
                                    <TableCell
                                      sx={{
                                        fontWeight: 600,
                                        backgroundColor: "#F5F5F5",
                                      }}
                                    >
                                      Nome
                                    </TableCell>
                                    <TableCell
                                      sx={{
                                        fontWeight: 600,
                                        backgroundColor: "#F5F5F5",
                                      }}
                                    >
                                      Tipo
                                    </TableCell>
                                    <TableCell
                                      sx={{
                                        fontWeight: 600,
                                        backgroundColor: "#F5F5F5",
                                      }}
                                    >
                                      Valor
                                    </TableCell>
                                    <TableCell
                                      sx={{
                                        fontWeight: 600,
                                        backgroundColor: "#F5F5F5",
                                      }}
                                    >
                                      Linha
                                    </TableCell>
                                  </TableRow>
                                </TableHead>
                                <TableBody>
                                  {Object.entries(
                                    compileResult.symbolTable
                                  ).map(
                                    ([name, entry]: [string, SymbolEntry]) => (
                                      <TableRow key={name} hover>
                                        <TableCell
                                          sx={{
                                            fontFamily: "monospace",
                                            fontSize: "12px",
                                            color: "#1A535C",
                                            fontWeight: 600,
                                          }}
                                        >
                                          {name}
                                        </TableCell>
                                        <TableCell
                                          sx={{
                                            fontFamily: "monospace",
                                            fontSize: "12px",
                                            color: "#666",
                                          }}
                                        >
                                          {entry.tipo || "-"}
                                        </TableCell>
                                        <TableCell
                                          sx={{
                                            fontFamily: "monospace",
                                            fontSize: "12px",
                                            color: "#666",
                                          }}
                                        >
                                          {entry.valor !== undefined
                                            ? String(entry.valor)
                                            : "-"}
                                        </TableCell>
                                        <TableCell
                                          sx={{
                                            fontFamily: "monospace",
                                            fontSize: "11px",
                                            color: "#999",
                                          }}
                                        >
                                          {entry.linha || "-"}
                                        </TableCell>
                                      </TableRow>
                                    )
                                  )}
                                </TableBody>
                              </Table>
                            </TableContainer>
                          ) : (
                            <Box
                              sx={{ textAlign: "center", py: 4, color: "#999" }}
                            >
                              <TableChartIcon
                                sx={{ fontSize: 48, color: "#DDD", mb: 2 }}
                              />
                              <Typography
                                sx={{
                                  fontFamily: "Roboto, sans-serif",
                                  fontSize: "13px",
                                }}
                              >
                                Nenhum símbolo encontrado
                              </Typography>
                            </Box>
                          )}
                        </Box>
                      )}
                    </Box>
                  ) : (
                    /* Erro */
                    <Card
                      sx={{
                        backgroundColor: "#FFEBEE",
                        border: "1px solid #EF5350",
                      }}
                    >
                      <CardContent>
                        <Typography
                          sx={{
                            fontFamily: "Roboto, sans-serif",
                            fontSize: "14px",
                            fontWeight: 600,
                            color: "#C62828",
                            mb: 1,
                          }}
                        >
                          ❌{" "}
                          {String(
                            compileResult.error?.error || "Erro na compilação"
                          )}
                        </Typography>
                        {compileResult.error?.full_message ? (
                          <Typography
                            component="pre"
                            sx={{
                              fontFamily: "monospace",
                              fontSize: "12px",
                              color: "#B71C1C",
                              whiteSpace: "pre-wrap",
                              wordBreak: "break-word",
                              m: 0,
                            }}
                          >
                            {String(compileResult.error.full_message)}
                          </Typography>
                        ) : (
                          <>
                            <Typography
                              sx={{
                                fontFamily: "Roboto, sans-serif",
                                fontSize: "13px",
                                color: "#B71C1C",
                              }}
                            >
                              {String(compileResult.error?.message || "")}
                            </Typography>
                            {compileResult.error?.linha && (
                              <Typography
                                sx={{
                                  fontFamily: "Roboto, sans-serif",
                                  fontSize: "12px",
                                  color: "#C62828",
                                  mt: 1,
                                }}
                              >
                                Linha: {String(compileResult.error.linha)}
                                {compileResult.error.coluna &&
                                  ` | Coluna: ${String(compileResult.error.coluna)}`}
                              </Typography>
                            )}
                          </>
                        )}
                      </CardContent>
                    </Card>
                  )}
                </Box>
              </Box>
            )}
          </Box>
        ) : (
          /* ===== ABA EXECUÇÃO ===== */
          <Box
            sx={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              p: 2,
              gap: 2,
              overflow: "hidden",
            }}
          >
            {/* ===== PAINEL SUPERIOR: Código Gerado + Controles ===== */}
            <Card
              sx={{
                display: "flex",
                flexDirection: "column",
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
                border: "1px solid #E8E8E8",
                borderRadius: "12px",
                overflow: "hidden",
                flexShrink: 0,
              }}
            >
              {/* Header com controles - SEMPRE VISÍVEL */}
              <Box
                sx={{
                  px: 2,
                  py: 1.5,
                  backgroundColor: "#F5F5F5",
                  borderBottom: isCodeExpanded ? "1px solid #E8E8E8" : "none",
                  display: "flex",
                  alignItems: "center",
                  gap: 2,
                }}
              >
                {/* Botão de expandir/recolher */}
                <Tooltip
                  title={isCodeExpanded ? "Recolher código" : "Expandir código"}
                >
                  <IconButton
                    onClick={() => setIsCodeExpanded(!isCodeExpanded)}
                    size="small"
                    sx={{
                      color: "#1A535C",
                      backgroundColor: "#E8E8E8",
                      "&:hover": { backgroundColor: "#D0D0D0" },
                    }}
                  >
                    {isCodeExpanded ? (
                      <ExpandLessIcon fontSize="small" />
                    ) : (
                      <ExpandMoreIcon fontSize="small" />
                    )}
                  </IconButton>
                </Tooltip>

                <CodeIcon sx={{ color: "#4ECDC4", fontSize: 22 }} />
                <Box sx={{ flex: 1 }}>
                  <Typography
                    sx={{
                      fontFamily: "Inter, sans-serif",
                      fontSize: "14px",
                      fontWeight: 600,
                      color: "#1A1A1A",
                    }}
                  >
                    Código JavaScript Gerado
                  </Typography>
                  <Typography
                    sx={{
                      fontFamily: "monospace",
                      fontSize: "11px",
                      color: sessionId ? "#4CAF50" : "#999",
                    }}
                  >
                    {sessionId
                      ? `Sessão: ${sessionId}`
                      : "Aguardando execução..."}
                  </Typography>
                </Box>

                <Tooltip title="Copiar código">
                  <IconButton
                    onClick={handleCopyCode}
                    size="small"
                    sx={{ color: "#1A535C" }}
                  >
                    <ContentCopyIcon fontSize="small" />
                  </IconButton>
                </Tooltip>

                <Tooltip title="Limpar código">
                  <IconButton
                    onClick={handleClearGeneratedCode}
                    size="small"
                    sx={{ color: "#666" }}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Tooltip>

                {/* Botões de controle de execução */}
                {!isExecuting ? (
                  <Button
                    variant="contained"
                    size="small"
                    startIcon={<PlayArrowIcon />}
                    disabled={!generatedCode}
                    onClick={handleExecuteCode}
                    sx={{
                      backgroundColor: "#4CAF50",
                      textTransform: "none",
                      fontFamily: "Inter, sans-serif",
                      fontWeight: 600,
                      "&:hover": { backgroundColor: "#43A047" },
                      "&:disabled": { backgroundColor: "#E0E0E0" },
                    }}
                  >
                    Executar
                  </Button>
                ) : (
                  <>
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<PauseIcon />}
                      // TODO: onClick={handlePauseExecution}
                      sx={{
                        borderColor: "#FFC107",
                        color: "#F57C00",
                        textTransform: "none",
                        fontFamily: "Inter, sans-serif",
                        "&:hover": {
                          borderColor: "#FFB300",
                          backgroundColor: "#FFF8E1",
                        },
                      }}
                    >
                      Pausar
                    </Button>
                    <Button
                      variant="contained"
                      size="small"
                      startIcon={<StopIcon />}
                      // TODO: onClick={handleStopExecution}
                      sx={{
                        backgroundColor: "#F44336",
                        textTransform: "none",
                        fontFamily: "Inter, sans-serif",
                        fontWeight: 600,
                        "&:hover": { backgroundColor: "#D32F2F" },
                      }}
                    >
                      Parar
                    </Button>
                  </>
                )}
              </Box>

              {/* Código Gerado - COLAPSÁVEL */}
              <Collapse in={isCodeExpanded} timeout="auto">
                <Box
                  sx={{
                    maxHeight: "500px",
                    overflow: "auto",
                    backgroundColor: "#1E1E1E",
                  }}
                >
                  <Typography
                    component="pre"
                    sx={{
                      fontFamily: "'Fira Code', 'Consolas', monospace",
                      fontSize: "11px",
                      lineHeight: 1.5,
                      color: "#D4D4D4",
                      m: 0,
                      p: 2,
                      whiteSpace: "pre-wrap",
                      wordBreak: "break-word",
                    }}
                  >
                    {generatedCode ||
                      "// Nenhum código gerado ainda\n// Clique em 'Rodar' na aba Editor para gerar o código JavaScript"}
                  </Typography>
                </Box>
              </Collapse>
            </Card>

            {/* ===== PAINEL INFERIOR: Monitoramento ===== */}
            <Box
              sx={{
                display: "flex",
                gap: 2,
                flex: 1,
                minHeight: 0,
                overflow: "hidden",
              }}
            >
              {/* ===== COLUNA ESQUERDA: Sensores + Enviar Eventos ===== */}
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 2,
                  flex: 1,
                  minHeight: 0,
                }}
              >
                {/* ===== MONITOR DE SENSORES ===== */}
                <Card
                  sx={{
                    flex: 1,
                    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
                    border: "1px solid #E8E8E8",
                    borderRadius: "12px",
                    overflow: "hidden",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <Box
                    sx={{
                      px: 2,
                      py: 1.5,
                      backgroundColor: "#F5F5F5",
                      borderBottom: "1px solid #E8E8E8",
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                    }}
                  >
                    <SensorsIcon sx={{ color: "#1A535C", fontSize: 20 }} />
                    <Typography
                      sx={{
                        fontFamily: "Inter, sans-serif",
                        fontSize: "14px",
                        fontWeight: 600,
                        color: "#1A535C",
                      }}
                    >
                      Monitor de Sensores
                    </Typography>
                  </Box>
                  <CardContent sx={{ flex: 1, overflow: "auto", p: 2 }}>
                    {Object.entries(sensorData).map(([finger, value]) => (
                      <Box key={finger} sx={{ mb: 2 }}>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            mb: 0.5,
                          }}
                        >
                          <Typography
                            sx={{
                              fontFamily: "Roboto, sans-serif",
                              fontSize: "12px",
                              fontWeight: 500,
                              color: "#666",
                              textTransform: "capitalize",
                            }}
                          >
                            {finger}
                          </Typography>
                          <Typography
                            sx={{
                              fontFamily: "monospace",
                              fontSize: "12px",
                              fontWeight: 600,
                              color: "#1A535C",
                            }}
                          >
                            {value}
                          </Typography>
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={Math.min((value / 255) * 100, 100)}
                          sx={{
                            height: 8,
                            borderRadius: 4,
                            backgroundColor: "#E8E8E8",
                            "& .MuiLinearProgress-bar": {
                              borderRadius: 4,
                              backgroundColor:
                                value < 80
                                  ? "#4CAF50"
                                  : value < 160
                                    ? "#FFC107"
                                    : "#F44336",
                            },
                          }}
                        />
                      </Box>
                    ))}
                    {!isExecuting && (
                      <Box sx={{ textAlign: "center", py: 2, color: "#999" }}>
                        <Typography sx={{ fontSize: "12px" }}>
                          Aguardando conexão com a luva...
                        </Typography>
                      </Box>
                    )}
                  </CardContent>
                </Card>

                {/* ===== ENVIAR EVENTOS ===== */}
                <Card
                  sx={{
                    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
                    border: "1px solid #E8E8E8",
                    borderRadius: "12px",
                    overflow: "hidden",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <Box
                    sx={{
                      px: 2,
                      py: 1.5,
                      backgroundColor: "#F5F5F5",
                      borderBottom: "1px solid #E8E8E8",
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                    }}
                  >
                    <SendIcon sx={{ color: "#1A535C", fontSize: 20 }} />
                    <Typography
                      sx={{
                        fontFamily: "Inter, sans-serif",
                        fontSize: "14px",
                        fontWeight: 600,
                        color: "#1A535C",
                      }}
                    >
                      Enviar Eventos
                    </Typography>
                  </Box>
                  <CardContent sx={{ p: 1.5 }}>
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                      {customEventActions.map((action) => (
                        <Tooltip
                          key={action.id}
                          title={`${action.eventType}: ${JSON.stringify(action.payload)}`}
                        >
                          <Button
                            variant="contained"
                            size="small"
                            onClick={() => handleSendCustomEvent(action)}
                            disabled={!isExecuting}
                            startIcon={
                              action.icon === "play" ? (
                                <PlayArrowIcon fontSize="small" />
                              ) : action.icon === "pause" ? (
                                <PauseIcon fontSize="small" />
                              ) : action.icon === "stop" ? (
                                <StopIcon fontSize="small" />
                              ) : action.icon === "fitness" ? (
                                <FitnessCenterIcon fontSize="small" />
                              ) : (
                                <SendIcon fontSize="small" />
                              )
                            }
                            sx={{
                              backgroundColor: action.color || "#1A535C",
                              textTransform: "none",
                              fontFamily: "Inter, sans-serif",
                              fontSize: "11px",
                              fontWeight: 500,
                              px: 1.5,
                              py: 0.5,
                              "&:hover": {
                                backgroundColor: action.color
                                  ? `${action.color}DD`
                                  : "#215761",
                              },
                              "&:disabled": {
                                backgroundColor: "#E0E0E0",
                                color: "#999",
                              },
                            }}
                          >
                            {action.label}
                          </Button>
                        </Tooltip>
                      ))}
                    </Box>
                    {!isExecuting && (
                      <Typography
                        sx={{
                          fontSize: "11px",
                          color: "#999",
                          textAlign: "center",
                          mt: 1,
                        }}
                      >
                        Execute o código para habilitar os botões
                      </Typography>
                    )}
                  </CardContent>
                </Card>
              </Box>

              {/* ===== PROGRESSO DO EXERCÍCIO ===== */}
              <Card
                sx={{
                  flex: 1,
                  boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
                  border: "1px solid #E8E8E8",
                  borderRadius: "12px",
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <Box
                  sx={{
                    px: 2,
                    py: 1.5,
                    backgroundColor: "#F5F5F5",
                    borderBottom: "1px solid #E8E8E8",
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                  }}
                >
                  <FitnessCenterIcon sx={{ color: "#1A535C", fontSize: 20 }} />
                  <Typography
                    sx={{
                      fontFamily: "Inter, sans-serif",
                      fontSize: "14px",
                      fontWeight: 600,
                      color: "#1A535C",
                    }}
                  >
                    Progresso do Exercício
                  </Typography>
                </Box>
                <CardContent sx={{ flex: 1, overflow: "auto", p: 2 }}>
                  {exerciseProgress && exerciseProgress.active ? (
                    <>
                      <Typography
                        sx={{
                          fontFamily: "Inter, sans-serif",
                          fontSize: "16px",
                          fontWeight: 600,
                          color: "#1A1A1A",
                          mb: 2,
                        }}
                      >
                        {exerciseProgress.name}
                      </Typography>

                      {/* Barra de Repetições */}
                      <Box sx={{ mb: 2 }}>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            mb: 0.5,
                          }}
                        >
                          <Typography sx={{ fontSize: "12px", color: "#666" }}>
                            Repetição
                          </Typography>
                          <Typography
                            sx={{
                              fontSize: "12px",
                              fontWeight: 600,
                              color: "#1A535C",
                            }}
                          >
                            {exerciseProgress.currentRep}/
                            {exerciseProgress.totalReps}
                          </Typography>
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={
                            (exerciseProgress.currentRep /
                              exerciseProgress.totalReps) *
                            100
                          }
                          sx={{
                            height: 12,
                            borderRadius: 6,
                            backgroundColor: "#E8E8E8",
                            "& .MuiLinearProgress-bar": {
                              borderRadius: 6,
                              backgroundColor: "#4ECDC4",
                            },
                          }}
                        />
                      </Box>

                      {/* Métricas */}
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          p: 1.5,
                          backgroundColor: "#FAFAFA",
                          borderRadius: "8px",
                        }}
                      >
                        <Box>
                          <Typography sx={{ fontSize: "11px", color: "#999" }}>
                            Força Média
                          </Typography>
                          <Typography
                            sx={{
                              fontSize: "18px",
                              fontWeight: 600,
                              fontFamily: "monospace",
                              color: "#1A535C",
                            }}
                          >
                            {exerciseProgress.averageForce}
                          </Typography>
                        </Box>
                        <Box
                          sx={{
                            px: 2,
                            py: 0.5,
                            borderRadius: "12px",
                            backgroundColor:
                              exerciseProgress.status === "SUCESSO"
                                ? "#E8F5E9"
                                : "#FFF3E0",
                          }}
                        >
                          <Typography
                            sx={{
                              fontSize: "12px",
                              fontWeight: 600,
                              color:
                                exerciseProgress.status === "SUCESSO"
                                  ? "#4CAF50"
                                  : "#FF9800",
                            }}
                          >
                            {exerciseProgress.status || "—"}
                          </Typography>
                        </Box>
                      </Box>
                    </>
                  ) : (
                    <Box
                      sx={{
                        textAlign: "center",
                        py: 4,
                        color: "#999",
                      }}
                    >
                      <FitnessCenterIcon
                        sx={{ fontSize: 40, mb: 1, opacity: 0.3 }}
                      />
                      <Typography sx={{ fontSize: "13px" }}>
                        Nenhum exercício em execução
                      </Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>

              {/* ===== LOG DE EVENTOS ===== */}
              <Card
                sx={{
                  flex: 1,
                  boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
                  border: "1px solid #E8E8E8",
                  borderRadius: "12px",
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <Box
                  sx={{
                    px: 2,
                    py: 1.5,
                    backgroundColor: "#F5F5F5",
                    borderBottom: "1px solid #E8E8E8",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <ListAltIcon sx={{ color: "#1A535C", fontSize: 20 }} />
                    <Typography
                      sx={{
                        fontFamily: "Inter, sans-serif",
                        fontSize: "14px",
                        fontWeight: 600,
                        color: "#1A535C",
                      }}
                    >
                      Log de Eventos
                    </Typography>
                  </Box>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Typography
                      sx={{
                        fontFamily: "monospace",
                        fontSize: "11px",
                        color: "#999",
                        backgroundColor: "#E8E8E8",
                        px: 1,
                        py: 0.25,
                        borderRadius: "4px",
                      }}
                    >
                      {executionLogs.length} eventos
                    </Typography>
                    <Tooltip title="Limpar log">
                      <IconButton
                        size="small"
                        onClick={handleClearEventLogs}
                        sx={{ color: "#666" }}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </Box>
                <Box
                  sx={{
                    flex: 1,
                    overflow: "auto",
                    p: 1,
                    backgroundColor: "#FAFAFA",
                  }}
                >
                  {executionLogs.length === 0 ? (
                    <Box sx={{ textAlign: "center", py: 4, color: "#999" }}>
                      <TerminalIcon
                        sx={{ fontSize: 40, mb: 1, opacity: 0.3 }}
                      />
                      <Typography sx={{ fontSize: "13px" }}>
                        Aguardando eventos...
                      </Typography>
                    </Box>
                  ) : (
                    executionLogs.slice(-50).map((log, idx) => (
                      <Box
                        key={idx}
                        sx={{
                          px: 1.5,
                          py: 1,
                          borderRadius: "6px",
                          mb: 0.5,
                          backgroundColor: log.type.includes("error")
                            ? "#FFEBEE"
                            : log.type.includes("📤")
                              ? "#E3F2FD"
                              : log.type.includes("start")
                                ? "#E8F5E9"
                                : log.type.includes("end")
                                  ? "#FFF3E0"
                                  : "#FFF",
                          border: "1px solid",
                          borderColor: log.type.includes("error")
                            ? "#FFCDD2"
                            : log.type.includes("📤")
                              ? "#BBDEFB"
                              : log.type.includes("start")
                                ? "#C8E6C9"
                                : log.type.includes("end")
                                  ? "#FFE0B2"
                                  : "#E8E8E8",
                        }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            mb: 0.5,
                          }}
                        >
                          <Typography
                            sx={{
                              fontFamily: "monospace",
                              fontSize: "11px",
                              color: log.type.includes("📤")
                                ? "#1976D2"
                                : "#1A535C",
                              fontWeight: 600,
                            }}
                          >
                            {log.type}
                          </Typography>
                          <Typography
                            sx={{
                              fontFamily: "monospace",
                              fontSize: "10px",
                              color: "#999",
                            }}
                          >
                            {new Date(log.timestamp).toLocaleTimeString()}
                          </Typography>
                        </Box>
                        <Typography
                          sx={{
                            fontFamily: "monospace",
                            fontSize: "10px",
                            color: "#666",
                            wordBreak: "break-all",
                          }}
                        >
                          {JSON.stringify(log.detail).substring(0, 80)}
                          {JSON.stringify(log.detail).length > 80 && "..."}
                        </Typography>
                      </Box>
                    ))
                  )}
                </Box>
              </Card>
            </Box>

            {/* ===== CONSOLE DE OUTPUT ===== */}
            <Card
              sx={{
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
                border: "1px solid #E8E8E8",
                borderRadius: "12px",
                overflow: "hidden",
                flexShrink: 0,
              }}
            >
              <Box
                sx={{
                  px: 2,
                  py: 1,
                  backgroundColor: "#1E1E1E",
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                }}
              >
                <TerminalIcon sx={{ color: "#4ECDC4", fontSize: 18 }} />
                <Typography
                  sx={{
                    fontFamily: "Inter, sans-serif",
                    fontSize: "12px",
                    fontWeight: 600,
                    color: "#D4D4D4",
                  }}
                >
                  Console de Saída
                </Typography>
                <Box sx={{ flex: 1 }} />
                <Tooltip title="Limpar console">
                  <IconButton
                    size="small"
                    onClick={handleClearConsole}
                    sx={{ color: "#666", "&:hover": { color: "#999" } }}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Box>
              <Box
                sx={{
                  backgroundColor: "#1E1E1E",
                  p: 1.5,
                  overflow: "auto",
                  height: "80px",
                }}
              >
                {outputMessages.length === 0 ? (
                  <Typography
                    sx={{
                      fontFamily: "monospace",
                      fontSize: "12px",
                      color: "#666",
                    }}
                  >
                    {">"} Aguardando saída do programa...
                  </Typography>
                ) : (
                  outputMessages.map((msg, idx) => (
                    <Typography
                      key={idx}
                      sx={{
                        fontFamily: "monospace",
                        fontSize: "12px",
                        color: "#4EC9B0",
                        mb: 0.5,
                      }}
                    >
                      {">"} {msg}
                    </Typography>
                  ))
                )}
              </Box>
            </Card>
          </Box>
        )}
      </Box>

      {/* Snackbar de Feedback */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={4000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={() => setSnackbarOpen(false)}
          severity={snackbarSeverity}
          sx={{ width: "100%" }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
}
