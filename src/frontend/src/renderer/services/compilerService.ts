/**
 * Serviço de Compilador TOYA
 * Gerencia a comunicação com a API do compilador para gerar código JavaScript
 */

import { API_CONFIG, API_ENDPOINTS } from "../config/api";
import { authService } from "./authService";

export interface GenerateCodeResponse {
  success: boolean;
  code?: string;
  error?: string;
}

class CompilerService {
  /**
   * Gera código JavaScript a partir de um arquivo .to
   * @param code Código fonte TOYA
   * @param filename Nome do arquivo (opcional)
   * @returns Código JavaScript gerado
   */
  async generateCode(code: string, filename = "codigo.to"): Promise<string> {
    try {
      const token = authService.getAccessToken();
      if (!token) {
        throw new Error("Token de acesso não encontrado");
      }

      // Criar um arquivo .to com o código
      const blob = new Blob([code], { type: "text/plain" });
      const file = new File([blob], filename, { type: "text/plain" });

      // Criar FormData para enviar o arquivo
      const formData = new FormData();
      formData.append("file", file);

      // Enviar para o endpoint /generate da API do compilador
      const response = await fetch(
        `${API_CONFIG.COMPILER_URL}${API_ENDPOINTS.COMPILER.GENERATE}`,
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
          return this.generateCode(code, filename);
        }

        // Tenta parsear o erro do backend
        try {
          const errorData = await response.json();
          const errorMessage =
            errorData.detail?.full_message ||
            errorData.detail?.message ||
            "Erro ao gerar código";
          throw new Error(errorMessage);
        } catch {
          throw new Error("Erro ao gerar código JavaScript");
        }
      }
      const sessionId = response.headers.get("X-TOYA-Session-ID");
      console.log("Cabeçalhos da resposta:", response.headers);
      console.log("Session ID nos cabeçalhos:", sessionId);

      // O endpoint retorna o código JS diretamente como texto
      const jsCode = await response.text();
      return jsCode;
    } catch (error) {
      console.error("Erro ao gerar código:", error);
      throw error;
    }
  }

  /**
   * Gera código JavaScript a partir de um arquivo .to
   * @param code Código fonte TOYA
   * @param filename Nome do arquivo (opcional)
   * @returns Código JavaScript gerado
   */
  async generateCodeWithSessionID(
    code: string,
    filename = "codigo.to"
  ): Promise<{
    jsCode: string;
    sessionId: string;
  }> {
    try {
      const token = authService.getAccessToken();
      if (!token) {
        throw new Error("Token de acesso não encontrado");
      }

      // Criar um arquivo .to com o código
      const blob = new Blob([code], { type: "text/plain" });
      const file = new File([blob], filename, { type: "text/plain" });

      // Criar FormData para enviar o arquivo
      const formData = new FormData();
      formData.append("file", file);

      // Enviar para o endpoint /generate da API do compilador
      const response = await fetch(
        `${API_CONFIG.COMPILER_URL}${API_ENDPOINTS.COMPILER.GENERATE}`,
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
          return this.generateCodeWithSessionID(code, filename);
        }

        // Tenta parsear o erro do backend
        try {
          const errorData = await response.json();
          const errorMessage =
            errorData.detail?.full_message ||
            errorData.detail?.message ||
            "Erro ao gerar código";
          throw new Error(errorMessage);
        } catch {
          throw new Error("Erro ao gerar código JavaScript");
        }
      }
      const sessionId = response.headers.get("X-TOYA-Session-ID");

      // O endpoint retorna o código JS diretamente como texto
      const jsCode = await response.text();
      return {
        jsCode,
        sessionId,
      };
    } catch (error) {
      console.error("Erro ao gerar código:", error);
      throw error;
    }
  }

  /**
   * Compila código TOYA e retorna tokens + AST
   * @param code Código fonte TOYA
   * @param filename Nome do arquivo (opcional)
   * @returns Resultado da compilação com tokens e AST
   */
  async compileCode(code: string, filename = "codigo.to"): Promise<any> {
    try {
      const token = authService.getAccessToken();
      if (!token) {
        throw new Error("Token de acesso não encontrado");
      }

      // Criar um arquivo .to com o código
      const blob = new Blob([code], { type: "text/plain" });
      const file = new File([blob], filename, { type: "text/plain" });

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
          return this.compileCode(code, filename);
        }

        // Tenta parsear o erro do backend
        const errorData = await response.json();
        throw errorData;
      }

      // Processar resposta JSON com tokens e AST
      const result = await response.json();
      return result;
    } catch (error) {
      console.error("Erro ao compilar código:", error);
      throw error;
    }
  }
}

// Exporta instância singleton
export const compilerService = new CompilerService();
