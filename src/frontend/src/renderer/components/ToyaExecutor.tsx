/**
 * ToyaExecutor Component
 *
 * Executa código JavaScript gerado pelo compilador TOYA e gerencia eventos de execução.
 * Integra com componentes de visualização existentes (Bluetooth, Exercícios, etc.)
 */

import React, { useEffect, useState, useRef } from "react";
import { Box, Typography, Paper, Chip } from "@mui/material";

// Tipos de eventos TOYA
export interface ToyaEvent {
  type: string;
  timestamp: number;
  detail: any;
}

export interface ToyaExecutorProps {
  jsCode: string;
  onSessionStart?: (sessionId: string) => void;
  onSessionEnd?: (sessionId: string) => void;
  onOutput?: (value: any) => void;
  onInputRequest?: () => void;
  onGloveConnecting?: (device: string) => void;
  onGloveConnected?: (device: string) => void;
  onGloveDisconnected?: () => void;
  onGloveData?: (sensors: number[]) => void;
  onGloveError?: (error: string) => void;
  onExerciseCreated?: (exercise: any) => void;
  onExerciseStart?: (exercise: any) => void;
  onExerciseProgress?: (progress: any) => void;
  onExerciseRepetitionStart?: (rep: any) => void;
  onExerciseRepetitionEnd?: (rep: any) => void;
  onExerciseEnd?: (exercise: any) => void;
}

export const ToyaExecutor: React.FC<ToyaExecutorProps> = ({
  jsCode,
  onSessionStart,
  onSessionEnd,
  onOutput,
  onInputRequest,
  onGloveConnecting,
  onGloveConnected,
  onGloveDisconnected,
  onGloveData,
  onGloveError,
  onExerciseCreated,
  onExerciseStart,
  onExerciseProgress,
  onExerciseRepetitionStart,
  onExerciseRepetitionEnd,
  onExerciseEnd,
}) => {
  const [events, setEvents] = useState<ToyaEvent[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const eventEmitterRef = useRef<EventTarget | null>(null);

  // Executa o código TOYA quando o componente monta ou quando jsCode muda
  useEffect(() => {
    if (jsCode && jsCode.trim()) {
      executeCode();
    }

    // Cleanup ao desmontar
    return () => {
      if (eventEmitterRef.current && sessionId) {
        // Remove todos os listeners
        removeEventListeners(sessionId);
      }
    };
  }, [jsCode]);

  /**
   * Executa o código JavaScript gerado
   */
  const executeCode = () => {
    setIsExecuting(true);
    setEvents([]);

    try {
      // Injeta o código no contexto atual
      const script = document.createElement("script");
      script.textContent = jsCode;
      script.type = "text/javascript";

      // Handler de erro para o script
      script.onerror = (error) => {
        console.error("Erro ao executar código TOYA:", error);
        setIsExecuting(false);
      };

      // Handler de sucesso
      script.onload = () => {
        // Aguarda um momento para o script definir o sessionId
        setTimeout(() => {
          // Busca o sessionId mais recente
          const keys = Object.keys(window).filter((k) =>
            k.startsWith("toya_session_")
          );
          const latestSessionId = keys[keys.length - 1];

          if (latestSessionId) {
            setSessionId(latestSessionId);
            eventEmitterRef.current = (window as any)[latestSessionId];
            setupEventListeners(latestSessionId);
          }

          setIsExecuting(false);
        }, 100);
      };

      // Adiciona o script ao DOM
      document.body.appendChild(script);
    } catch (error) {
      console.error("Erro fatal ao executar código:", error);
      setIsExecuting(false);
    }
  };

  /**
   * Configura listeners para todos os eventos TOYA
   */
  const setupEventListeners = (sid: string) => {
    const emitter = (window as any)[sid];
    if (!emitter) return;

    const eventTypes = [
      "session:start",
      "session:end",
      "output:show",
      "input:request",
      "glove:connecting",
      "glove:connected",
      "glove:disconnected",
      "glove:data",
      "glove:error",
      "exercise:created",
      "exercise:start",
      "exercise:end",
      "exercise:repetition:start",
      "exercise:repetition:end",
      "exercise:progress",
    ];

    eventTypes.forEach((type) => {
      const handler = (event: CustomEvent) => {
        const toyaEvent: ToyaEvent = {
          type,
          timestamp: Date.now(),
          detail: event.detail,
        };

        // Adiciona evento à lista
        setEvents((prev) => [...prev, toyaEvent]);

        // Processa evento específico
        handleSpecificEvent(toyaEvent);
      };

      emitter.addEventListener(type, handler);
    });
  };

  /**
   * Remove todos os event listeners
   */
  const removeEventListeners = (sid: string) => {
    const emitter = (window as any)[sid];
    if (!emitter) return;

    // Remove todos os listeners registrados
    // (Em produção, deveria manter referências aos handlers)
  };

  /**
   * Handler para eventos específicos - chama os callbacks apropriados
   */
  const handleSpecificEvent = (event: ToyaEvent) => {
    switch (event.type) {
      case "session:start":
        onSessionStart?.(event.detail.sessionId);
        break;

      case "session:end":
        onSessionEnd?.(event.detail.sessionId);
        break;

      case "output:show":
        onOutput?.(event.detail.value);
        break;

      case "input:request":
        onInputRequest?.();
        break;

      case "glove:connecting":
        onGloveConnecting?.(event.detail.device);
        break;

      case "glove:connected":
        onGloveConnected?.(event.detail.device);
        break;

      case "glove:disconnected":
        onGloveDisconnected?.();
        break;

      case "glove:data":
        onGloveData?.(event.detail.sensors);
        break;

      case "glove:error":
        onGloveError?.(event.detail.error);
        break;

      case "exercise:created":
        onExerciseCreated?.(event.detail);
        break;

      case "exercise:start":
        onExerciseStart?.(event.detail);
        break;

      case "exercise:progress":
        onExerciseProgress?.(event.detail);
        break;

      case "exercise:repetition:start":
        onExerciseRepetitionStart?.(event.detail);
        break;

      case "exercise:repetition:end":
        onExerciseRepetitionEnd?.(event.detail);
        break;

      case "exercise:end":
        onExerciseEnd?.(event.detail);
        break;
    }
  };

  return (
    <Box>
      {/* Status da execução */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
          mb: 2,
          backgroundColor: "#F5F5F5",
          border: "1px solid #E0E0E0",
          borderRadius: "8px",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Typography
            sx={{
              fontFamily: "Roboto, sans-serif",
              fontSize: "14px",
              fontWeight: 600,
              color: "#1A535C",
            }}
          >
            Status:
          </Typography>
          <Chip
            label={
              isExecuting
                ? "Executando..."
                : sessionId
                ? "Sessão Ativa"
                : "Aguardando"
            }
            sx={{
              backgroundColor: isExecuting
                ? "#FFB515"
                : sessionId
                ? "#4ECDC4"
                : "#D3D3D3",
              color: "#FFF",
              fontFamily: "Roboto, sans-serif",
              fontWeight: 600,
              fontSize: "12px",
            }}
          />
          {sessionId && (
            <Typography
              sx={{
                fontFamily: "monospace",
                fontSize: "11px",
                color: "#666",
              }}
            >
              {sessionId}
            </Typography>
          )}
        </Box>
      </Paper>

      {/* Log de eventos (opcional, para debug) */}
      {events.length > 0 && (
        <Paper
          elevation={0}
          sx={{
            p: 2,
            backgroundColor: "#FAFAFA",
            border: "1px solid #E0E0E0",
            borderRadius: "8px",
            maxHeight: "300px",
            overflowY: "auto",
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
            Log de Eventos ({events.length})
          </Typography>
          {events.slice(-10).map((event, idx) => (
            <Box
              key={idx}
              sx={{
                mb: 1,
                pb: 1,
                borderBottom: "1px solid #E8E8E8",
              }}
            >
              <Typography
                sx={{
                  fontFamily: "monospace",
                  fontSize: "11px",
                  color: "#1A535C",
                  fontWeight: 600,
                }}
              >
                {event.type}
              </Typography>
              <Typography
                sx={{
                  fontFamily: "monospace",
                  fontSize: "10px",
                  color: "#666",
                }}
              >
                {JSON.stringify(event.detail, null, 2)}
              </Typography>
            </Box>
          ))}
        </Paper>
      )}
    </Box>
  );
};

export default ToyaExecutor;
