// ============================================================================
// Código JavaScript transpilado do TOYA
// ============================================================================

async function conectar_luva() {
try {
console.log('Tentando conectar à luva...');
const conectado = true;
if (conectado) {
console.log('Luva conectada com sucesso!');
return true;
} else {
console.log('Falha ao conectar à luva');
return false;
}
} catch (error) {
console.error('Erro ao conectar luva:', error);
return false;
}
}

function adicionar_luva(nome, mao) {
const luvaId = Math.floor(Math.random() * 1000);
console.log(`Luva "${nome}" (${mao}) registrada com ID: ${luvaId}`);
return luvaId;
}

async function calibrar_luva() {
console.log('Iniciando calibração da luva...');
await new Promise(resolve => setTimeout(resolve, 2000));
console.log('Calibração concluída!');
}

window.exercicios = {};

function criar_exercicio(nome, ...dedos) {
const exercicioId = Math.floor(Math.random() * 1000);
const exercicio = {
id: exercicioId,
nome: nome,
dedos: dedos,
forca_alvo: null,
repeticoes: null,
tempo_execucao: null,
forcas_por_dedo: {}
};
window.exercicios[exercicioId] = exercicio;
console.log(`Exercício "${nome}" criado com ID: ${exercicioId}`);
return exercicioId;
}

function configurar_exercicio_forca(exercicioId, forcaAlvo, repeticoes) {
const exercicio = window.exercicios[exercicioId];
if (exercicio) {
exercicio.forca_alvo = forcaAlvo;
exercicio.repeticoes = repeticoes;
console.log(`Exercício ${exercicioId}: força alvo=${forcaAlvo}, repetições=${repeticoes}`);
} else {
console.error(`Exercício ${exercicioId} não encontrado`);
}
}

function configurar_exercicio_tempo(exercicioId, tempoMs) {
const exercicio = window.exercicios[exercicioId];
if (exercicio) {
exercicio.tempo_execucao = tempoMs;
console.log(`Exercício ${exercicioId}: tempo de execução=${tempoMs}ms`);
} else {
console.error(`Exercício ${exercicioId} não encontrado`);
}
}

function configurar_forca_alvo(exercicioId, dedo, minForca, maxForca) {
const exercicio = window.exercicios[exercicioId];
if (exercicio) {
exercicio.forcas_por_dedo[dedo] = { min: minForca, max: maxForca };
console.log(`Exercício ${exercicioId}, dedo ${dedo}: força entre ${minForca} e ${maxForca}`);
} else {
console.error(`Exercício ${exercicioId} não encontrado`);
}
}

function ler_forca(dedo) {
const dedoMap = {'polegar': 1, 'indicador': 2, 'medio': 3, 'anelar': 4, 'minimo': 5};
const dedoIndex = typeof dedo === 'string' ? dedoMap[dedo] : dedo;
const forca = Math.floor(Math.random() * 5000);
console.log(`Força do dedo ${dedoIndex}: ${forca} mN`);
return forca;
}

async function executar_exercicio(exercicioId) {
const exercicio = window.exercicios[exercicioId];
if (!exercicio) {
console.error(`Exercício ${exercicioId} não encontrado`);
return;
}
console.log(`\n=== Iniciando exercício: ${exercicio.nome} ===`);
console.log(`Repetições: ${exercicio.repeticoes}`);
console.log(`Força alvo: ${exercicio.forca_alvo} mN`);
console.log(`Dedos envolvidos: ${exercicio.dedos.join(", ")}`);
for (let rep = 1; rep <= exercicio.repeticoes; rep++) {
console.log(`\n--- Repetição ${rep}/${exercicio.repeticoes} ---`);
const inicio = Date.now();
let sucesso = true;
for (const dedo of exercicio.dedos) {
const forca = ler_forca(dedo);
const config = exercicio.forcas_por_dedo[dedo];
if (config) {
if (forca < config.min || forca > config.max) {
console.log(`⚠️  Dedo ${dedo}: força fora da faixa (${config.min}-${config.max})`);
sucesso = false;
} else {
console.log(`✓ Dedo ${dedo}: força adequada`);
}
} else {
if (forca < exercicio.forca_alvo * 0.8) {
console.log(`⚠️  Dedo ${dedo}: força abaixo do esperado`);
sucesso = false;
} else {
console.log(`✓ Dedo ${dedo}: força adequada`);
}
}
}
const duracao = Date.now() - inicio;
if (sucesso) {
console.log(`✅ Repetição ${rep} concluída com sucesso em ${duracao}ms`);
} else {
console.log(`❌ Repetição ${rep} não atingiu os objetivos`);
}
if (rep < exercicio.repeticoes) {
await new Promise(resolve => setTimeout(resolve, 1000));
}
}
console.log(`\n=== Exercício "${exercicio.nome}" concluído ===\n`);
}



// ============================================================================
// Exemplo de uso
// ============================================================================

async function main() {
  // Conectar luva
  const conectado = await conectar_luva();
  if (!conectado) return;

  // Criar exercício
  const ex1 = criar_exercicio('Pinça', 1, 2);
  configurar_exercicio_forca(ex1, 3000, 5);
  configurar_forca_alvo(ex1, 1, 2500, 3500);

  // Executar exercício
  await executar_exercicio(ex1);
}

main();
