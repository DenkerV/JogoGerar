// Estado do jogo
let perguntasPorNivel = null;
let perguntas = [];
let indiceAtual = 0;
let acertos = 0;
let erros = 0;
let perguntaRespondida = false;

// Elementos
const selectNivel = document.getElementById('nivel');
const btnIniciar = document.getElementById('btnIniciar');
const btnProxima = document.getElementById('btnProxima');
const btnReiniciar = document.getElementById('btnReiniciar');
const secJogo = document.getElementById('jogo');
const secPlacar = document.getElementById('placar');
const secResultado = document.getElementById('resultado');
const elPergunta = document.getElementById('pergunta');
const elAlternativas = document.getElementById('alternativas');
const elInfoQuestao = document.getElementById('infoQuestao');
const elInfoAcertos = document.getElementById('infoAcertos');
const elInfoErros = document.getElementById('infoErros');
const elResumo = document.getElementById('resumo');
const elContainerProgresso = document.getElementById('containerProgresso');
const elBarraProgresso = document.getElementById('barraProgresso');

function carregarPerguntasEmbed() {
  if (perguntasPorNivel) return perguntasPorNivel;
  const scriptTag = document.getElementById('perguntas-data');
  if (!scriptTag) {
    throw new Error('Bloco de dados perguntas-data não encontrado no HTML');
  }
  try {
    perguntasPorNivel = JSON.parse(scriptTag.textContent);
    return perguntasPorNivel;
  } catch (erro) {
    console.error('JSON inválido em #perguntas-data:', erro);
    throw erro;
  }
}

function embaralhar(lista) {
  const arr = [...lista];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function atualizarPlacar() {
  elInfoQuestao.textContent = `Questão ${Math.min(indiceAtual + 1, perguntas.length)}/${perguntas.length}`;
  elInfoAcertos.textContent = `Acertos: ${acertos}`;
  elInfoErros.textContent = `Erros: ${erros}`;
  const progresso = perguntas.length ? Math.round(((indiceAtual) / perguntas.length) * 100) : 0;
  if (elBarraProgresso) {
    elBarraProgresso.style.width = `${progresso}%`;
    elContainerProgresso?.setAttribute('aria-valuenow', String(progresso));
  }
}

function mostrarPergunta() {
  const atual = perguntas[indiceAtual];
  elPergunta.textContent = atual.question;
  elAlternativas.innerHTML = '';
  btnProxima.disabled = true;
  perguntaRespondida = false;

  const alternativas = embaralhar(atual.answers);
  for (const alt of alternativas) {
    const btn = document.createElement('button');
    btn.className = 'alternativa';
    btn.textContent = alt.text;
    btn.addEventListener('click', () => selecionarAlternativa(btn, alt.correct));
    elAlternativas.appendChild(btn);
  }

  atualizarPlacar();
}

function selecionarAlternativa(btn, correta) {
  if (perguntaRespondida) return;
  perguntaRespondida = true;

  const botoes = elAlternativas.querySelectorAll('button');
  botoes.forEach(b => (b.disabled = true));

  if (correta) {
    acertos += 1;
    btn.classList.add('correta');
  } else {
    erros += 1;
    btn.classList.add('errada');
    // destacar a correta
    const corretaBtn = Array.from(botoes).find(b => {
      const texto = b.textContent;
      return (perguntas[indiceAtual].answers.find(a => a.text === texto) || {}).correct === true;
    });
    if (corretaBtn) corretaBtn.classList.add('correta');
  }

  btnProxima.disabled = false;
  atualizarPlacar();
}

function finalizarJogo() {
  secJogo.hidden = true;
  secResultado.hidden = false;
  const total = perguntas.length;
  elResumo.innerHTML = `Você respondeu ${total} questões.<br><strong>${acertos}</strong> acertos e <span class="erros"><strong>${erros}</strong> erros</span>.`;
}

function proximaPergunta() {
  if (indiceAtual < perguntas.length - 1) {
    indiceAtual += 1;
    mostrarPergunta();
  } else {
    finalizarJogo();
  }
}

async function iniciarJogo() {
  const nivel = selectNivel.value;
  let dados;
  try {
    dados = carregarPerguntasEmbed();
    if (!dados || !Array.isArray(dados[nivel])) {
      throw new Error('Formato de JSON inválido para o nível selecionado');
    }
    perguntas = embaralhar(dados[nivel]);
  } catch (erro) {
    secJogo.hidden = true;
    secPlacar.hidden = true;
    secResultado.hidden = false;
    elResumo.innerHTML = 'Não foi possível carregar as perguntas embutidas.';
    return;
  }
  indiceAtual = 0;
  acertos = 0;
  erros = 0;

  secResultado.hidden = true;
  secJogo.hidden = false;
  secPlacar.hidden = false;
  elContainerProgresso.hidden = false;

  mostrarPergunta();
}

function reiniciar() {
  // Reaproveita o nível selecionado atual
  iniciarJogo();
}

btnIniciar?.addEventListener('click', iniciarJogo);
btnProxima?.addEventListener('click', proximaPergunta);
btnReiniciar?.addEventListener('click', reiniciar);


