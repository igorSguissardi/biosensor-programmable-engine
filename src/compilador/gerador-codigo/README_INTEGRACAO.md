# Guia Completo de Integração - Código TOYA Gerado para Electron

## 📋 Sumário

- [Visão Geral](#visão-geral)
- [Arquitetura do Sistema de Eventos](#arquitetura-do-sistema-de-eventos)
- [Eventos Disponíveis](#eventos-disponíveis)
- [Integração com Electron](#integração-com-electron)
- [Exemplos de Uso](#exemplos-de-uso)
- [Comunicação IPC](#comunicação-ipc)
- [Tratamento de Erros](#tratamento-de-erros)
- [Boas Práticas](#boas-práticas)

---

## 🎯 Visão Geral

O gerador de código TOYA transpila código `.to` para JavaScript executável que implementa um **sistema de eventos baseado em EventTarget**. Isso facilita a integração com aplicações Electron, permitindo que a UI reaja em tempo real ao que acontece durante a execução do código TOYA.

### Características Principais

- ✅ **EventEmitter Global**: Cada sessão TOYA cria um `EventTarget` único acessível via `window[sessionId]`
- ✅ **Rastreamento de Sessão**: Cada evento carrega o `sessionId` para correlação
- ✅ **Eventos Granulares**: Eventos para cada ação importante (input, output, exercícios, sensores)
- ✅ **Compatibilidade Electron**: Funciona nativamente com IPC do Electron
- ✅ **Logs Automáticos**: Todos os eventos são automaticamente logados no console

---

## 🏗️ Arquitetura do Sistema de Eventos

### Estrutura do Código Gerado

```javascript
// Cada sessão TOYA gera este padrão:
(async () => {
  // 1. Sistema de Eventos TOYA
  const toyaEventEmitter = new EventTarget();
  const sessionId = "toya_session_NomeDaSessao_" + Date.now();
  window[sessionId] = toyaEventEmitter;

  // 2. Helper para emitir eventos
  const emitEvent = (type, detail) => {
    const event = new CustomEvent(type, { detail: { sessionId, ...detail } });
    toyaEventEmitter.dispatchEvent(event);
    console.log(`[TOYA Event] ${type}:`, detail);
  };

  // 3. Eventos de ciclo de vida
  emitEvent("session:start", { name: "NomeDaSessao" });

  // ... código da sessão ...

  emitEvent("session:end", { name: "NomeDaSessao" });
})();
```

### Fluxo de Eventos

```
Início da Sessão
    ↓
session:start
    ↓
[Execução do Código]
    ↓
output:show / input:request / glove:* / exercise:*
    ↓
session:end
    ↓
Fim da Sessão
```

---

## 📢 Eventos Disponíveis

### 1. Eventos de Sessão

#### `session:start`

Emitido quando uma sessão TOYA inicia.

```javascript
{
  sessionId: "toya_session_MinhaSessiono_1701234567890",
  name: "MinhaSessiono"
}
```

#### `session:end`

Emitido quando uma sessão TOYA termina.

```javascript
{
  sessionId: "toya_session_MinhaSessiono_1701234567890",
  name: "MinhaSessiono"
}
```

---

### 2. Eventos de I/O

#### `output:show`

Emitido quando `mostrar()` é chamado.

```javascript
{
  sessionId: "toya_session_...",
  value: "Texto exibido" // ou número, variável, etc.
}
```

#### `input:request`

Emitido quando `entrada()` é chamado (antes do prompt).

```javascript
{
  sessionId: "toya_session_...";
}
```

---

### 3. Eventos de Luva/Sensores

#### `glove:connecting`

Emitido ao iniciar conexão BLE.

```javascript
{
  sessionId: "toya_session_...",
  device: "E32ZE"
}
```

#### `glove:connected`

Emitido quando a luva conecta com sucesso.

```javascript
{
  sessionId: "toya_session_...",
  device: "E32ZE"
}
```

#### `glove:disconnected`

Emitido quando a luva desconecta.

```javascript
{
  sessionId: "toya_session_...";
}
```

#### `glove:data`

Emitido a cada leitura de dados dos sensores (tempo real).

```javascript
{
  sessionId: "toya_session_...",
  sensors: [120, 85, 95, 110, 75] // Valores dos 5 sensores
}
```

#### `glove:error`

Emitido em caso de erro na conexão BLE.

```javascript
{
  sessionId: "toya_session_...",
  error: "Bluetooth not supported" // ou mensagem de erro
}
```

---

### 4. Eventos de Exercícios

#### `exercise:created`

Emitido quando um exercício é criado.

```javascript
{
  sessionId: "toya_session_...",
  id: 123,
  name: "Flexao de Dedos",
  fingers: ["polegar", "indicador"]
}
```

#### `exercise:start`

Emitido quando um exercício começa a ser executado.

```javascript
{
  sessionId: "toya_session_...",
  id: 123,
  name: "Flexao de Dedos",
  repetitions: 10
}
```

#### `exercise:repetition:start`

Emitido no início de cada repetição.

```javascript
{
  sessionId: "toya_session_...",
  id: 123,
  repetition: 1,
  total: 10
}
```

#### `exercise:progress`

Emitido a cada 100ms durante a execução (tempo real).

```javascript
{
  sessionId: "toya_session_...",
  id: 123,
  repetition: 1,
  time: 500, // ms decorridos na repetição
  forces: [120, 85, 95], // Forças de cada dedo
  averageForce: 100,
  success: true, // true se dentro dos parâmetros
  status: "SUCESSO" // ou "ABAIXO DO ALVO"
}
```

#### `exercise:repetition:end`

Emitido ao fim de cada repetição.

```javascript
{
  sessionId: "toya_session_...",
  id: 123,
  repetition: 1
}
```

#### `exercise:end`

Emitido quando o exercício completo termina.

```javascript
{
  sessionId: "toya_session_...",
  id: 123,
  name: "Flexao de Dedos"
}
```

---

## 🖥️ Integração com Electron

### Estrutura Recomendada

```
seu-app-electron/
├── src/
│   ├── main/           # Main Process
│   │   └── index.ts
│   ├── preload/        # Preload Scripts
│   │   └── index.ts
│   └── renderer/       # Renderer Process (UI)
│       ├── index.html
│       └── app.tsx
└── toya-output/        # Código JS gerado
    └── sessao.js
```

---

### 1. Configuração do Main Process

```typescript
// src/main/index.ts
import { app, BrowserWindow, ipcMain } from "electron";
import * as path from "path";
import * as fs from "fs";

let mainWindow: BrowserWindow | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, "../preload/index.js"),
      // Importante para Web Bluetooth API
      enableBlinkFeatures: "WebBluetooth",
    },
  });

  mainWindow.loadFile(path.join(__dirname, "../renderer/index.html"));
}

// Handler para carregar código TOYA
ipcMain.handle("load-toya-code", async (event, filePath: string) => {
  try {
    const code = fs.readFileSync(filePath, "utf-8");
    return { success: true, code };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Handler para salvar logs
ipcMain.handle(
  "save-session-log",
  async (event, sessionId: string, logs: any[]) => {
    const logPath = path.join(
      app.getPath("userData"),
      "logs",
      `${sessionId}.json`
    );
    fs.mkdirSync(path.dirname(logPath), { recursive: true });
    fs.writeFileSync(logPath, JSON.stringify(logs, null, 2));
    return { success: true, path: logPath };
  }
);

app.whenReady().then(createWindow);
```

---

### 2. Configuração do Preload Script

```typescript
// src/preload/index.ts
import { contextBridge, ipcRenderer } from "electron";

// Expõe APIs seguras para o renderer
contextBridge.exposeInMainWorld("electronAPI", {
  // Carrega código TOYA compilado
  loadToyaCode: (filePath: string) =>
    ipcRenderer.invoke("load-toya-code", filePath),

  // Salva logs da sessão
  saveSessionLog: (sessionId: string, logs: any[]) =>
    ipcRenderer.invoke("save-session-log", sessionId, logs),
});

// Type definitions para TypeScript
declare global {
  interface Window {
    electronAPI: {
      loadToyaCode: (
        filePath: string
      ) => Promise<{ success: boolean; code?: string; error?: string }>;
      saveSessionLog: (
        sessionId: string,
        logs: any[]
      ) => Promise<{ success: boolean; path?: string }>;
    };
  }
}
```

---

### 3. Implementação no Renderer Process

#### Método 1: Execução Direta (React/TypeScript)

```typescript
// src/renderer/ToyaExecutor.tsx
import React, { useEffect, useState, useRef } from "react";

interface ToyaEvent {
  type: string;
  timestamp: number;
  detail: any;
}

export const ToyaExecutor: React.FC<{ codeFilePath: string }> = ({
  codeFilePath,
}) => {
  const [events, setEvents] = useState<ToyaEvent[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const eventEmitterRef = useRef<EventTarget | null>(null);

  // Carrega e executa código TOYA
  const executeCode = async () => {
    const result = await window.electronAPI.loadToyaCode(codeFilePath);

    if (!result.success) {
      console.error("Erro ao carregar código:", result.error);
      return;
    }

    // Injeta o código no contexto atual
    const script = document.createElement("script");
    script.textContent = result.code;

    // Aguarda o script definir o sessionId
    script.onload = () => {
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
    };

    document.body.appendChild(script);
  };

  // Configura listeners para todos os eventos TOYA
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
      emitter.addEventListener(type, (event: CustomEvent) => {
        const toyaEvent: ToyaEvent = {
          type,
          timestamp: Date.now(),
          detail: event.detail,
        };

        setEvents((prev) => [...prev, toyaEvent]);

        // Processa eventos específicos
        handleSpecificEvent(toyaEvent);
      });
    });
  };

  // Handler para eventos específicos
  const handleSpecificEvent = (event: ToyaEvent) => {
    switch (event.type) {
      case "output:show":
        console.log("[Output]:", event.detail.value);
        break;

      case "glove:data":
        // Atualiza UI com dados dos sensores
        updateSensorVisualization(event.detail.sensors);
        break;

      case "exercise:progress":
        // Atualiza barra de progresso
        updateExerciseProgress(event.detail);
        break;

      case "session:end":
        // Salva logs ao fim da sessão
        if (sessionId) {
          window.electronAPI.saveSessionLog(sessionId, events);
        }
        break;
    }
  };

  const updateSensorVisualization = (sensors: number[]) => {
    // Implementar visualização de sensores
  };

  const updateExerciseProgress = (progress: any) => {
    // Implementar barra de progresso
  };

  useEffect(() => {
    executeCode();
  }, [codeFilePath]);

  return (
    <div className="toya-executor">
      <h2>Execução TOYA</h2>
      <div className="events-log">
        {events.map((event, idx) => (
          <div key={idx} className="event-item">
            <strong>{event.type}</strong>: {JSON.stringify(event.detail)}
          </div>
        ))}
      </div>
    </div>
  );
};
```

#### Método 2: Web Worker (Execução Isolada)

```typescript
// src/renderer/workers/toya-worker.ts
self.onmessage = (e: MessageEvent) => {
  const { code } = e.data;

  // Executa código TOYA no worker
  eval(code);

  // Redireciona eventos do worker para o main thread
  // (Requer adaptação do código gerado)
};

// src/renderer/ToyaExecutor.tsx
const worker = new Worker(new URL("./workers/toya-worker.ts", import.meta.url));

worker.onmessage = (e: MessageEvent) => {
  const { type, detail } = e.data;
  // Processa eventos
};

worker.postMessage({ code: toyaCode });
```

---

### 4. Componente de Visualização de Sensores

```typescript
// src/renderer/components/SensorMonitor.tsx
import React, { useEffect, useState } from "react";

interface SensorData {
  polegar: number;
  indicador: number;
  medio: number;
  anelar: number;
  minimo: number;
}

export const SensorMonitor: React.FC<{ sessionId: string }> = ({
  sessionId,
}) => {
  const [sensorData, setSensorData] = useState<SensorData>({
    polegar: 0,
    indicador: 0,
    medio: 0,
    anelar: 0,
    minimo: 0,
  });

  useEffect(() => {
    const emitter = (window as any)[sessionId];
    if (!emitter) return;

    const handleGloveData = (event: CustomEvent) => {
      const sensors = event.detail.sensors;
      setSensorData({
        polegar: sensors[0],
        indicador: sensors[1],
        medio: sensors[2],
        anelar: sensors[3],
        minimo: sensors[4],
      });
    };

    emitter.addEventListener("glove:data", handleGloveData);

    return () => {
      emitter.removeEventListener("glove:data", handleGloveData);
    };
  }, [sessionId]);

  const getSensorBarColor = (value: number) => {
    if (value < 50) return "#4CAF50"; // Verde
    if (value < 100) return "#FFC107"; // Amarelo
    return "#F44336"; // Vermelho
  };

  const renderSensorBar = (name: string, value: number) => (
    <div className="sensor-item">
      <span className="sensor-name">{name}</span>
      <div className="sensor-bar-container">
        <div
          className="sensor-bar"
          style={{
            width: `${(value / 255) * 100}%`,
            backgroundColor: getSensorBarColor(value),
          }}
        />
      </div>
      <span className="sensor-value">{value}</span>
    </div>
  );

  return (
    <div className="sensor-monitor">
      <h3>Monitor de Sensores</h3>
      {renderSensorBar("Polegar", sensorData.polegar)}
      {renderSensorBar("Indicador", sensorData.indicador)}
      {renderSensorBar("Médio", sensorData.medio)}
      {renderSensorBar("Anelar", sensorData.anelar)}
      {renderSensorBar("Mínimo", sensorData.minimo)}
    </div>
  );
};
```

---

### 5. Componente de Progresso de Exercício

```typescript
// src/renderer/components/ExerciseProgress.tsx
import React, { useEffect, useState } from "react";

interface ExerciseState {
  active: boolean;
  name: string;
  currentRep: number;
  totalReps: number;
  averageForce: number;
  status: string;
}

export const ExerciseProgress: React.FC<{ sessionId: string }> = ({
  sessionId,
}) => {
  const [exercise, setExercise] = useState<ExerciseState>({
    active: false,
    name: "",
    currentRep: 0,
    totalReps: 0,
    averageForce: 0,
    status: "",
  });

  useEffect(() => {
    const emitter = (window as any)[sessionId];
    if (!emitter) return;

    const handleExerciseStart = (event: CustomEvent) => {
      setExercise({
        active: true,
        name: event.detail.name,
        currentRep: 1,
        totalReps: event.detail.repetitions,
        averageForce: 0,
        status: "",
      });
    };

    const handleProgress = (event: CustomEvent) => {
      setExercise((prev) => ({
        ...prev,
        currentRep: event.detail.repetition,
        averageForce: event.detail.averageForce,
        status: event.detail.status,
      }));
    };

    const handleExerciseEnd = () => {
      setExercise((prev) => ({ ...prev, active: false }));
    };

    emitter.addEventListener("exercise:start", handleExerciseStart);
    emitter.addEventListener("exercise:progress", handleProgress);
    emitter.addEventListener("exercise:end", handleExerciseEnd);

    return () => {
      emitter.removeEventListener("exercise:start", handleExerciseStart);
      emitter.removeEventListener("exercise:progress", handleProgress);
      emitter.removeEventListener("exercise:end", handleExerciseEnd);
    };
  }, [sessionId]);

  if (!exercise.active) return null;

  const progress = (exercise.currentRep / exercise.totalReps) * 100;

  return (
    <div className="exercise-progress">
      <h3>{exercise.name}</h3>
      <div className="progress-info">
        <span>
          Repetição: {exercise.currentRep}/{exercise.totalReps}
        </span>
        <span>Força Média: {exercise.averageForce}</span>
        <span className={exercise.status === "SUCESSO" ? "success" : "warning"}>
          {exercise.status}
        </span>
      </div>
      <div className="progress-bar-container">
        <div className="progress-bar" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
};
```

---

## 🔄 Comunicação IPC (Main ↔ Renderer)

### Enviar Eventos do Renderer para Main

```typescript
// Renderer Process
const emitter = (window as any)[sessionId];

emitter.addEventListener("exercise:end", async (event: CustomEvent) => {
  // Envia dados do exercício para o Main Process processar/salvar
  await window.electronAPI.sendExerciseData(event.detail);
});
```

```typescript
// Main Process
ipcMain.handle("send-exercise-data", async (event, data) => {
  // Processa dados do exercício (salva em DB, gera relatório, etc.)
  console.log("Exercício finalizado:", data);
  return { success: true };
});
```

---

## 🛡️ Tratamento de Erros

### 1. Capturar Erros de Execução

```typescript
const executeCodeSafely = async (code: string) => {
  try {
    const script = document.createElement("script");
    script.textContent = code;

    script.onerror = (error) => {
      console.error("Erro ao executar código TOYA:", error);
      // Notificar usuário
    };

    document.body.appendChild(script);
  } catch (error) {
    console.error("Erro fatal:", error);
  }
};
```

### 2. Monitorar Erros de Bluetooth

```typescript
emitter.addEventListener("glove:error", (event: CustomEvent) => {
  const { error } = event.detail;

  switch (error) {
    case "Bluetooth not supported":
      alert("Seu navegador não suporta Web Bluetooth API");
      break;
    default:
      alert(`Erro ao conectar luva: ${error}`);
  }
});
```

---

## ✅ Boas Práticas

### 1. Limpar Event Listeners

```typescript
useEffect(() => {
  const emitter = (window as any)[sessionId];
  const handlers = {};

  // Setup
  eventTypes.forEach((type) => {
    const handler = (e: CustomEvent) => handleEvent(type, e);
    handlers[type] = handler;
    emitter.addEventListener(type, handler);
  });

  // Cleanup
  return () => {
    eventTypes.forEach((type) => {
      emitter.removeEventListener(type, handlers[type]);
    });
  };
}, [sessionId]);
```

### 2. Debounce de Eventos de Alta Frequência

```typescript
import { debounce } from "lodash";

const handleGloveData = debounce((event: CustomEvent) => {
  updateSensorVisualization(event.detail.sensors);
}, 50); // Atualiza no máximo a cada 50ms

emitter.addEventListener("glove:data", handleGloveData);
```

### 3. Persistir Estado da Sessão

```typescript
// Salvar estado periodicamente
const saveState = async () => {
  const state = {
    sessionId,
    events: events.slice(-100), // Últimos 100 eventos
    timestamp: Date.now(),
  };

  await window.electronAPI.saveSessionState(state);
};

// Executar a cada 5 segundos
useEffect(() => {
  const interval = setInterval(saveState, 5000);
  return () => clearInterval(interval);
}, [events]);
```

### 4. Validar Integridade do Código

```typescript
const validateToyaCode = (code: string): boolean => {
  // Verifica se contém estruturas essenciais
  const hasEventEmitter = code.includes("toyaEventEmitter");
  const hasSessionId = code.includes("sessionId");
  const hasEmitEvent = code.includes("emitEvent");

  return hasEventEmitter && hasSessionId && hasEmitEvent;
};
```

---

## 🎨 Exemplo Completo de Aplicação

```typescript
// App.tsx - Aplicação completa
import React, { useState } from "react";
import { ToyaExecutor } from "./components/ToyaExecutor";
import { SensorMonitor } from "./components/SensorMonitor";
import { ExerciseProgress } from "./components/ExerciseProgress";

export const App: React.FC = () => {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [codeFilePath, setCodeFilePath] = useState<string>("");

  const handleLoadCode = async () => {
    // Abre diálogo para selecionar arquivo .js gerado
    const path = await window.electronAPI.selectFile();
    setCodeFilePath(path);
  };

  return (
    <div className="app">
      <header>
        <h1>TOYA Executor</h1>
        <button onClick={handleLoadCode}>Carregar Código TOYA</button>
      </header>

      <main>
        <div className="left-panel">
          {codeFilePath && (
            <ToyaExecutor
              codeFilePath={codeFilePath}
              onSessionStart={setSessionId}
            />
          )}
        </div>

        <div className="right-panel">
          {sessionId && (
            <>
              <SensorMonitor sessionId={sessionId} />
              <ExerciseProgress sessionId={sessionId} />
            </>
          )}
        </div>
      </main>
    </div>
  );
};
```

---

## 📊 Diagrama de Arquitetura

```
┌─────────────────────────────────────────────────────────┐
│                    Main Process                         │
│  - Gerencia janelas                                     │
│  - IPC Handlers (load code, save logs)                  │
│  - Acesso ao sistema de arquivos                        │
└────────────────┬────────────────────────────────────────┘
                 │ IPC
                 ↓
┌─────────────────────────────────────────────────────────┐
│                  Preload Script                         │
│  - contextBridge.exposeInMainWorld                      │
│  - APIs seguras para o renderer                         │
└────────────────┬────────────────────────────────────────┘
                 │
                 ↓
┌─────────────────────────────────────────────────────────┐
│                 Renderer Process                        │
│                                                          │
│  ┌──────────────────────────────────────────────┐      │
│  │  Código TOYA Gerado (injected)               │      │
│  │  - toyaEventEmitter (EventTarget)            │      │
│  │  - emitEvent(type, detail)                   │      │
│  │  - window[sessionId] = toyaEventEmitter      │      │
│  └──────────────┬───────────────────────────────┘      │
│                 │ eventos                               │
│                 ↓                                        │
│  ┌──────────────────────────────────────────────┐      │
│  │  Componentes React                           │      │
│  │  - ToyaExecutor (orquestrador)               │      │
│  │  - SensorMonitor (visualização)              │      │
│  │  - ExerciseProgress (progresso)              │      │
│  └──────────────────────────────────────────────┘      │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

---

## 🚀 Checklist de Integração

- [ ] Configurar `enableBlinkFeatures: 'WebBluetooth'` no BrowserWindow
- [ ] Implementar preload script com `contextBridge`
- [ ] Criar componente ToyaExecutor
- [ ] Configurar listeners para eventos essenciais
- [ ] Implementar visualização de sensores (se usar luva)
- [ ] Implementar feedback de progresso de exercícios
- [ ] Adicionar tratamento de erros BLE
- [ ] Implementar salvamento de logs/estado
- [ ] Testar cleanup de event listeners
- [ ] Validar performance com eventos de alta frequência

---

## 📝 Notas Finais

- **Performance**: Eventos `glove:data` e `exercise:progress` são de alta frequência (10-100ms). Use debounce/throttle.
- **Segurança**: Sempre use `contextIsolation: true` e `nodeIntegration: false`.
- **Bluetooth**: Web Bluetooth API requer HTTPS em produção (não afeta Electron em desenvolvimento).
- **Debugging**: Use `console.log` automático dos eventos para debug fácil.

---

## 🆘 Suporte

Para dúvidas ou problemas, consulte:

- Documentação do Electron: https://www.electronjs.org/docs
- Web Bluetooth API: https://developer.mozilla.org/en-US/docs/Web/API/Web_Bluetooth_API
- EventTarget API: https://developer.mozilla.org/en-US/docs/Web/API/EventTarget
