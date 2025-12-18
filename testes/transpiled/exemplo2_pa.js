// Sessão TOYA: "Exemplo 2: Soma de Progressão Aritmética"
const __TOYA_SESSION_ID = 'toya_session_"Exemplo 2: Soma de Progressão Aritmética"_1765035918060';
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
  
  emitEvent('session:start', { name: '"Exemplo 2: Soma de Progressão Aritmética"' });
  
  let __sessionPaused = false;
  toyaEventEmitter.addEventListener('control:action', (e) => {
    if (e.detail && e.detail.action === 'pause') __sessionPaused = true;
    if (e.detail && (e.detail.action === 'start' || e.detail.action === 'resume')) __sessionPaused = false;
  });
  
  // Início da sessão "Exemplo 2: Soma de Progressão Aritmética"
  
  (console.log("=== Cálculo da Soma de PA ==="), emitEvent('output:show', { value: "=== Cálculo da Soma de PA ===" }), window.log ? window.log.push("=== Cálculo da Soma de PA ===") : null);
  (console.log("Digite o primeiro termo (a1):"), emitEvent('output:show', { value: "Digite o primeiro termo (a1):" }), window.log ? window.log.push("Digite o primeiro termo (a1):") : null);
  let a1 = 2;
  (console.log("Digite a razão (r):"), emitEvent('output:show', { value: "Digite a razão (r):" }), window.log ? window.log.push("Digite a razão (r):") : null);
  let r = 3;
  (console.log("Digite a quantidade de termos (n):"), emitEvent('output:show', { value: "Digite a quantidade de termos (n):" }), window.log ? window.log.push("Digite a quantidade de termos (n):") : null);
  let n = 5;
  let soma = 0;
  let termo_atual = a1;
  let contador = 0;
  for (let _i0 = 0; _i0 < 5; _i0++) {
    let _toya_t1 = soma + termo_atual;
    soma = _toya_t1;
    let _toya_t2 = termo_atual + r;
    termo_atual = _toya_t2;
    let _toya_t3 = contador + 1;
    contador = _toya_t3;
  }
  (console.log("A soma da PA é:"), emitEvent('output:show', { value: "A soma da PA é:" }), window.log ? window.log.push("A soma da PA é:") : null);
  (console.log(soma), emitEvent('output:show', { value: soma }), window.log ? window.log.push(soma) : null);
  
  // Fim da sessão
  emitEvent('session:end', { name: '"Exemplo 2: Soma de Progressão Aritmética"' });
})();
