// Sessão TOYA: "Carlos"
(async () => {
  // Sistema de Eventos TOYA
  const toyaEventEmitter = new EventTarget();
  const sessionId = 'toya_session_"Carlos"_' + Date.now();
  window[sessionId] = toyaEventEmitter;

  // Helper para emitir eventos
  const emitEvent = (type, detail) => {
    const event = new CustomEvent(type, { detail: { sessionId, ...detail } });
    toyaEventEmitter.dispatchEvent(event);
    console.log(`[TOYA Event] ${type}:`, detail);
  };

  emitEvent("session:start", { name: '"Carlos"' });

  let __sessionPaused = false;
  toyaEventEmitter.addEventListener("control:action", (e) => {
    if (e.detail && e.detail.action === "pause") __sessionPaused = true;
    if (
      e.detail &&
      (e.detail.action === "start" || e.detail.action === "resume")
    )
      __sessionPaused = false;
  });

  // Início da sessão "Carlos"

  let conectado = await (async () => {
    try {
      emitEvent("glove:connecting", { device: "E32ZE" });
      if (!navigator.bluetooth) {
        emitEvent("glove:error", { error: "Bluetooth not supported" });
        return false;
      }
      const deviceName = "E32ZE";
      const bleService = "19b10000-e8f0-537e-4f6c-d104768a1214";
      const sensorCharacteristic = "19b10001-e8f0-537e-4f6c-d104768a1214";
      const device = await navigator.bluetooth.requestDevice({
        filters: [{ name: deviceName }],
        optionalServices: [bleService],
      });
      device.addEventListener("gattserverdisconnected", () => {
        emitEvent("glove:disconnected", {});
        window.bleServer = null;
        window.sensorCharacteristic = null;
      });
      window.bleServer = await device.gatt.connect();
      const bleServiceFound = await window.bleServer.getPrimaryService(
        bleService
      );
      window.sensorCharacteristic = await bleServiceFound.getCharacteristic(
        sensorCharacteristic
      );
      window.sensorCharacteristic.addEventListener(
        "characteristicvaluechanged",
        (event) => {
          const value = event.target.value;
          const decoder = new TextDecoder("utf-8");
          const decodedValue = decoder.decode(value);
          const values = decodedValue.split(" ").map((v) => parseInt(v.trim()));
          if (values.length >= 5) {
            window.sensor0 = values[0];
            window.sensor1 = values[1];
            window.sensor2 = values[2];
            window.sensor3 = values[3];
            window.sensor4 = values[4];
            emitEvent("glove:data", { sensors: values });
          }
        }
      );
      await window.sensorCharacteristic.startNotifications();
      emitEvent("glove:connected", { device: deviceName });
      return true;
    } catch (error) {
      emitEvent("glove:error", { error: error.message });
      return false;
    }
  })();
  let _toya_t0 = conectado === false;
  if (_toya_t0) {
    console.log("Erro: nao foi possivel conectar a luva."),
      emitEvent("output:show", {
        value: "Erro: nao foi possivel conectar a luva.",
      }),
      window.log
        ? window.log.push("Erro: nao foi possivel conectar a luva.")
        : null;
    return;
  }
  let luva_direita = (() => {
    const luvaId = Math.floor(Math.random() * 1000);
    return luvaId;
  })();
  console.log("Luva conectada. Iniciando calibracao..."),
    emitEvent("output:show", {
      value: "Luva conectada. Iniciando calibracao...",
    }),
    window.log
      ? window.log.push("Luva conectada. Iniciando calibracao...")
      : null;
  await new Promise((resolve) => setTimeout(resolve, 2000));
  console.log("Calibracao concluida para o paciente Carlos."),
    emitEvent("output:show", {
      value: "Calibracao concluida para o paciente Carlos.",
    }),
    window.log
      ? window.log.push("Calibracao concluida para o paciente Carlos.")
      : null;
  let ex1 = (() => {
    if (!window.exercicios) window.exercicios = {};
    const exercicioId = Math.floor(Math.random() * 1000);
    const exercicio = {
      id: exercicioId,
      nome: "Pinca palmar",
      dedos: [1, 2],
      forca_alvo: null,
      repeticoes: null,
      tempo_execucao: null,
      forcas_por_dedo: {},
    };
    window.exercicios[exercicioId] = exercicio;
    emitEvent("exercise:created", {
      id: exercicioId,
      name: "Pinca palmar",
      fingers: [1, 2],
    });
    return exercicioId;
  })();
  (() => {
    const exercicio = window.exercicios[ex1];
    if (exercicio) {
      exercicio.forca_alvo = 3000;
      exercicio.repeticoes = 4;
    }
  })();
  (() => {
    const exercicio = window.exercicios[ex1];
    if (exercicio) {
      exercicio.tempo_execucao = 5000;
    }
  })();
  (() => {
    const exercicio = window.exercicios[ex1];
    if (exercicio) {
      exercicio.forcas_por_dedo[1] = { min: 2500, max: 3500 };
    }
  })();
  (() => {
    const exercicio = window.exercicios[ex1];
    if (exercicio) {
      exercicio.forcas_por_dedo[2] = { min: 2500, max: 3500 };
    }
  })();
  console.log("Iniciando EX1: Pinca palmar (4 repeticoes, alvo 3000)"),
    emitEvent("output:show", {
      value: "Iniciando EX1: Pinca palmar (4 repeticoes, alvo 3000)",
    }),
    window.log
      ? window.log.push("Iniciando EX1: Pinca palmar (4 repeticoes, alvo 3000)")
      : null;
  await (async () => {
    const exercicio = window.exercicios[ex1];
    if (!exercicio) {
      console.error("Exercício não encontrado:", ex1);
      return;
    }

    // Garantir valores padrão
    const repeticoes = exercicio.repeticoes || 1;
    const tempoExecucao = exercicio.tempo_execucao || 5000;

    console.log(
      "[TOYA DEBUG] Iniciando exercício:",
      exercicio.nome,
      "repeticoes:",
      repeticoes,
      "tempo:",
      tempoExecucao
    );

    emitEvent("exercise:start", {
      id: exercicio.id,
      name: exercicio.nome,
      repetitions: repeticoes,
    });

    for (let rep = 1; rep <= repeticoes; rep++) {
      console.log("[TOYA DEBUG] Iniciando repetição", rep, "de", repeticoes);
      emitEvent("exercise:repetition:start", {
        id: exercicio.id,
        repetition: rep,
        total: repeticoes,
      });
      let __gerador_tempoExercicio = 0;

      while (__gerador_tempoExercicio < tempoExecucao) {
        // Verificar sinal de pausa/stop
        while (__sessionPaused) {
          await new Promise((resolve) => setTimeout(resolve, 100));
        }

        let forcas = [];
        let sucesso = true;
        for (const dedo of exercicio.dedos) {
          const dedoMap = {
            polegar: 0,
            indicador: 1,
            medio: 2,
            anelar: 3,
            minimo: 4,
          };
          const dedoIndex = typeof dedo === "string" ? dedoMap[dedo] : dedo - 1;
          const forca = window["sensor" + dedoIndex] || 0;
          forcas.push(forca);
          const config = exercicio.forcas_por_dedo[dedo];
          if (config) {
            if (forca < config.min || forca > config.max) {
              sucesso = false;
            }
          } else {
            if (forca < exercicio.forca_alvo * 0.8) {
              sucesso = false;
            }
          }
        }
        const forcaMedia = Math.round(
          forcas.reduce((a, b) => a + b, 0) / forcas.length
        );
        const status = sucesso ? "SUCESSO" : "ABAIXO DO ALVO";
        console.log(
          `${exercicio.nome} - Rep ${rep}/${repeticoes}: força média ${forcaMedia} (${status})`
        );
        emitEvent("exercise:progress", {
          id: exercicio.id,
          repetition: rep,
          time: __gerador_tempoExercicio,
          forces: forcas,
          averageForce: forcaMedia,
          success: sucesso,
          status: status,
        });
        __gerador_tempoExercicio += 100;
        await new Promise((resolve) => setTimeout(resolve, 100));
      }

      console.log("[TOYA DEBUG] Repetição", rep, "concluída");
      emitEvent("exercise:repetition:end", {
        id: exercicio.id,
        repetition: rep,
      });

      if (rep < repeticoes) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }

    console.log("[TOYA DEBUG] Exercício concluído:", exercicio.nome);
    emitEvent("exercise:end", { id: exercicio.id, name: exercicio.nome });
  })();
  console.log("EX1 concluido."),
    emitEvent("output:show", { value: "EX1 concluido." }),
    window.log ? window.log.push("EX1 concluido.") : null;
  let ex2 = (() => {
    if (!window.exercicios) window.exercicios = {};
    const exercicioId = Math.floor(Math.random() * 1000);
    const exercicio = {
      id: exercicioId,
      nome: "Pinca palmar 2",
      dedos: [1, 2],
      forca_alvo: null,
      repeticoes: null,
      tempo_execucao: null,
      forcas_por_dedo: {},
    };
    window.exercicios[exercicioId] = exercicio;
    emitEvent("exercise:created", {
      id: exercicioId,
      name: "Pinca palmar 2",
      fingers: [1, 2],
    });
    return exercicioId;
  })();
  (() => {
    const exercicio = window.exercicios[ex2];
    if (exercicio) {
      exercicio.forca_alvo = 3000;
      exercicio.repeticoes = 4;
    }
  })();
  (() => {
    const exercicio = window.exercicios[ex2];
    if (exercicio) {
      exercicio.tempo_execucao = 5000;
    }
  })();
  (() => {
    const exercicio = window.exercicios[ex2];
    if (exercicio) {
      exercicio.forcas_por_dedo[1] = { min: 2500, max: 3500 };
    }
  })();
  (() => {
    const exercicio = window.exercicios[ex2];
    if (exercicio) {
      exercicio.forcas_por_dedo[2] = { min: 2500, max: 3500 };
    }
  })();
  console.log("Iniciando EX1: Pinca palmar (4 repeticoes, alvo 3000)"),
    emitEvent("output:show", {
      value: "Iniciando EX1: Pinca palmar (4 repeticoes, alvo 3000)",
    }),
    window.log
      ? window.log.push("Iniciando EX1: Pinca palmar (4 repeticoes, alvo 3000)")
      : null;
  await (async () => {
    const exercicio = window.exercicios[ex2];
    if (!exercicio) {
      console.error("Exercício não encontrado:", ex2);
      return;
    }

    // Garantir valores padrão
    const repeticoes = exercicio.repeticoes || 1;
    const tempoExecucao = exercicio.tempo_execucao || 5000;

    console.log(
      "[TOYA DEBUG] Iniciando exercício:",
      exercicio.nome,
      "repeticoes:",
      repeticoes,
      "tempo:",
      tempoExecucao
    );

    emitEvent("exercise:start", {
      id: exercicio.id,
      name: exercicio.nome,
      repetitions: repeticoes,
    });

    for (let rep = 1; rep <= repeticoes; rep++) {
      console.log("[TOYA DEBUG] Iniciando repetição", rep, "de", repeticoes);
      emitEvent("exercise:repetition:start", {
        id: exercicio.id,
        repetition: rep,
        total: repeticoes,
      });
      let __gerador_tempoExercicio = 0;

      while (__gerador_tempoExercicio < tempoExecucao) {
        // Verificar sinal de pausa/stop
        while (__sessionPaused) {
          await new Promise((resolve) => setTimeout(resolve, 100));
        }

        let forcas = [];
        let sucesso = true;
        for (const dedo of exercicio.dedos) {
          const dedoMap = {
            polegar: 0,
            indicador: 1,
            medio: 2,
            anelar: 3,
            minimo: 4,
          };
          const dedoIndex = typeof dedo === "string" ? dedoMap[dedo] : dedo - 1;
          const forca = window["sensor" + dedoIndex] || 0;
          forcas.push(forca);
          const config = exercicio.forcas_por_dedo[dedo];
          if (config) {
            if (forca < config.min || forca > config.max) {
              sucesso = false;
            }
          } else {
            if (forca < exercicio.forca_alvo * 0.8) {
              sucesso = false;
            }
          }
        }
        const forcaMedia = Math.round(
          forcas.reduce((a, b) => a + b, 0) / forcas.length
        );
        const status = sucesso ? "SUCESSO" : "ABAIXO DO ALVO";
        console.log(
          `${exercicio.nome} - Rep ${rep}/${repeticoes}: força média ${forcaMedia} (${status})`
        );
        emitEvent("exercise:progress", {
          id: exercicio.id,
          repetition: rep,
          time: __gerador_tempoExercicio,
          forces: forcas,
          averageForce: forcaMedia,
          success: sucesso,
          status: status,
        });
        __gerador_tempoExercicio += 100;
        await new Promise((resolve) => setTimeout(resolve, 100));
      }

      console.log("[TOYA DEBUG] Repetição", rep, "concluída");
      emitEvent("exercise:repetition:end", {
        id: exercicio.id,
        repetition: rep,
      });

      if (rep < repeticoes) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }

    console.log("[TOYA DEBUG] Exercício concluído:", exercicio.nome);
    emitEvent("exercise:end", { id: exercicio.id, name: exercicio.nome });
  })();
  console.log("EX2 concluido."),
    emitEvent("output:show", { value: "EX2 concluido." }),
    window.log ? window.log.push("EX2 concluido.") : null;
  console.log("Sessao finalizada para o paciente Carlos."),
    emitEvent("output:show", {
      value: "Sessao finalizada para o paciente Carlos.",
    }),
    window.log
      ? window.log.push("Sessao finalizada para o paciente Carlos.")
      : null;

  // Fim da sessão
  emitEvent("session:end", { name: '"Carlos"' });
})();
