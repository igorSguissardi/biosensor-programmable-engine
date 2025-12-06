// Sessão TOYA: "Exemplo 7: Divisão por zero"
const __TOYA_SESSION_ID = 'toya_session_"Exemplo 7: Divisão por zero"_1765035918043';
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
  
  emitEvent('session:start', { name: '"Exemplo 7: Divisão por zero"' });
  
  let __sessionPaused = false;
  toyaEventEmitter.addEventListener('control:action', (e) => {
    if (e.detail && e.detail.action === 'pause') __sessionPaused = true;
    if (e.detail && (e.detail.action === 'start' || e.detail.action === 'resume')) __sessionPaused = false;
  });
  
  // Início da sessão "Exemplo 7: Divisão por zero"
  
  let contador = 5;
  let _toya_t0 = contador / 1;
  let x = _toya_t0;
  
  // Fim da sessão
  emitEvent('session:end', { name: '"Exemplo 7: Divisão por zero"' });
})();
