import { getApiInstance, API_ENDPOINTS } from "../config/api";

/**
 * Helper para extrair mensagem de erro de forma segura
 */
async function getErrorMessage(
  error: unknown,
  defaultMessage: string
): Promise<string> {
  try {
    if (error instanceof Object && "response" in error) {
      const apiError = error as { response?: { data?: { message?: string } } };
      if (apiError.response?.data?.message) {
        return apiError.response.data.message;
      }
    }
    return defaultMessage;
  } catch {
    return defaultMessage;
  }
}

/**
 * Interface para requisição de geração de código
 */
export interface GenerateCodeRequest {
  prompt: string;
  language?: string;
  context?: string;
  temperature?: number;
}

/**
 * Interface para resposta de geração de código
 */
export interface GenerateCodeResponse {
  provider: string;
  model: string;
  code: string;
  raw: string;
  usage?: Record<string, unknown>;
}

/**
 * Interface para erro de compilador
 */
export interface CompilerError {
  error: string;
  message: string;
  linha?: number;
  coluna?: number;
}

/**
 * Interface para requisição de correção de código
 */
export interface FixCodeRequest {
  code: string;
  errors?: CompilerError[];
  context?: string;
  temperature?: number;
}

/**
 * Interface para bug encontrado
 */
export interface BugFound {
  line: number;
  type: 'lexical' | 'syntactic' | 'semantic';
  description: string;
  suggestion: string;
}

/**
 * Interface para resposta de correção de código
 */
export interface FixCodeResponse {
  provider: string;
  model: string;
  bugsFound: BugFound[];
  fixedCode: string;
  explanation: string;
  usage?: Record<string, unknown>;
}

class AgentService {
  private api = getApiInstance();

  /**
   * Solicita à IA a geração de um trecho de código
   */
  async generateCode(data: GenerateCodeRequest): Promise<GenerateCodeResponse> {
    try {
      const response = await this.api.post(
        API_ENDPOINTS.AGENT.GENERATE_CODE,
        data
      );
      return response.data;
    } catch (error: unknown) {
      const errorMessage = await getErrorMessage(
        error,
        "Erro ao gerar código com IA"
      );
      throw new Error(errorMessage);
    }
  }

  /**
   * Solicita à IA a correção de código TOYA com erros
   */
  async fixCode(data: FixCodeRequest): Promise<FixCodeResponse> {
    try {
      const response = await this.api.post(
        API_ENDPOINTS.AGENT.FIX_CODE,
        data
      );
      return response.data;
    } catch (error: unknown) {
      const errorMessage = await getErrorMessage(
        error,
        "Erro ao corrigir código com IA"
      );
      throw new Error(errorMessage);
    }
  }
}

// Exportar instância única do serviço
export const agentService = new AgentService();
