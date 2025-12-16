// Sessão TOYA: "Teste Operador NAO"
(async () => {
  // Sistema de Eventos TOYA
  const toyaEventEmitter = new EventTarget();
  const sessionId = 'toya_session_"Teste Operador NAO"_' + Date.now();
  window[sessionId] = toyaEventEmitter;
  
  // Helper para emitir eventos
  const emitEvent = (type, detail) => {
    const event = new CustomEvent(type, { detail: { sessionId, ...detail } });
    toyaEventEmitter.dispatchEvent(event);
    console.log(`[TOYA Event] ${type}:`, detail);
  };
  
  emitEvent('session:start', { name: '"Teste Operador NAO"' });
  
  let __sessionPaused = false;
  toyaEventEmitter.addEventListener('control:action', (e) => {
    if (e.detail && e.detail.action === 'pause') __sessionPaused = true;
    if (e.detail && (e.detail.action === 'start' || e.detail.action === 'resume')) __sessionPaused = false;
  });
  
  // Início da sessão "Teste Operador NAO"
  
  let verdade = true;
  let mentira = false;
  (console.log("Teste 1: nao verdadeiro"), emitEvent('output:show', { value: "Teste 1: nao verdadeiro" }), window.log ? window.log.push("Teste 1: nao verdadeiro") : null);
  let _toya_t0 = !verdade;
  let resultado1 = _toya_t0;
  (console.log(resultado1), emitEvent('output:show', { value: resultado1 }), window.log ? window.log.push(resultado1) : null);
  (console.log("Teste 2: nao falso"), emitEvent('output:show', { value: "Teste 2: nao falso" }), window.log ? window.log.push("Teste 2: nao falso") : null);
  let _toya_t1 = !mentira;
  let resultado2 = _toya_t1;
  (console.log(resultado2), emitEvent('output:show', { value: resultado2 }), window.log ? window.log.push(resultado2) : null);
  let x = 10;
  (console.log("Teste 3: nao (x > 5)"), emitEvent('output:show', { value: "Teste 3: nao (x > 5)" }), window.log ? window.log.push("Teste 3: nao (x > 5)") : null);
  let _toya_t2 = x > 5;
  let _toya_t3 = !_toya_t2;
  let resultado3 = _toya_t3;
  (console.log(resultado3), emitEvent('output:show', { value: resultado3 }), window.log ? window.log.push(resultado3) : null);
  (console.log("Teste 4: nao (x < 5)"), emitEvent('output:show', { value: "Teste 4: nao (x < 5)" }), window.log ? window.log.push("Teste 4: nao (x < 5)") : null);
  let _toya_t4 = x < 5;
  let _toya_t5 = !_toya_t4;
  let resultado4 = _toya_t5;
  (console.log(resultado4), emitEvent('output:show', { value: resultado4 }), window.log ? window.log.push(resultado4) : null);
  (console.log("Teste 5: NAO (x == 10)"), emitEvent('output:show', { value: "Teste 5: NAO (x == 10)" }), window.log ? window.log.push("Teste 5: NAO (x == 10)") : null);
  let _toya_t6 = x === 10;
  let _toya_t7 = !_toya_t6;
  let resultado5 = _toya_t7;
  (console.log(resultado5), emitEvent('output:show', { value: resultado5 }), window.log ? window.log.push(resultado5) : null);
  (console.log("Teste 6: nao (x > 5) OU (x < 20)"), emitEvent('output:show', { value: "Teste 6: nao (x > 5) OU (x < 20)" }), window.log ? window.log.push("Teste 6: nao (x > 5) OU (x < 20)") : null);
  let _toya_t8 = x > 5;
  let _toya_t9 = !_toya_t8;
  let _toya_t10 = x < 20;
  let _toya_t11 = _toya_t9 || _toya_t10;
  let resultado6 = _toya_t11;
  (console.log(resultado6), emitEvent('output:show', { value: resultado6 }), window.log ? window.log.push(resultado6) : null);
  (console.log("Teste 7: (nao (x < 5)) E (x > 8)"), emitEvent('output:show', { value: "Teste 7: (nao (x < 5)) E (x > 8)" }), window.log ? window.log.push("Teste 7: (nao (x < 5)) E (x > 8)") : null);
  let _toya_t12 = x < 5;
  let _toya_t13 = !_toya_t12;
  let _toya_t14 = x > 8;
  let _toya_t15 = _toya_t13 && _toya_t14;
  let resultado7 = _toya_t15;
  (console.log(resultado7), emitEvent('output:show', { value: resultado7 }), window.log ? window.log.push(resultado7) : null);
  
  // Fim da sessão
  emitEvent('session:end', { name: '"Teste Operador NAO"' });
})();
