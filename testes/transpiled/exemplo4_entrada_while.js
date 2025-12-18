// Sessão TOYA: "Treino com Feedback"
const __TOYA_SESSION_ID = 'toya_session_"Treino com Feedback"_1765035918064';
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
  
  emitEvent('session:start', { name: '"Treino com Feedback"' });
  
  let __sessionPaused = false;
  toyaEventEmitter.addEventListener('control:action', (e) => {
    if (e.detail && e.detail.action === 'pause') __sessionPaused = true;
    if (e.detail && (e.detail.action === 'start' || e.detail.action === 'resume')) __sessionPaused = false;
  });
  
  // Início da sessão "Treino com Feedback"
  
  let conectado = await (async () => {
  try {
    emitEvent('glove:connecting', { device: "E32ZE" });
    if (!navigator.bluetooth) {
      emitEvent('glove:error', { error: 'Bluetooth not supported' });
      return false;
    }
    const deviceName = "E32ZE";
    const bleService = "19b10000-e8f0-537e-4f6c-d104768a1214";
    const sensorCharacteristic = "19b10001-e8f0-537e-4f6c-d104768a1214";
    const device = await navigator.bluetooth.requestDevice({
      filters: [{ name: deviceName }],
      optionalServices: [bleService]
    });
    device.addEventListener('gattserverdisconnected', () => {
      emitEvent('glove:disconnected', {});
      window.bleServer = null;
      window.sensorCharacteristic = null;
    });
    window.bleServer = await device.gatt.connect();
    const bleServiceFound = await window.bleServer.getPrimaryService(bleService);
    window.sensorCharacteristic = await bleServiceFound.getCharacteristic(sensorCharacteristic);
    window.sensorCharacteristic.addEventListener('characteristicvaluechanged', (event) => {
      const value = event.target.value;
      const decoder = new TextDecoder('utf-8');
      const decodedValue = decoder.decode(value);
      const values = decodedValue.split(' ').map(v => parseInt(v.trim()));
      if (values.length >= 5) {
        window.sensor0 = values[0];
        window.sensor1 = values[1];
        window.sensor2 = values[2];
        window.sensor3 = values[3];
        window.sensor4 = values[4];
        emitEvent('glove:data', { sensors: values });
      }
    });
    await window.sensorCharacteristic.startNotifications();
    emitEvent('glove:connected', { device: deviceName });
    return true;
  } catch (error) {
    emitEvent('glove:error', { error: error.message });
    return false;
  }
})();
  let _toya_t0 = conectado === false;
  if (_toya_t0) {
    (console.log("Erro: luva nao conectada"), emitEvent('output:show', { value: "Erro: luva nao conectada" }), window.log ? window.log.push("Erro: luva nao conectada") : null);
    return;
  }
  (console.log("Luva conectada com sucesso!"), emitEvent('output:show', { value: "Luva conectada com sucesso!" }), window.log ? window.log.push("Luva conectada com sucesso!") : null);
  let resposta = (emitEvent('input:request', {}), prompt('Digite sua entrada:'));
  (console.log("Usuario respondeu: "), emitEvent('output:show', { value: "Usuario respondeu: " }), window.log ? window.log.push("Usuario respondeu: ") : null);
  (console.log(resposta), emitEvent('output:show', { value: resposta }), window.log ? window.log.push(resposta) : null);
  let forca_alvo = 3000;
  let tentativas = 0;
  let max_tentativas = 5;
  let objetivo_atingido = false;
  (console.log("Iniciando treinamento de forca"), emitEvent('output:show', { value: "Iniciando treinamento de forca" }), window.log ? window.log.push("Iniciando treinamento de forca") : null);
  (console.log("Meta: manter forca acima de 3000 mN"), emitEvent('output:show', { value: "Meta: manter forca acima de 3000 mN" }), window.log ? window.log.push("Meta: manter forca acima de 3000 mN") : null);
  let _toya_t1 = objetivo_atingido === false;
  let _toya_t2 = tentativas < max_tentativas;
  let _toya_t3 = _toya_t1 && _toya_t2;
  while (_toya_t3) {
    let _toya_t4 = tentativas + 1;
    tentativas = _toya_t4;
    (console.log("Tentativa: "), emitEvent('output:show', { value: "Tentativa: " }), window.log ? window.log.push("Tentativa: ") : null);
    (console.log(tentativas), emitEvent('output:show', { value: tentativas }), window.log ? window.log.push(tentativas) : null);
    let forca_polegar = (() => {
  const dedoMap = {'polegar': 0, 'indicador': 1, 'medio': 2, 'anelar': 3, 'minimo': 4};
  const dedoIndex = typeof ("polegar") === 'string' ? dedoMap["polegar"] : ("polegar" - 1);
  return window['sensor' + dedoIndex] || 0;
})();
    (console.log("Forca medida: "), emitEvent('output:show', { value: "Forca medida: " }), window.log ? window.log.push("Forca medida: ") : null);
    (console.log(forca_polegar), emitEvent('output:show', { value: forca_polegar }), window.log ? window.log.push(forca_polegar) : null);
    let _toya_t5 = forca_polegar > forca_alvo;
    if (_toya_t5) {
      (console.log("Parabens! Objetivo atingido!"), emitEvent('output:show', { value: "Parabens! Objetivo atingido!" }), window.log ? window.log.push("Parabens! Objetivo atingido!") : null);
      objetivo_atingido = true;
    } else {
      (console.log("Continue tentando..."), emitEvent('output:show', { value: "Continue tentando..." }), window.log ? window.log.push("Continue tentando...") : null);
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }
  let _toya_t6 = objetivo_atingido === true;
  if (_toya_t6) {
    (console.log("Sessao concluida com sucesso!"), emitEvent('output:show', { value: "Sessao concluida com sucesso!" }), window.log ? window.log.push("Sessao concluida com sucesso!") : null);
  } else {
    (console.log("Limite de tentativas atingido"), emitEvent('output:show', { value: "Limite de tentativas atingido" }), window.log ? window.log.push("Limite de tentativas atingido") : null);
  }
  
  // Fim da sessão
  emitEvent('session:end', { name: '"Treino com Feedback"' });
})();
