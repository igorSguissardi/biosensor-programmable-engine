// Sessão TOYA: "Exemplo 3: Verificar se número contém dígito"
const __TOYA_SESSION_ID = 'toya_session_"Exemplo 3: Verificar se número contém dígito"_1765035918040';
(async () => {
  // Sistema de Eventos TOYA
  const toyaEventEmitter = new EventTarget();
  const sessionId = __TOYA_SESSION_ID;
  window[sessionId] = toyaEventEmitter;
  
  // Polyfill para método 'once' (EventTarget não possui nativamente)
  toyaEventEmitter.once = function(type, callback) {
    this.addEventListener(type, callback, { once: true });
  };
  
  // Helper para emitir eventos
  const emitEvent = (type, detail) => {
    const event = new CustomEvent(type, { detail: { sessionId, ...detail } });
    toyaEventEmitter.dispatchEvent(event);
    console.log(`[TOYA Event] ${type}:`, detail);
  };
  
  emitEvent('session:start', { name: '"Exemplo 3: Verificar se número contém dígito"' });
  
  let __sessionPaused = false;
  toyaEventEmitter.addEventListener('control:action', (e) => {
    if (e.detail && e.detail.action === 'pause') __sessionPaused = true;
    if (e.detail && (e.detail.action === 'start' || e.detail.action === 'resume')) __sessionPaused = false;
  });
  
  // Início da sessão "Exemplo 3: Verificar se número contém dígito"
  
  (console.log("=== Verificar Dígito em Número ==="), emitEvent('output:show', { value: "=== Verificar Dígito em Número ===" }), window.log ? window.log.push("=== Verificar Dígito em Número ===") : null);
  (console.log("Digite o número x:"), emitEvent('output:show', { value: "Digite o número x:" }), window.log ? window.log.push("Digite o número x:") : null);
  let x = 12345;
  (console.log("Digite o dígito y (0-9):"), emitEvent('output:show', { value: "Digite o dígito y (0-9):" }), window.log ? window.log.push("Digite o dígito y (0-9):") : null);
  let y = 3;
  let _toya_t0 = y < 0;
  let _toya_t1 = y > 9;
  let _toya_t2 = _toya_t0 || _toya_t1;
  if (_toya_t2) {
    (console.log("Erro: y deve ser um dígito entre 0 e 9"), emitEvent('output:show', { value: "Erro: y deve ser um dígito entre 0 e 9" }), window.log ? window.log.push("Erro: y deve ser um dígito entre 0 e 9") : null);
    return;
  }
  let encontrado = false;
  let x_abs = x;
  let _toya_t3 = x_abs < 0;
  if (_toya_t3) {
    let _toya_t4 = 0 - x_abs;
    x_abs = _toya_t4;
  }
  let _toya_t5 = x_abs > 0;
  while (_toya_t5) {
    let _toya_t6 = x_abs % 10;
    let digito_atual = _toya_t6;
    let _toya_t7 = digito_atual === y;
    if (_toya_t7) {
      encontrado = true;
      x_abs = 0;
    } else {
      let _toya_t8 = x_abs / 10;
      x_abs = _toya_t8;
    }
  }
  let _toya_t9 = x === 0;
  let _toya_t10 = y === 0;
  let _toya_t11 = _toya_t9 && _toya_t10;
  if (_toya_t11) {
    encontrado = true;
  }
  let _toya_t12 = encontrado === true;
  if (_toya_t12) {
    (console.log("O número contém o dígito"), emitEvent('output:show', { value: "O número contém o dígito" }), window.log ? window.log.push("O número contém o dígito") : null);
  } else {
    (console.log("O número NÃO contém o dígito"), emitEvent('output:show', { value: "O número NÃO contém o dígito" }), window.log ? window.log.push("O número NÃO contém o dígito") : null);
  }
  
  // Fim da sessão
  emitEvent('session:end', { name: '"Exemplo 3: Verificar se número contém dígito"' });
})();
