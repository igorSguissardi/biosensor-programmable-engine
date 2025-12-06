// Sessão TOYA: "Exemplo 1: Encontrar o menor entre três números"
const __TOYA_SESSION_ID = 'toya_session_"Exemplo 1: Encontrar o menor entre três números"_1765035918047';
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
  
  emitEvent('session:start', { name: '"Exemplo 1: Encontrar o menor entre três números"' });
  
  let __sessionPaused = false;
  toyaEventEmitter.addEventListener('control:action', (e) => {
    if (e.detail && e.detail.action === 'pause') __sessionPaused = true;
    if (e.detail && (e.detail.action === 'start' || e.detail.action === 'resume')) __sessionPaused = false;
  });
  
  // Início da sessão "Exemplo 1: Encontrar o menor entre três números"
  
  (console.log("=== Encontrar o Menor de Três Números ==="), emitEvent('output:show', { value: "=== Encontrar o Menor de Três Números ===" }), window.log ? window.log.push("=== Encontrar o Menor de Três Números ===") : null);
  (console.log("Digite o primeiro valor:"), emitEvent('output:show', { value: "Digite o primeiro valor:" }), window.log ? window.log.push("Digite o primeiro valor:") : null);
  let a = 10;
  (console.log("Digite o segundo valor:"), emitEvent('output:show', { value: "Digite o segundo valor:" }), window.log ? window.log.push("Digite o segundo valor:") : null);
  let b = 5;
  (console.log("Digite o terceiro valor:"), emitEvent('output:show', { value: "Digite o terceiro valor:" }), window.log ? window.log.push("Digite o terceiro valor:") : null);
  let c = 8;
  let menor = a;
  let _toya_t0 = b < menor;
  if (_toya_t0) {
    menor = b;
  }
  let _toya_t1 = c < menor;
  if (_toya_t1) {
    menor = c;
  }
  (console.log("O menor valor é:"), emitEvent('output:show', { value: "O menor valor é:" }), window.log ? window.log.push("O menor valor é:") : null);
  (console.log(menor), emitEvent('output:show', { value: menor }), window.log ? window.log.push(menor) : null);
  
  // Fim da sessão
  emitEvent('session:end', { name: '"Exemplo 1: Encontrar o menor entre três números"' });
})();
