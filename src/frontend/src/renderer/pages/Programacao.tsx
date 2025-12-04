import { useState, useEffect, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Slider from "@mui/material/Slider";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardHeader from "@mui/material/CardHeader";
import Chip from "@mui/material/Chip";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AddIcon from "@mui/icons-material/Add";
import SaveIcon from "@mui/icons-material/Save";
import DeleteIcon from "@mui/icons-material/Delete";
import PanToolIcon from "@mui/icons-material/PanTool";
import BuildIcon from "@mui/icons-material/Build";
import CodeIcon from "@mui/icons-material/Code";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import BugReportIcon from "@mui/icons-material/BugReport";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import CompareArrowsIcon from "@mui/icons-material/CompareArrows";
import Switch from "@mui/material/Switch";
import FormControlLabel from "@mui/material/FormControlLabel";
import Tree from "react-d3-tree";
import { API_CONFIG, API_ENDPOINTS } from "../config/api";
import { authService } from "../services/authService";
import { exercisesService } from "../services/exercisesService";
import { plansService } from "../services/plansService";
import { agentService } from "../services/agentService";
import { compilerService } from "../services/compilerService";

/**
 * DOCUMENTAÇÃO DOS PADRÕES DE PREENSÃO SHAP
 *
 * Padrões de movimento baseados no Southampton Hand Assessment Procedure (SHAP)
 * Cada padrão representa um tipo específico de movimento da mão usado em terapia ocupacional
 */
const graspPatterns = [
  {
    id: 1,
    name: "Pinça Polpa-Polpa",
    icon: "👌",
    description: "Polegar e indicador",
  },
  { id: 2, name: "Pinça Trípode", icon: "🤏", description: "Três dedos" },
  { id: 3, name: "Preensão Palmar", icon: "✊", description: "Toda a mão" },
  {
    id: 4,
    name: "Preensão Lateral",
    icon: "👍",
    description: "Lateral do polegar",
  },
  { id: 5, name: "Gancho", icon: "🪝", description: "Dedos flexionados" },
  { id: 6, name: "Extensão", icon: "🖐️", description: "Abertura completa" },
];

/**
 * ESTRUTURA DE DADOS DO EXERCÍCIO
 *
 * @property id - Identificador único do exercício (timestamp)
 * @property pattern - Padrão de preensão selecionado (SHAP)
 * @property force - Força alvo em porcentagem (0-100%)
 * @property duration - Duração do exercício em segundos (5-60s)
 * @property repetitions - Número de repetições (1-20x)
 */
interface Exercise {
  id: number;
  pattern: (typeof graspPatterns)[0];
  force: number;
  duration: number;
  repetitions: number;
  weightKg: number;
  description: string;
}

/**
 * ESTRUTURA DE DADOS DO TOKEN
 *
 * @property tipo - Tipo do token (ex: INICIA_SESSAO, T_STRING_LITERAL, etc)
 * @property valor - Valor literal do token
 * @property linha - Número da linha onde o token foi encontrado
 */
interface Token {
  tipo: string;
  valor: string;
  linha: number;
}

/**
 * ESTRUTURA DE DADOS DO NÓ DA AST
 *
 * Representa um nó da Árvore Sintática Abstrata
 */
interface ASTNode {
  tipo: string;
  op: string;
  valor?: string;
  linha?: number;
  filhos?: Record<string, ASTNode | null>;
}

/**
 * ESTRUTURA DE DADOS DO ITEM DO PLANO
 *
 * Representa um item de exercício no plano de terapia
 */
interface PlanItem {
  order: number;
  exerciseDefId: string;
  targetForcePercent: number;
  durationSec: number;
  weightKg: number;
  description: string;
  repetitions: number;
  notes: string;
}

/**
 * ESTRUTURA DO NÓ PARA REACT-D3-TREE
 */
interface TreeNode {
  name: string;
  attributes?: Record<string, string>;
  children?: TreeNode[];
}

/**
 * FUNÇÃO: Converter AST para formato de árvore do react-d3-tree
 */
const convertASTToTreeNode = (node: ASTNode | null): TreeNode | null => {
  if (!node) return null;

  const attributes: Record<string, string> = {
    tipo: node.tipo,
    op: node.op,
  };

  if (node.valor !== undefined) {
    attributes.valor = node.valor;
  }
  if (node.linha !== undefined) {
    attributes.linha = String(node.linha);
  }

  const children: TreeNode[] = [];

  if (node.filhos) {
    Object.entries(node.filhos).forEach(([key, childNode]) => {
      if (childNode) {
        const convertedChild = convertASTToTreeNode(childNode);
        if (convertedChild) {
          // Adicionar o nome da propriedade ao nó filho
          convertedChild.name = `${key}: ${convertedChild.name}`;
          children.push(convertedChild);
        }
      }
    });
  }

  return {
    name: node.op || node.tipo,
    attributes,
    children: children.length > 0 ? children : undefined,
  };
};

/**
 * COMPONENTE: Programação de Exercícios
 *
 * Permite ao terapeuta criar uma sequência personalizada de exercícios de reabilitação
 * para pacientes com necessidades de terapia da mão.
 *
 * FUNCIONALIDADES:
 * - Seleção de padrões de preensão SHAP
 * - Configuração de parâmetros (força, duração, repetições)
 * - Criação de sequências de exercícios
 * - Validação de entrada com feedback claro
 * - Navegação acessível por teclado
 *
 * ACESSIBILIDADE:
 * - ARIA labels em todos os elementos interativos
 * - Navegação completa por teclado
 * - Feedback visual e textual para ações
 * - Contraste adequado (WCAG 2.1)
 */
export default function ExerciseProgramming() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [selectedPattern, setSelectedPattern] = useState<
    (typeof graspPatterns)[0] | null
  >(null);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [force, setForce] = useState(50);
  const [duration, setDuration] = useState("10");
  const [repetitions, setRepetitions] = useState("3");
  const [weightKg, setWeightKg] = useState("0");
  const [description, setDescription] = useState("");
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState<
    "success" | "error" | "warning"
  >("success");
  const [customCode, setCustomCode] = useState("");
  const [compileResult, setCompileResult] = useState<string | null>(null);
  const [compileError, setCompileError] = useState<Record<
    string,
    unknown
  > | null>(null);
  const [isCompiling, setIsCompiling] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isFixing, setIsFixing] = useState(false);
  const [mode, setMode] = useState<"blocks" | "code">("blocks");
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingPlan, setIsLoadingPlan] = useState(false);
  const [isDebugMode, setIsDebugMode] = useState(false);
  const [tokens, setTokens] = useState<Token[]>([]);
  const [ast, setAst] = useState<ASTNode | null>(null);
  const [fixedCodeExplanation, setFixedCodeExplanation] = useState<string | null>(null);
  const [originalCode, setOriginalCode] = useState<string | null>(null);
  const [proposedFixedCode, setProposedFixedCode] = useState<string | null>(null);
  const [generatedJSCode, setGeneratedJSCode] = useState<string | null>(null);
  const [isGeneratingJS, setIsGeneratingJS] = useState(false);

  /**
   * HOOK: Converter AST para formato de árvore
   */
  const treeData = useMemo(() => {
    if (!ast) return null;
    return convertASTToTreeNode(ast);
  }, [ast]);

  /**
   * HOOK: Carregar Plano Existente
   *
   * Ao abrir a página, verifica se o paciente já tem um plano ativo.
   * Se tiver, carrega os exercícios do plano e popula a interface.
   */
  useEffect(() => {
    const loadExistingPlan = async () => {
      if (!id) return;

      setIsLoadingPlan(true);
      try {
        // Buscar plano ativo do paciente
        const plansData = await plansService.listPlans(1, 10, id, true);

        if (plansData.items.length > 0 && plansData.items[0].items) {
          const plan = plansData.items[0];

          // Converter PlanItems para formato de exercícios da página
          const loadedExercises = plan.items.map((item, index) => {
            // Encontrar o padrão SHAP correspondente
            const pattern =
              graspPatterns.find((p) => p.name === item.exerciseDef?.name) ||
              graspPatterns[0]; // Fallback para o primeiro padrão

            return {
              id: Date.now() + index, // ID temporário para a interface
              pattern: pattern,
              force: item.targetForcePct,
              duration: item.durationSec,
              repetitions: item.repetitions,
              weightKg: 0, // Valor padrão ao carregar
              description: item.exerciseDef?.name || pattern.description,
            };
          });

          setExercises(loadedExercises);

          setSnackbarMessage(
            `Plano "${plan.title}" carregado com ${loadedExercises.length} exercício(s)`
          );
          setSnackbarSeverity("success");
          setSnackbarOpen(true);
        }
      } catch (error) {
        console.error("Erro ao carregar plano:", error);
        // Não exibir erro se o plano não existir (é normal para novos pacientes)
      } finally {
        setIsLoadingPlan(false);
      }
    };

    loadExistingPlan();
  }, [id]);

  /**
   * FUNÇÃO: Adicionar Exercício à Sequência
   *
   * Valida os parâmetros do exercício e adiciona à lista de exercícios programados.
   *
   * VALIDAÇÕES:
   * - Padrão de preensão deve estar selecionado
   * - Duração: 5-60 segundos
   * - Repetições: 1-20 vezes
   *
   * FEEDBACK:
   * - Mensagem de sucesso ao adicionar
   * - Mensagem de erro para valores inválidos
   * - Mensagem de aviso se nenhum padrão selecionado
   */
  const addExercise = () => {
    if (!selectedPattern) {
      setSnackbarMessage("Por favor, selecione um padrão de preensão");
      setSnackbarSeverity("warning");
      setSnackbarOpen(true);
      return;
    }

    const durationNum = parseInt(duration);
    const repetitionsNum = parseInt(repetitions);
    const weightKgNum = parseInt(weightKg);

    if (isNaN(durationNum) || durationNum < 5 || durationNum > 60) {
      setSnackbarMessage("Duração deve estar entre 5 e 60 segundos");
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
      return;
    }

    if (isNaN(repetitionsNum) || repetitionsNum < 1 || repetitionsNum > 20) {
      setSnackbarMessage("Repetições devem estar entre 1 e 20");
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
      return;
    }

    if (isNaN(weightKgNum) || weightKgNum < 0) {
      setSnackbarMessage("Peso deve ser maior ou igual a 0");
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
      return;
    }

    if (!description.trim()) {
      setSnackbarMessage("Por favor, preencha a descrição do exercício");
      setSnackbarSeverity("warning");
      setSnackbarOpen(true);
      return;
    }

    const newExercise: Exercise = {
      id: Date.now(),
      pattern: selectedPattern,
      force,
      duration: durationNum,
      repetitions: repetitionsNum,
      weightKg: weightKgNum,
      description: description.trim(),
    };

    setExercises([...exercises, newExercise]);
    setSelectedPattern(null);
    setDescription("");
    setSnackbarMessage("Exercício adicionado com sucesso!");
    setSnackbarSeverity("success");
    setSnackbarOpen(true);
  };

  /**
   * FUNÇÃO: Remover Exercício da Sequência
   *
   * Remove um exercício específico da lista de exercícios programados.
   *
   * @param id - Identificador único do exercício a ser removido
   *
   * FEEDBACK:
   * - Mensagem de confirmação ao remover
   */
  const removeExercise = (id: number) => {
    setExercises(exercises.filter((ex) => ex.id !== id));
    setSnackbarMessage("Exercício removido");
    setSnackbarSeverity("success");
    setSnackbarOpen(true);
  };

  /**
   * FUNÇÃO: Salvar Programa de Exercícios
   *
   * Valida e salva a sequência completa de exercícios via API como um TherapyPlan,
   * depois redireciona para a página de detalhes do paciente.
   *
   * FLUXO:
   * 1. Verifica se paciente já tem plano ativo
   * 2. Cria novo plano ou usa existente
   * 3. Para cada exercício:
   *    - Busca exercício na biblioteca (ExerciseDef)
   *    - Se não existir, cria novo
   *    - Adiciona ao plano como TherapyPlanItem
   *
   * VALIDAÇÕES:
   * - Deve haver pelo menos um exercício na sequência
   * - Paciente deve ter ID válido
   *
   * FEEDBACK:
   * - Mensagem de sucesso ao salvar
   * - Mensagem de aviso se sequência vazia
   * - Mensagem de erro se falhar na API
   * - Redirecionamento após 1,5s
   */
  const saveProgram = async () => {
    if (exercises.length === 0) {
      setSnackbarMessage("Adicione pelo menos um exercício antes de salvar");
      setSnackbarSeverity("warning");
      setSnackbarOpen(true);
      return;
    }

    if (!id) {
      setSnackbarMessage("ID do paciente não encontrado");
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
      return;
    }

    setIsSaving(true);

    try {
      // 1. Verificar se já existe plano ativo para o paciente
      const existingPlans = await plansService.listPlans(1, 10, id, true);

      let planId: string;
      let orderOffset = 0;

      if (existingPlans.items.length > 0) {
        // Já existe plano ativo
        planId = existingPlans.items[0].id;
        orderOffset = existingPlans.items[0].items?.length || 0;

        // Perguntar se deseja adicionar ao plano existente ou criar novo
        const confirmUpdate = window.confirm("Este paciente já possui um plano ativo. Deseja substituí-lo por um novo plano?");

        if (confirmUpdate) {
          // Criar novo plano (backend desativa o anterior automaticamente)
          planId = await createNewPlanWithExercises(id, exercises);

          setSnackbarMessage(
            "Novo plano criado e anterior desativado com sucesso!"
          );
          setSnackbarSeverity("success");
          setSnackbarOpen(true);
          setTimeout(() => navigate(`/pacientes/${id}`), 1500);
          return;
        } else {
          return;
        }
      } else {
        // Não existe plano ativo - criar novo
        planId = await createNewPlanWithExercises(id, exercises);

        setSnackbarMessage("Plano de reabilitação criado com sucesso!");
        setSnackbarSeverity("success");
        setSnackbarOpen(true);
        setTimeout(() => navigate(`/pacientes/${id}`), 1500);
        return;
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Erro ao salvar plano";
      setSnackbarMessage(errorMessage);
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
    } finally {
      setIsSaving(false);
    }
  };

  /**
   * Função auxiliar para criar novo plano com exercícios
   */
  const createNewPlanWithExercises = async (
    patientId: string,
    exercises: Exercise[]
  ): Promise<string> => {
    // Preparar items do plano
    const items: PlanItem[] = [];

    for (let i = 0; i < exercises.length; i++) {
      const exercise = exercises[i];

      // Buscar ou criar exercício na biblioteca
      const exerciseList = await exercisesService.listExercises({
        search: exercise.pattern.name,
        active: "true",
      });

      let exerciseDefId: string;

      if (exerciseList.items.length > 0) {
        exerciseDefId = exerciseList.items[0].id;
      } else {
        const newExercise = await exercisesService.createExercise({
          name: exercise.pattern.name,
          grip: exercise.pattern.name,
          description: exercise.pattern.description,
          defaultForcePct: exercise.force,
          defaultDurationSec: exercise.duration,
          defaultRepetitions: exercise.repetitions,
          isActive: true,
        });
        exerciseDefId = newExercise.id;
      }

      items.push({
        order: i + 1,
        exerciseDefId: exerciseDefId,
        targetForcePercent: exercise.force,
        durationSec: exercise.duration,
        weightKg: exercise.weightKg,
        description: exercise.description,
        repetitions: exercise.repetitions,
        notes: `${exercise.pattern.name} - ${exercise.repetitions}x de ${exercise.duration}s @ ${exercise.force}%`,
      });
    }

    // Criar plano com items usando endpoint /plans/with-items
    const plan = await plansService.createPlanWithItems({
      patientId: patientId,
      title: "Plano de Reabilitação Manual",
      generatedJsCode: generatedJSCode || undefined,
      items: items,
    });

    return plan.id;
  };

  /**
   * FUNÇÃO: Fechar Snackbar de Feedback
   *
   * Fecha a mensagem de feedback exibida ao usuário.
   */
  const handleSnackbarClose = () => {
    setSnackbarOpen(false);
  };

  /**
   * FUNÇÃO: Gerar Código com IA
   *
   * Envia a descrição do exercício para o agente de IA gerar código na linguagem customizada.
   *
   * VALIDAÇÕES:
   * - Descrição não pode estar vazia
   *
   * RETORNO:
   * - Sucesso: código gerado é colocado no editor customCode
   * - Erro: exibe mensagem de erro
   *
   * FEEDBACK:
   * - Mensagem de sucesso ao gerar
   * - Mensagem de erro se falhar
   */
  const generateCodeWithAI = async () => {
    if (!customCode.trim()) {
      setSnackbarMessage(
        "Por favor, escreva a descrição do exercício antes de gerar"
      );
      setSnackbarSeverity("warning");
      setSnackbarOpen(true);
      return;
    }

    setIsGenerating(true);
    setCompileResult(null);
    setCompileError(null);

    try {
      const response = await agentService.generateCode({
        prompt: customCode,
        language: "TOYA",
        context: `Gere código na linguagem TOYA para exercícios de reabilitação manual.

A linguagem TOYA segue esta sintaxe obrigatória:

INICIA_SESSAO "Nome da Sessão" {
    // comandos aqui
} FINALIZA_SESSAO

Exemplo completo:
INICIA_SESSAO "Treino de Força" {
    numero forca = 70
    numero duracao = 15

    mostrar("Iniciando exercício")
    criar_exercicio("Preensão Palmar")
    configurar_forca_alvo(forca)
    configurar_exercicio_tempo(duracao)
    executar_exercicio()
    mostrar("Exercício concluído")
} FINALIZA_SESSAO

Tipos de dados: numero, texto, logico, dedo
Estruturas: se/senao, repita
Funções disponíveis: mostrar, esperar, criar_exercicio, configurar_forca_alvo, configurar_exercicio_tempo, executar_exercicio, ler_forca
Dedos: polegar, indicador, medio, anelar, minimo
Valores lógicos: verdadeiro, falso

IMPORTANTE: O código DEVE começar com INICIA_SESSAO e terminar com FINALIZA_SESSAO.`,
        temperature: 0.3,
      });

      // Atualizar o campo de código com o código gerado
      setCustomCode(response.code);
      setSnackbarMessage(
        "Código gerado com sucesso! Você pode editá-lo antes de criar exercício."
      );
      setSnackbarSeverity("success");
      setSnackbarOpen(true);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Erro ao gerar código com IA";
      setSnackbarMessage(errorMessage);
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
    } finally {
      setIsGenerating(false);
    }
  };

  /**
   * FUNÇÃO: Corrigir Código com IA
   *
   * Envia o código com erros para o agente de IA corrigir.
   *
   * VALIDAÇÕES:
   * - Código não pode estar vazio
   * - Deve haver erros de compilação
   *
   * RETORNO:
   * - Sucesso: código corrigido é colocado no editor customCode
   * - Erro: exibe mensagem de erro
   *
   * FEEDBACK:
   * - Mensagem de sucesso ao corrigir
   * - Mensagem de erro se falhar
   */
  const fixCodeWithAI = async () => {
    if (!customCode.trim()) {
      setSnackbarMessage("Por favor, escreva o código antes de corrigir");
      setSnackbarSeverity("warning");
      setSnackbarOpen(true);
      return;
    }

    if (!compileError) {
      setSnackbarMessage("Não há erros para corrigir");
      setSnackbarSeverity("warning");
      setSnackbarOpen(true);
      return;
    }

    setIsFixing(true);
    setFixedCodeExplanation(null);

    try {
      // Preparar lista de erros para enviar ao agente
      const errors = [];

      // Se o erro tiver a propriedade full_message, é um erro completo do compilador
      if (compileError.full_message) {
        errors.push({
          error: String(compileError.error || "Erro"),
          message: String(compileError.full_message),
          linha: compileError.linha ? Number(compileError.linha) : undefined,
          coluna: compileError.coluna ? Number(compileError.coluna) : undefined,
        });
      } else {
        // Erro individual
        errors.push({
          error: String(compileError.error || "Erro"),
          message: String(compileError.message || ""),
          linha: compileError.linha ? Number(compileError.linha) : undefined,
          coluna: compileError.coluna ? Number(compileError.coluna) : undefined,
        });
      }

      const response = await agentService.fixCode({
        code: customCode,
        errors: errors,
        context: "Código TOYA para exercícios de reabilitação manual",
        temperature: 0.2,
      });

      // Armazenar código original e proposta de correção para comparação
      setOriginalCode(customCode);
      setProposedFixedCode(response.fixedCode);
      setFixedCodeExplanation(response.explanation);

      setSnackbarMessage(
        "Código corrigido! Revise as mudanças e aceite ou rejeite a correção."
      );
      setSnackbarSeverity("success");
      setSnackbarOpen(true);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Erro ao corrigir código com IA";
      setSnackbarMessage(errorMessage);
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
    } finally {
      setIsFixing(false);
    }
  };

  /**
   * FUNÇÃO: Aceitar Correção da IA
   *
   * Substitui o código atual pelo código corrigido proposto pela IA
   */
  const acceptFixedCode = () => {
    if (proposedFixedCode) {
      setCustomCode(proposedFixedCode);
      setCompileError(null);
      setOriginalCode(null);
      setProposedFixedCode(null);
      setSnackbarMessage("Correção aceita! Código atualizado.");
      setSnackbarSeverity("success");
      setSnackbarOpen(true);
    }
  };

  /**
   * FUNÇÃO: Rejeitar Correção da IA
   *
   * Descarta a proposta de correção e mantém o código original
   */
  const rejectFixedCode = () => {
    setOriginalCode(null);
    setProposedFixedCode(null);
    setFixedCodeExplanation(null);
    setSnackbarMessage("Correção rejeitada. Código mantido como estava.");
    setSnackbarSeverity("warning");
    setSnackbarOpen(true);
  };

  /**
   * FUNÇÃO: Compilar Código Customizado
   *
   * Envia o código escrito na linguagem customizada para o analisador léxico processar.
   *
   * VALIDAÇÕES:
   * - Código não pode estar vazio
   *
   * RETORNO:
   * - Sucesso: retorna texto com tokens identificados
   * - Erro: retorna objeto com detalhes do erro léxico (tipo, mensagem, linha, coluna, etc)
   *
   * FEEDBACK:
   * - Mensagem de sucesso ao analisar
   * - Mensagem de erro detalhada se falhar
   */
  const compileCode = async () => {
    if (!customCode.trim()) {
      setSnackbarMessage("Por favor, escreva o código antes de compilar");
      setSnackbarSeverity("warning");
      setSnackbarOpen(true);
      return;
    }

    setIsCompiling(true);
    setCompileResult(null);
    setCompileError(null);

    try {
      const token = authService.getAccessToken();
      if (!token) {
        throw new Error("Token de acesso não encontrado");
      }

      // Criar um arquivo .to com o código do usuário
      const blob = new Blob([customCode], { type: "text/plain" });
      const file = new File([blob], "codigo.to", { type: "text/plain" });

      // Criar FormData para enviar o arquivo
      const formData = new FormData();
      formData.append("file", file);

      // Enviar para o endpoint /compile da API do compilador
      const response = await fetch(
        `${API_CONFIG.COMPILER_URL}${API_ENDPOINTS.COMPILER.COMPILE}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      if (!response.ok) {
        if (response.status === 401) {
          await authService.refreshAccessToken();
          return compileCode();
        }

        // Tenta parsear o erro do backend
        try {
          const errorData = await response.json();
          setCompileError(errorData.detail || errorData);
          setSnackbarMessage("Erro na análise léxica. Verifique o código.");
          setSnackbarSeverity("error");
          setSnackbarOpen(true);
        } catch {
          throw new Error("Erro ao analisar código");
        }
        setIsCompiling(false);
        return;
      }

      // Processar resposta JSON com tokens e AST
      const result = await response.json();

      // Extrair tokens e AST da resposta
      if (result.lexical_analysis?.tokens) {
        setTokens(result.lexical_analysis.tokens);
      }

      if (result.syntactic_analysis?.ast) {
        setAst(result.syntactic_analysis.ast);
      }

      // Criar mensagem de sucesso
      const totalTokens = result.lexical_analysis?.total_tokens || 0;
      setCompileResult(
        `Código compilado com sucesso!\nTotal de tokens: ${totalTokens}`
      );
      setSnackbarMessage("Código compilado com sucesso!");
      setSnackbarSeverity("success");
      setSnackbarOpen(true);
    } catch (error) {
      setCompileError({
        error: "Erro de Conexão",
        message: (error as Error).message,
      });
      setSnackbarMessage("Erro ao analisar código. Tente novamente.");
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
    } finally {
      setIsCompiling(false);
    }
  };

  /**
   * FUNÇÃO: Executar Código Customizado
   *
   * Envia o código TOYA para o gerador de código JavaScript e executa o resultado.
   *
   * VALIDAÇÕES:
   * - Código não pode estar vazio
   *
   * FLUXO:
   * 1. Valida código
   * 2. Chama API /generate para gerar JavaScript
   * 3. Armazena JS gerado para execução no ToyaExecutor
   *
   * FEEDBACK:
   * - Mensagem de sucesso ao gerar
   * - Mensagem de erro se falhar
   */
  const executeCode = async () => {
    if (!customCode.trim()) {
      setSnackbarMessage("Por favor, escreva o código antes de executar");
      setSnackbarSeverity("warning");
      setSnackbarOpen(true);
      return;
    }

    setIsGeneratingJS(true);
    try {
      const jsCode = await compilerService.generateCode(customCode);
      setGeneratedJSCode(jsCode);
      setSnackbarMessage("Código gerado e pronto para executar!");
      setSnackbarSeverity("success");
      setSnackbarOpen(true);
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Erro ao gerar código JavaScript";
      setSnackbarMessage(errorMessage);
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
    } finally {
      setIsGeneratingJS(false);
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", backgroundColor: "#FAFAFA", pt: 2, pb: 4 }}>
      {/* ==================== SEÇÃO: CABEÇALHO ====================
          - Botão de voltar para navegação
          - Título e descrição da página
          - Botão principal de salvar programa
          ======================================================== */}
      <Box sx={{ px: 4, mb: 4 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
          <Button
            variant="text"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate(`/pacientes/${id}`)}
            sx={{
              color: "#1A535C",
              "&:hover": {
                backgroundColor: "rgba(26, 83, 92, 0.08)",
              },
            }}
          >
            Voltar
          </Button>
        </Box>

        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
          }}
        >
          <Box>
            <Typography
              variant="h4"
              sx={{
                fontFamily: "Montserrat, sans-serif",
                fontWeight: 700,
                color: "#1A1A1A",
                mb: 2,
              }}
            >
              Programação de Exercícios
            </Typography>

            {/* ==================== TOGGLE: MODO DE PROGRAMAÇÃO ====================
                Switch para alternar entre dois modos de programação:
                - BLOCOS: Interface visual com padrões de preensão
                - CÓDIGO: Editor de código customizado
                ================================================================== */}
            <ToggleButtonGroup
              value={mode}
              exclusive
              onChange={(_, newMode) => {
                if (newMode !== null) {
                  setMode(newMode);
                }
              }}
              aria-label="Modo de programação"
              sx={{ mb: 2 }}
            >
              <ToggleButton
                value="blocks"
                aria-label="Modo de blocos"
                sx={{
                  fontFamily: "Roboto, sans-serif",
                  fontSize: "14px",
                  fontWeight: 500,
                  textTransform: "none",
                  px: 3,
                  py: 1,
                  "&.Mui-selected": {
                    backgroundColor: "#1A535C",
                    color: "#FFF",
                    "&:hover": {
                      backgroundColor: "#215761",
                    },
                  },
                }}
              >
                <PanToolIcon sx={{ mr: 1, fontSize: "18px" }} />
                Blocos
              </ToggleButton>
              <ToggleButton
                value="code"
                aria-label="Modo de código"
                sx={{
                  fontFamily: "Roboto, sans-serif",
                  fontSize: "14px",
                  fontWeight: 500,
                  textTransform: "none",
                  px: 3,
                  py: 1,
                  "&.Mui-selected": {
                    backgroundColor: "#1A535C",
                    color: "#FFF",
                    "&:hover": {
                      backgroundColor: "#215761",
                    },
                  },
                }}
              >
                <CodeIcon sx={{ mr: 1, fontSize: "18px" }} />
                Código
              </ToggleButton>
            </ToggleButtonGroup>

            <Typography
              variant="body1"
              sx={{
                color: "#666",
                fontFamily: "Roboto, sans-serif",
              }}
            >
              {mode === "blocks"
                ? "Crie uma sequência personalizada de exercícios"
                : "Escreva exercícios para o agente processar"}
            </Typography>
          </Box>

          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            onClick={saveProgram}
            disabled={isSaving}
            sx={{
              backgroundColor: "#1A535C",
              color: "#FFF",
              fontFamily: "Roboto, sans-serif",
              fontWeight: 500,
              textTransform: "none",
              fontSize: "15px",
              padding: "10px 24px",
              borderRadius: "8px",
              boxShadow: "0 2px 4px rgba(26, 83, 92, 0.2)",
              "&:hover": {
                backgroundColor: "#215761",
                boxShadow: "0 4px 8px rgba(26, 83, 92, 0.3)",
              },
              "&:disabled": {
                backgroundColor: "#CCC",
                color: "#999",
              },
            }}
          >
            {isSaving ? "Salvando..." : "Salvar Programa"}
          </Button>
        </Box>
      </Box>

      {/* ==================== SEÇÃO: CONTEÚDO PRINCIPAL ====================
          Layout responsivo em duas colunas:
          - COLUNA ESQUERDA: Seleção de padrões e parâmetros
          - COLUNA DIREITA: Visualização da sequência de exercícios

          RESPONSIVIDADE:
          - Mobile (xs): 1 coluna vertical
          - Desktop (lg): 2 colunas lado a lado
          =================================================================== */}
      <Box
        sx={{
          px: 4,
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "1fr 1fr" },
          gap: 3,
          alignItems: "start",
        }}
      >
        {/* ==================== COLUNA ESQUERDA ====================
            Renderização condicional baseada no modo:
            - BLOCOS: Card 1 (Padrões) + Card 2 (Parâmetros)
            - CÓDIGO: Card de Editor de Código
            ======================================================== */}
        <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
          {mode === "blocks" ? (
            <>
              {/* ===== CARD: PADRÕES DE PREENSÃO SHAP =====
              - Grid 2x3 de padrões clicáveis
              - Navegação por teclado (Tab + Enter/Space)
              - Estado visual de seleção
              - ARIA labels para acessibilidade
              ========================================= */}
              <Card
                sx={{
                  boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
                  border: "1px solid #E8E8E8",
                  borderRadius: "12px",
                }}
              >
                <CardHeader
                  avatar={
                    <Box
                      sx={{
                        color: "#1A535C",
                        display: "flex",
                        alignItems: "center",
                        fontSize: "24px",
                      }}
                    >
                      ✋
                    </Box>
                  }
                  title={
                    <Typography
                      sx={{
                        fontFamily: "Inter, sans-serif",
                        fontSize: "18px",
                        fontWeight: 600,
                        color: "#1A1A1A",
                      }}
                    >
                      Padrões de Preensão SHAP
                    </Typography>
                  }
                  subheader={
                    <Typography
                      sx={{
                        color: "#666",
                        fontFamily: "Roboto, sans-serif",
                        fontSize: "14px",
                      }}
                    >
                      Selecione o padrão que deseja trabalhar
                    </Typography>
                  }
                />
                <CardContent>
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 2,
                    }}
                    role="group"
                    aria-label="Padrões de preensão disponíveis"
                  >
                    {graspPatterns.map((pattern) => (
                      <Box
                        key={pattern.id}
                        role="button"
                        tabIndex={0}
                        aria-pressed={selectedPattern?.id === pattern.id}
                        aria-label={`${pattern.name}: ${pattern.description}`}
                        onClick={() => setSelectedPattern(pattern)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setSelectedPattern(pattern);
                          }
                        }}
                        sx={{
                          p: 2.5,
                          border: "2px solid",
                          borderColor:
                            selectedPattern?.id === pattern.id
                              ? "#1A535C"
                              : "#E8E8E8",
                          backgroundColor:
                            selectedPattern?.id === pattern.id
                              ? "#E8F4F5"
                              : "#FFF",
                          borderRadius: "10px",
                          cursor: "pointer",
                          transition: "all 0.2s ease",
                          "&:hover": {
                            borderColor: "#1A535C",
                            transform: "translateY(-2px)",
                            boxShadow: "0 4px 12px rgba(26, 83, 92, 0.15)",
                          },
                          "&:focus": {
                            outline: "3px solid #4ECDC4",
                            outlineOffset: "2px",
                          },
                        }}
                      >
                        <Typography
                          sx={{ fontSize: "28px", mb: 1 }}
                          aria-hidden="true"
                        >
                          {pattern.icon}
                        </Typography>
                        <Typography
                          sx={{
                            fontFamily: "Inter, sans-serif",
                            fontSize: "13px",
                            fontWeight: 600,
                            color: "#1A1A1A",
                            mb: 0.5,
                          }}
                        >
                          {pattern.name}
                        </Typography>
                        <Typography
                          sx={{
                            fontFamily: "Roboto, sans-serif",
                            fontSize: "12px",
                            color: "#999",
                          }}
                        >
                          {pattern.description}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                </CardContent>
              </Card>

              {/* ===== CARD: PARÂMETROS DO EXERCÍCIO =====
              Configurações numéricas do exercício:
              1. FORÇA ALVO: Slider 0-100% (incremento de 5%)
              2. DURAÇÃO: Campo numérico 5-60 segundos
              3. REPETIÇÕES: Campo numérico 1-20 vezes
              4. BOTÃO ADICIONAR: Adiciona exercício à sequência com validação
              ============================================ */}
              <Card
                sx={{
                  boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
                  border: "1px solid #E8E8E8",
                  borderRadius: "12px",
                }}
              >
                <CardHeader
                  avatar={
                    <Box sx={{ color: "#4ECDC4", fontSize: "24px" }}>✊</Box>
                  }
                  title={
                    <Typography
                      sx={{
                        fontFamily: "Inter, sans-serif",
                        fontSize: "18px",
                        fontWeight: 600,
                        color: "#1A1A1A",
                      }}
                    >
                      Parâmetros do Exercício
                    </Typography>
                  }
                  subheader={
                    <Typography
                      sx={{
                        color: "#666",
                        fontFamily: "Roboto, sans-serif",
                        fontSize: "14px",
                      }}
                    >
                      Configure força, tempo e repetições
                    </Typography>
                  }
                />
                <CardContent
                  sx={{ display: "flex", flexDirection: "column", gap: 3 }}
                >
                  {/* Force Slider */}
                  <Box>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        mb: 2,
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
                        Força Alvo
                      </Typography>
                      <Chip
                        label={`${force}%`}
                        variant="outlined"
                        size="small"
                        sx={{
                          fontFamily: "Roboto, sans-serif",
                          fontWeight: 600,
                          color: "#1A535C",
                          borderColor: "#1A535C",
                        }}
                      />
                    </Box>
                    <Slider
                      value={force}
                      onChange={(_, value) => setForce(value as number)}
                      min={0}
                      max={100}
                      step={5}
                      valueLabelDisplay="off"
                      aria-label="Força alvo em porcentagem"
                      aria-valuetext={`${force} por cento`}
                      sx={{
                        color: "#1A535C",
                        "& .MuiSlider-thumb": {
                          width: 20,
                          height: 20,
                          backgroundColor: "#1A535C",
                          boxShadow: "0 2px 4px rgba(26, 83, 92, 0.3)",
                          "&:hover": {
                            boxShadow: "0 4px 8px rgba(26, 83, 92, 0.4)",
                          },
                        },
                        "& .MuiSlider-track": {
                          backgroundColor: "#1A535C",
                        },
                        "& .MuiSlider-rail": {
                          backgroundColor: "#E8E8E8",
                        },
                      }}
                    />
                  </Box>

                  {/* Duration and Repetitions */}
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 2,
                    }}
                  >
                    <TextField
                      label="Duração (segundos)"
                      type="number"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      slotProps={{
                        htmlInput: {
                          min: 5,
                          max: 60,
                          "aria-label":
                            "Duração do exercício em segundos, mínimo 5 e máximo 60",
                        },
                      }}
                      variant="outlined"
                      fullWidth
                      size="small"
                      sx={{
                        "& .MuiOutlinedInput-root": {
                          fontFamily: "Roboto, sans-serif",
                          "& fieldset": {
                            borderColor: "#E8E8E8",
                          },
                          "&:hover fieldset": {
                            borderColor: "#1A535C",
                          },
                        },
                      }}
                    />
                    <TextField
                      label="Repetições"
                      type="number"
                      value={repetitions}
                      onChange={(e) => setRepetitions(e.target.value)}
                      slotProps={{
                        htmlInput: {
                          min: 1,
                          max: 20,
                          "aria-label":
                            "Número de repetições do exercício, mínimo 1 e máximo 20",
                        },
                      }}
                      variant="outlined"
                      fullWidth
                      size="small"
                      sx={{
                        "& .MuiOutlinedInput-root": {
                          fontFamily: "Roboto, sans-serif",
                          "& fieldset": {
                            borderColor: "#E8E8E8",
                          },
                          "&:hover fieldset": {
                            borderColor: "#1A535C",
                          },
                        },
                      }}
                    />
                  </Box>

                  {/* Weight and Description */}
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: "1fr 2fr",
                      gap: 2,
                    }}
                  >
                    <TextField
                      label="Peso (kg)"
                      type="number"
                      value={weightKg}
                      onChange={(e) => setWeightKg(e.target.value)}
                      slotProps={{
                        htmlInput: {
                          min: 0,
                          "aria-label": "Peso em quilogramas, mínimo 0",
                        },
                      }}
                      variant="outlined"
                      fullWidth
                      size="small"
                      sx={{
                        "& .MuiOutlinedInput-root": {
                          fontFamily: "Roboto, sans-serif",
                          "& fieldset": {
                            borderColor: "#E8E8E8",
                          },
                          "&:hover fieldset": {
                            borderColor: "#1A535C",
                          },
                        },
                      }}
                    />
                    <TextField
                      label="Descrição"
                      type="text"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Ex: Apertar bola de borracha"
                      variant="outlined"
                      fullWidth
                      size="small"
                      sx={{
                        "& .MuiOutlinedInput-root": {
                          fontFamily: "Roboto, sans-serif",
                          "& fieldset": {
                            borderColor: "#E8E8E8",
                          },
                          "&:hover fieldset": {
                            borderColor: "#1A535C",
                          },
                        },
                      }}
                    />
                  </Box>

                  {/* Add to Sequence Button */}
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={addExercise}
                    disabled={!selectedPattern}
                    fullWidth
                    sx={{
                      backgroundColor: "#1A535C",
                      color: "#FFF",
                      fontFamily: "Roboto, sans-serif",
                      fontSize: "15px",
                      fontWeight: 500,
                      textTransform: "none",
                      padding: "12px 24px",
                      borderRadius: "8px",
                      boxShadow: "0 2px 4px rgba(26, 83, 92, 0.2)",
                      "&:hover": {
                        backgroundColor: "#215761",
                        boxShadow: "0 4px 8px rgba(26, 83, 92, 0.3)",
                      },
                      "&:disabled": {
                        backgroundColor: "#CCC",
                        color: "#999",
                      },
                    }}
                  >
                    Adicionar à Sequência
                  </Button>
                </CardContent>
              </Card>
            </>
          ) : (
            /* ===== CARD: EDITOR DE CÓDIGO CUSTOMIZADO =====
                Editor para escrever exercícios em linguagem customizada:
                1. EDITOR: Campo de texto multilinha para descrição/código
                2. BOTÃO GERAR COM IA: Envia descrição para IA gerar código
                3. BOTÃO CRIAR EXERCÍCIO: Compila o código e mostra resultado/erro
                4. ÁREA DE RESULTADO: Mostra o código compilado ou mensagens de erro

                FLUXO:
                - Usuário escreve descrição do exercício em linguagem natural
                - Clica "Gerar com IA" → código gerado aparece no editor
                - Pode editar o código manualmente
                - Clica "Criar Exercício" → compila o código
                ============================================ */
            <Card
              sx={{
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
                border: "1px solid #E8E8E8",
                borderRadius: "12px",
              }}
            >
              <CardHeader
                avatar={
                  <Box sx={{ color: "#4ECDC4", fontSize: "24px" }}>
                    <CodeIcon />
                  </Box>
                }
                title={
                  <Typography
                    sx={{
                      fontFamily: "Inter, sans-serif",
                      fontSize: "18px",
                      fontWeight: 600,
                      color: "#1A1A1A",
                    }}
                  >
                    Escreva o exercício que o paciente deve realizar!
                  </Typography>
                }
                subheader={
                  <Typography
                    sx={{
                      color: "#666",
                      fontFamily: "Roboto, sans-serif",
                      fontSize: "14px",
                    }}
                  >
                    Escreva exercício e o nosso agente transformará na nossa
                    linguagem
                  </Typography>
                }
              />
              <CardContent
                sx={{ display: "flex", flexDirection: "column", gap: 2 }}
              >
                {/* Debug Mode Toggle */}
                <FormControlLabel
                  control={
                    <Switch
                      checked={isDebugMode}
                      onChange={(e) => setIsDebugMode(e.target.checked)}
                      color="primary"
                    />
                  }
                  label={
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <BugReportIcon sx={{ fontSize: "18px", color: "#666" }} />
                      <Typography
                        sx={{
                          fontFamily: "Roboto, sans-serif",
                          fontSize: "14px",
                          color: "#666",
                        }}
                      >
                        Modo Debug (mostrar tokens e AST)
                      </Typography>
                    </Box>
                  }
                />

                {/* Code Editor */}
                <TextField
                  label="Descreva o exercício ou escreva código diretamente"
                  multiline
                  rows={10}
                  value={customCode}
                  onChange={(e) => setCustomCode(e.target.value)}
                  placeholder="Ex: Criar um exercício de preensão palmar com força de 70% durante 15 segundos, repetir 5 vezes..."
                  variant="outlined"
                  fullWidth
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      fontFamily: "monospace",
                      fontSize: "13px",
                      "& fieldset": {
                        borderColor: "#E8E8E8",
                      },
                      "&:hover fieldset": {
                        borderColor: "#1A535C",
                      },
                    },
                  }}
                />

                {/* Generate with AI Button */}
                <Button
                  variant="contained"
                  startIcon={<AutoAwesomeIcon />}
                  onClick={generateCodeWithAI}
                  disabled={isGenerating || !customCode.trim()}
                  fullWidth
                  sx={{
                    backgroundColor: "#FF6B6B",
                    color: "#FFF",
                    fontFamily: "Roboto, sans-serif",
                    fontSize: "15px",
                    fontWeight: 500,
                    textTransform: "none",
                    padding: "12px 24px",
                    borderRadius: "8px",
                    boxShadow: "0 2px 4px rgba(255, 107, 107, 0.2)",
                    "&:hover": {
                      backgroundColor: "#FF5252",
                      boxShadow: "0 4px 8px rgba(255, 107, 107, 0.3)",
                    },
                    "&:disabled": {
                      backgroundColor: "#CCC",
                      color: "#999",
                    },
                  }}
                >
                  {isGenerating ? "Gerando..." : "Gerar com IA"}
                </Button>

                {/* Build Button */}
                <Button
                  variant="contained"
                  startIcon={<BuildIcon />}
                  onClick={compileCode}
                  disabled={isCompiling || !customCode.trim()}
                  fullWidth
                  sx={{
                    backgroundColor: "#4ECDC4",
                    color: "#FFF",
                    fontFamily: "Roboto, sans-serif",
                    fontSize: "15px",
                    fontWeight: 500,
                    textTransform: "none",
                    padding: "12px 24px",
                    borderRadius: "8px",
                    boxShadow: "0 2px 4px rgba(78, 205, 196, 0.2)",
                    "&:hover": {
                      backgroundColor: "#45B8B0",
                      boxShadow: "0 4px 8px rgba(78, 205, 196, 0.3)",
                    },
                    "&:disabled": {
                      backgroundColor: "#CCC",
                      color: "#999",
                    },
                  }}
                >
                  {isCompiling ? "Compilando..." : "Criar Exercício"}
                </Button>

                {/* Execute Code Button */}
                <Button
                  variant="contained"
                  startIcon={<BuildIcon />}
                  onClick={executeCode}
                  disabled={isGeneratingJS || !customCode.trim()}
                  fullWidth
                  sx={{
                    backgroundColor: "#1A535C",
                    color: "#FFF",
                    fontFamily: "Roboto, sans-serif",
                    fontSize: "15px",
                    fontWeight: 500,
                    textTransform: "none",
                    padding: "12px 24px",
                    borderRadius: "8px",
                    boxShadow: "0 2px 4px rgba(26, 83, 92, 0.2)",
                    "&:hover": {
                      backgroundColor: "#215761",
                      boxShadow: "0 4px 8px rgba(26, 83, 92, 0.3)",
                    },
                    "&:disabled": {
                      backgroundColor: "#CCC",
                      color: "#999",
                    },
                  }}
                >
                  {isGeneratingJS ? "Gerando..." : "▶️ Executar Código"}
                </Button>

                {/* Fix Code Button - Aparece quando há erros */}
                {compileError && (
                  <Button
                    variant="contained"
                    startIcon={<AutoAwesomeIcon />}
                    onClick={fixCodeWithAI}
                    disabled={isFixing}
                    fullWidth
                    sx={{
                      backgroundColor: "#FF9800",
                      color: "#FFF",
                      fontFamily: "Roboto, sans-serif",
                      fontSize: "15px",
                      fontWeight: 500,
                      textTransform: "none",
                      padding: "12px 24px",
                      borderRadius: "8px",
                      boxShadow: "0 2px 4px rgba(255, 152, 0, 0.2)",
                      "&:hover": {
                        backgroundColor: "#FB8C00",
                        boxShadow: "0 4px 8px rgba(255, 152, 0, 0.3)",
                      },
                      "&:disabled": {
                        backgroundColor: "#CCC",
                        color: "#999",
                      },
                    }}
                  >
                    {isFixing ? "Corrigindo..." : "🔧 Consertar Erro com IA"}
                  </Button>
                )}

                {/* Compile Result or Error Display */}
                {compileResult && (
                  <Box
                    sx={{
                      p: 2,
                      backgroundColor: "#E8F4F5",
                      borderRadius: "8px",
                      border: "1px solid #4ECDC4",
                    }}
                  >
                    <Typography
                      sx={{
                        fontFamily: "Roboto, sans-serif",
                        fontSize: "12px",
                        fontWeight: 600,
                        color: "#1A535C",
                        mb: 1,
                      }}
                    >
                      Compilado com Sucesso
                    </Typography>
                    <Typography
                      sx={{
                        fontFamily: "monospace",
                        fontSize: "12px",
                        color: "#1A1A1A",
                        whiteSpace: "pre-wrap",
                      }}
                    >
                      {compileResult}
                    </Typography>
                  </Box>
                )}

                {compileError && (
                  <Box
                    sx={{
                      p: 2,
                      backgroundColor: "#FFE8E8",
                      borderRadius: "8px",
                      border: "1px solid #C23400",
                    }}
                  >
                    <Typography
                      sx={{
                        fontFamily: "Roboto, sans-serif",
                        fontSize: "12px",
                        fontWeight: 600,
                        color: "#C23400",
                        mb: 1,
                      }}
                    >
                      ❌ {String(compileError.error) || "Erro"}
                    </Typography>
                    {compileError.full_message ? (
                      <Typography
                        sx={{
                          fontFamily: "monospace",
                          fontSize: "12px",
                          color: "#1A1A1A",
                          whiteSpace: "pre-wrap",
                        }}
                      >
                        {String(compileError.full_message)}
                      </Typography>
                    ) : (
                      <>
                        <Typography
                          sx={{
                            fontFamily: "Roboto, sans-serif",
                            fontSize: "12px",
                            color: "#1A1A1A",
                            mb: 0.5,
                          }}
                        >
                          {String(compileError.message)}
                        </Typography>
                        {compileError.linha && (
                          <Box sx={{ mt: 1 }}>
                            <Typography
                              sx={{
                                fontFamily: "Roboto, sans-serif",
                                fontSize: "11px",
                                color: "#666",
                              }}
                            >
                              Linha: {String(compileError.linha)}
                              {compileError.coluna &&
                                ` | Coluna: ${String(compileError.coluna)}`}
                              {compileError.caractere &&
                                ` | Caractere: '${String(compileError.caractere)}'`}
                              {compileError.arquivo &&
                                ` | Arquivo: ${String(compileError.arquivo)}`}
                            </Typography>
                          </Box>
                        )}
                      </>
                    )}
                  </Box>
                )}

                {/* Code Comparison - Aparece quando a IA propõe uma correção */}
                {originalCode && proposedFixedCode && (
                  <Box
                    sx={{
                      border: "2px solid #4CAF50",
                      borderRadius: "12px",
                      overflow: "hidden",
                    }}
                  >
                    {/* Header com título e ícone */}
                    <Box
                      sx={{
                        backgroundColor: "#4CAF50",
                        p: 2,
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                      }}
                    >
                      <CompareArrowsIcon sx={{ color: "#FFF", fontSize: "24px" }} />
                      <Typography
                        sx={{
                          fontFamily: "Roboto, sans-serif",
                          fontSize: "16px",
                          fontWeight: 700,
                          color: "#FFF",
                        }}
                      >
                        Comparação: Código Original vs Código Corrigido
                      </Typography>
                    </Box>

                    {/* Explicação da IA */}
                    {fixedCodeExplanation && (
                      <Box
                        sx={{
                          p: 2,
                          backgroundColor: "#E8F5E9",
                          borderBottom: "1px solid #C8E6C9",
                        }}
                      >
                        <Typography
                          sx={{
                            fontFamily: "Roboto, sans-serif",
                            fontSize: "13px",
                            fontWeight: 600,
                            color: "#2E7D32",
                            mb: 1,
                          }}
                        >
                          Explicação das Correções:
                        </Typography>
                        <Typography
                          sx={{
                            fontFamily: "Roboto, sans-serif",
                            fontSize: "12px",
                            color: "#1A1A1A",
                            whiteSpace: "pre-wrap",
                          }}
                        >
                          {fixedCodeExplanation}
                        </Typography>
                      </Box>
                    )}

                    {/* Comparação lado a lado */}
                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        backgroundColor: "#FAFAFA",
                      }}
                    >
                      {/* Código Original */}
                      <Box sx={{ borderRight: "1px solid #E0E0E0" }}>
                        <Box
                          sx={{
                            p: 2,
                            backgroundColor: "#FFEBEE",
                            borderBottom: "2px solid #EF5350",
                          }}
                        >
                          <Typography
                            sx={{
                              fontFamily: "Roboto, sans-serif",
                              fontSize: "12px",
                              fontWeight: 700,
                              color: "#C62828",
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                            }}
                          >
                            CÓDIGO ORIGINAL (Com Erros)
                          </Typography>
                        </Box>
                        <Box
                          sx={{
                            p: 2,
                            backgroundColor: "#FFF",
                            minHeight: "200px",
                            maxHeight: "400px",
                            overflowY: "auto",
                          }}
                        >
                          <Typography
                            component="pre"
                            sx={{
                              fontFamily: "monospace",
                              fontSize: "12px",
                              color: "#1A1A1A",
                              margin: 0,
                              whiteSpace: "pre-wrap",
                              wordBreak: "break-word",
                            }}
                          >
                            {originalCode}
                          </Typography>
                        </Box>
                      </Box>

                      {/* Código Corrigido */}
                      <Box>
                        <Box
                          sx={{
                            p: 2,
                            backgroundColor: "#E8F5E9",
                            borderBottom: "2px solid #66BB6A",
                          }}
                        >
                          <Typography
                            sx={{
                              fontFamily: "Roboto, sans-serif",
                              fontSize: "12px",
                              fontWeight: 700,
                              color: "#2E7D32",
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                            }}
                          >
                            CÓDIGO CORRIGIDO (Proposto pela IA)
                          </Typography>
                        </Box>
                        <Box
                          sx={{
                            p: 2,
                            backgroundColor: "#FFF",
                            minHeight: "200px",
                            maxHeight: "400px",
                            overflowY: "auto",
                          }}
                        >
                          <Typography
                            component="pre"
                            sx={{
                              fontFamily: "monospace",
                              fontSize: "12px",
                              color: "#1A1A1A",
                              margin: 0,
                              whiteSpace: "pre-wrap",
                              wordBreak: "break-word",
                            }}
                          >
                            {proposedFixedCode}
                          </Typography>
                        </Box>
                      </Box>
                    </Box>

                    {/* Botões de Ação */}
                    <Box
                      sx={{
                        p: 2,
                        backgroundColor: "#F5F5F5",
                        display: "flex",
                        gap: 2,
                        justifyContent: "flex-end",
                      }}
                    >
                      <Button
                        variant="outlined"
                        startIcon={<CancelIcon />}
                        onClick={rejectFixedCode}
                        sx={{
                          color: "#D32F2F",
                          borderColor: "#D32F2F",
                          fontFamily: "Roboto, sans-serif",
                          fontSize: "14px",
                          fontWeight: 500,
                          textTransform: "none",
                          padding: "8px 20px",
                          "&:hover": {
                            backgroundColor: "#FFEBEE",
                            borderColor: "#C62828",
                          },
                        }}
                      >
                        Rejeitar Correção
                      </Button>
                      <Button
                        variant="contained"
                        startIcon={<CheckCircleIcon />}
                        onClick={acceptFixedCode}
                        sx={{
                          backgroundColor: "#4CAF50",
                          color: "#FFF",
                          fontFamily: "Roboto, sans-serif",
                          fontSize: "14px",
                          fontWeight: 500,
                          textTransform: "none",
                          padding: "8px 20px",
                          "&:hover": {
                            backgroundColor: "#45A049",
                          },
                        }}
                      >
                        Aceitar Correção
                      </Button>
                    </Box>
                  </Box>
                )}

                {/* Display Generated JavaScript Code */}
                {generatedJSCode && (
                  <Box
                    sx={{
                      p: 2,
                      backgroundColor: "#E8F4F5",
                      borderRadius: "8px",
                      border: "1px solid #4ECDC4",
                    }}
                  >
                    <Typography
                      sx={{
                        fontFamily: "Roboto, sans-serif",
                        fontSize: "12px",
                        fontWeight: 600,
                        color: "#1A535C",
                        mb: 1,
                      }}
                    >
                      ✅ Código JavaScript Gerado
                    </Typography>
                    <Typography
                      sx={{
                        fontFamily: "Roboto, sans-serif",
                        fontSize: "12px",
                        color: "#1A1A1A",
                      }}
                    >
                      O código foi gerado com sucesso e será salvo junto com o plano quando você clicar em "Salvar Programa".
                    </Typography>
                  </Box>
                )}

                {/* Debug Mode: Display Tokens and AST */}
                {isDebugMode && tokens.length > 0 && (
                  <Box
                    sx={{
                      p: 2,
                      backgroundColor: "#F5F5F5",
                      borderRadius: "8px",
                      border: "1px solid #DDD",
                    }}
                  >
                    <Typography
                      sx={{
                        fontFamily: "Roboto, sans-serif",
                        fontSize: "14px",
                        fontWeight: 600,
                        color: "#1A535C",
                        mb: 2,
                      }}
                    >
                      Tokens ({tokens.length})
                    </Typography>
                    <TableContainer
                      component={Paper}
                      sx={{
                        maxHeight: "400px",
                        boxShadow: "none",
                        border: "1px solid #E0E0E0",
                      }}
                    >
                      <Table stickyHeader size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell
                              sx={{
                                fontFamily: "Roboto, sans-serif",
                                fontWeight: 700,
                                backgroundColor: "#1A535C",
                                color: "#FFF",
                              }}
                            >
                              #
                            </TableCell>
                            <TableCell
                              sx={{
                                fontFamily: "Roboto, sans-serif",
                                fontWeight: 700,
                                backgroundColor: "#1A535C",
                                color: "#FFF",
                              }}
                            >
                              Tipo
                            </TableCell>
                            <TableCell
                              sx={{
                                fontFamily: "Roboto, sans-serif",
                                fontWeight: 700,
                                backgroundColor: "#1A535C",
                                color: "#FFF",
                              }}
                            >
                              Valor
                            </TableCell>
                            <TableCell
                              sx={{
                                fontFamily: "Roboto, sans-serif",
                                fontWeight: 700,
                                backgroundColor: "#1A535C",
                                color: "#FFF",
                                textAlign: "center",
                              }}
                            >
                              Linha
                            </TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {tokens.map((token, index) => (
                            <TableRow
                              key={index}
                              sx={{
                                "&:nth-of-type(odd)": {
                                  backgroundColor: "#FAFAFA",
                                },
                                "&:hover": {
                                  backgroundColor: "#E8F4F5",
                                },
                              }}
                            >
                              <TableCell
                                sx={{
                                  fontFamily: "monospace",
                                  fontSize: "11px",
                                  color: "#666",
                                }}
                              >
                                {index + 1}
                              </TableCell>
                              <TableCell
                                sx={{
                                  fontFamily: "monospace",
                                  fontSize: "11px",
                                  fontWeight: 600,
                                  color: "#1A535C",
                                }}
                              >
                                {token.tipo}
                              </TableCell>
                              <TableCell
                                sx={{
                                  fontFamily: "monospace",
                                  fontSize: "11px",
                                  maxWidth: "300px",
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                }}
                              >
                                {token.valor}
                              </TableCell>
                              <TableCell
                                sx={{
                                  fontFamily: "monospace",
                                  fontSize: "11px",
                                  textAlign: "center",
                                  color: "#666",
                                }}
                              >
                                {token.linha}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Box>
                )}

                {isDebugMode && treeData && (
                  <Box
                    sx={{
                      p: 2,
                      backgroundColor: "#F5F5F5",
                      borderRadius: "8px",
                      border: "1px solid #DDD",
                    }}
                  >
                    <Typography
                      sx={{
                        fontFamily: "Roboto, sans-serif",
                        fontSize: "14px",
                        fontWeight: 600,
                        color: "#1A535C",
                        mb: 2,
                      }}
                    >
                      Árvore Sintática (AST) - Interativa
                    </Typography>
                    <Typography
                      sx={{
                        fontFamily: "Roboto, sans-serif",
                        fontSize: "12px",
                        color: "#666",
                        mb: 2,
                      }}
                    >
                      Dica: Use o mouse para arrastar, clique para
                      expandir/recolher nós, scroll para zoom
                    </Typography>
                    <Box
                      sx={{
                        height: "600px",
                        backgroundColor: "#FFF",
                        borderRadius: "4px",
                        border: "1px solid #E0E0E0",
                        overflow: "hidden",
                      }}
                    >
                      <Tree
                        data={treeData}
                        orientation="vertical"
                        pathFunc="step"
                        translate={{ x: 400, y: 50 }}
                        nodeSize={{ x: 200, y: 120 }}
                        separation={{ siblings: 1.5, nonSiblings: 2 }}
                        zoomable={true}
                        draggable={true}
                        collapsible={true}
                        renderCustomNodeElement={(rd3tProps) => (
                          <g>
                            {/* Círculo do nó */}
                            <circle
                              r={30}
                              fill={
                                rd3tProps.nodeDatum.children
                                  ? "#4ECDC4"
                                  : "#1A535C"
                              }
                              stroke="#FFF"
                              strokeWidth={3}
                              onClick={rd3tProps.toggleNode}
                              style={{ cursor: "pointer" }}
                            />
                            {/* Ícone dentro do círculo (opcional) */}
                            <text
                              fill="#FFF"
                              strokeWidth="0"
                              x="0"
                              y="6"
                              textAnchor="middle"
                              fontSize="14"
                              fontFamily="monospace"
                              fontWeight="700"
                              style={{ pointerEvents: "none" }}
                            >
                              {rd3tProps.nodeDatum.children ? "📁" : "📄"}
                            </text>
                            {/* Nome do nó abaixo do círculo */}
                            <text
                              fill="#1A1A1A"
                              strokeWidth="0"
                              x="0"
                              y="50"
                              textAnchor="middle"
                              fontSize="12"
                              fontFamily="Roboto, sans-serif"
                              fontWeight="700"
                              style={{ pointerEvents: "none" }}
                            >
                              {rd3tProps.nodeDatum.name}
                            </text>
                            {/* Atributos abaixo do nome */}
                            {rd3tProps.nodeDatum.attributes && (
                              <text
                                fill="#666"
                                strokeWidth="0"
                                x="0"
                                y="65"
                                textAnchor="middle"
                                fontSize="10"
                                fontFamily="monospace"
                                style={{ pointerEvents: "none" }}
                              >
                                {Object.entries(rd3tProps.nodeDatum.attributes)
                                  .filter(
                                    ([key]) => key !== "tipo" && key !== "op"
                                  )
                                  .map(([key, value]) => `${key}: ${value}`)
                                  .join(" | ")
                                  .substring(0, 40)}
                              </text>
                            )}
                          </g>
                        )}
                      />
                    </Box>
                  </Box>
                )}
              </CardContent>
            </Card>
          )}
        </Box>

        {/* ==================== COLUNA DIREITA ====================
            CARD: SEQUÊNCIA DE EXERCÍCIOS
            - Visualização em lista dos exercícios adicionados
            - Cada card mostra: padrão, força, duração, repetições
            - Botão de remover em cada exercício
            - Estado vazio com mensagem orientativa
            - Contador de exercícios no subtítulo
            ======================================================== */}
        <Card
          sx={{
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
            border: "1px solid #E8E8E8",
            borderRadius: "12px",
            height: "fit-content",
          }}
        >
          <CardHeader
            title={
              <Typography
                sx={{
                  fontFamily: "Inter, sans-serif",
                  fontSize: "18px",
                  fontWeight: 600,
                  color: "#1A1A1A",
                }}
              >
                Sequência de Exercícios
              </Typography>
            }
            subheader={
              <Typography
                sx={{
                  color: "#666",
                  fontFamily: "Roboto, sans-serif",
                  fontSize: "14px",
                }}
              >
                {`${exercises.length} exercício${exercises.length !== 1 ? "s" : ""} programado${exercises.length !== 1 ? "s" : ""}`}
              </Typography>
            }
          />
          <CardContent>
            {exercises.length === 0 ? (
              <Box
                sx={{
                  textAlign: "center",
                  py: 6,
                  color: "#999",
                }}
              >
                <PanToolIcon
                  sx={{
                    fontSize: "48px",
                    mb: 2,
                    opacity: 0.4,
                  }}
                />
                <Typography
                  sx={{
                    fontFamily: "Roboto, sans-serif",
                    fontSize: "14px",
                    color: "#999",
                    mb: 0.5,
                  }}
                >
                  Nenhum exercício adicionado
                </Typography>
                <Typography
                  sx={{
                    fontFamily: "Roboto, sans-serif",
                    fontSize: "12px",
                    color: "#CCC",
                  }}
                >
                  Selecione um padrão e configure os parâmetros
                </Typography>
              </Box>
            ) : (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {exercises.map((exercise, idx) => (
                  <Box
                    key={exercise.id}
                    sx={{
                      p: 2.5,
                      border: "2px solid",
                      borderColor: "#E8E8E8",
                      borderRadius: "10px",
                      backgroundColor: "#FAFAFA",
                      transition: "all 0.2s ease",
                      "&:hover": {
                        borderColor: "#1A535C",
                        backgroundColor: "#FFF",
                      },
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "flex-start",
                        justifyContent: "space-between",
                        mb: 2,
                      }}
                    >
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 2 }}
                      >
                        <Box
                          sx={{
                            width: 40,
                            height: 40,
                            borderRadius: "50%",
                            backgroundColor: "#1A535C",
                            color: "#FFF",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontFamily: "Roboto, sans-serif",
                            fontWeight: 600,
                            fontSize: "16px",
                          }}
                        >
                          {idx + 1}
                        </Box>
                        <Box>
                          <Typography
                            sx={{
                              fontFamily: "Inter, sans-serif",
                              fontSize: "14px",
                              fontWeight: 600,
                              color: "#1A1A1A",
                            }}
                          >
                            {exercise.pattern.name}
                          </Typography>
                          <Typography
                            sx={{
                              fontFamily: "Roboto, sans-serif",
                              fontSize: "12px",
                              color: "#999",
                            }}
                          >
                            {exercise.pattern.description}
                          </Typography>
                        </Box>
                      </Box>
                      <Button
                        variant="text"
                        size="small"
                        startIcon={<DeleteIcon />}
                        onClick={() => removeExercise(exercise.id)}
                        sx={{
                          color: "#C23400",
                          fontFamily: "Roboto, sans-serif",
                          fontSize: "12px",
                          textTransform: "none",
                          "&:hover": {
                            backgroundColor: "rgba(194, 52, 0, 0.08)",
                          },
                        }}
                      >
                        Remover
                      </Button>
                    </Box>

                    {/* Exercise Details Grid */}
                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr 1fr",
                        gap: 1,
                      }}
                    >
                      <Box
                        sx={{
                          backgroundColor: "#EEE",
                          p: 1.5,
                          borderRadius: "6px",
                          textAlign: "center",
                        }}
                      >
                        <Typography
                          sx={{
                            fontFamily: "Roboto, sans-serif",
                            fontSize: "11px",
                            color: "#666",
                            mb: 0.5,
                          }}
                        >
                          Força
                        </Typography>
                        <Typography
                          sx={{
                            fontFamily: "Inter, sans-serif",
                            fontSize: "16px",
                            fontWeight: 600,
                            color: "#1A1A1A",
                          }}
                        >
                          {exercise.force}%
                        </Typography>
                      </Box>
                      <Box
                        sx={{
                          backgroundColor: "#EEE",
                          p: 1.5,
                          borderRadius: "6px",
                          textAlign: "center",
                        }}
                      >
                        <Typography
                          sx={{
                            fontFamily: "Roboto, sans-serif",
                            fontSize: "11px",
                            color: "#666",
                            mb: 0.5,
                          }}
                        >
                          Tempo
                        </Typography>
                        <Typography
                          sx={{
                            fontFamily: "Inter, sans-serif",
                            fontSize: "16px",
                            fontWeight: 600,
                            color: "#1A1A1A",
                          }}
                        >
                          {exercise.duration}s
                        </Typography>
                      </Box>
                      <Box
                        sx={{
                          backgroundColor: "#EEE",
                          p: 1.5,
                          borderRadius: "6px",
                          textAlign: "center",
                        }}
                      >
                        <Typography
                          sx={{
                            fontFamily: "Roboto, sans-serif",
                            fontSize: "11px",
                            color: "#666",
                            mb: 0.5,
                          }}
                        >
                          Reps
                        </Typography>
                        <Typography
                          sx={{
                            fontFamily: "Inter, sans-serif",
                            fontSize: "16px",
                            fontWeight: 600,
                            color: "#1A1A1A",
                          }}
                        >
                          {exercise.repetitions}x
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                ))}
              </Box>
            )}
          </CardContent>
        </Card>
      </Box>

      {/* ==================== COMPONENTE: SNACKBAR DE FEEDBACK ====================
          Exibe mensagens de feedback ao usuário após ações:

          TIPOS DE MENSAGEM:
          - SUCCESS (verde): "Exercício adicionado", "Exercício removido", "Programa salvo"
          - WARNING (laranja): "Selecione um padrão", "Adicione exercícios antes de salvar"
          - ERROR (vermelho): "Duração inválida", "Repetições inválidas"

          CONFIGURAÇÃO:
          - Posição: Bottom Center
          - Duração: 4 segundos (auto-hide)
          - Fechamento: Automático ou manual (clique no X)

          ACESSIBILIDADE:
          - Alert component com role="alert" (ARIA)
          - Leitura automática por leitores de tela
          ======================================================================== */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={4000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={handleSnackbarClose}
          severity={snackbarSeverity}
          sx={{
            width: "100%",
            fontFamily: "Roboto, sans-serif",
            fontSize: "14px",
          }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
}
