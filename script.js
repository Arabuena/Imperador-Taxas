function atualizarRelogio() {
  const agora = new Date();
  const horario = agora.toLocaleTimeString('pt-BR');
  const data = agora.toLocaleDateString('pt-BR');
  document.getElementById('relogio').textContent = `${data} - ${horario}`;
}

setInterval(atualizarRelogio, 1000);
atualizarRelogio();

function formatarMoeda(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

const modoCalculo = document.getElementById('modo-calculo');
const campoValorVenda = document.getElementById('campo-valor-venda');
const campoValorDesejado = document.getElementById('campo-valor-desejado');
const inputValor = document.getElementById('valor');
const inputValorDesejado = document.getElementById('valor-desejado');
const selectPagamento = document.getElementById('pagamento');
const resultado = document.getElementById('resultado');

function atualizarModoCalculo() {
  const modo = modoCalculo.value;
  const calcularPorRecebimento = modo === 'receber';

  campoValorVenda.hidden = calcularPorRecebimento;
  campoValorDesejado.hidden = !calcularPorRecebimento;
  inputValor.required = !calcularPorRecebimento;
  inputValorDesejado.required = calcularPorRecebimento;
  calcular();
}

function calcular() {
  const coeficiente = Number(selectPagamento.value);
  const opcaoSelecionada = selectPagamento.options[selectPagamento.selectedIndex].text;
  const match = opcaoSelecionada.match(/(\d+)x/i);
  const quantidadeParcelas = match ? Number(match[1]) : 1;
  const modo = modoCalculo.value;

  let valorVenda = 0;
  let liquido = 0;
  let taxa = 0;
  let valorParcela = 0;

  if (modo === 'receber') {
    const desejado = Number(inputValorDesejado.value);
    if (!(desejado > 0) || !Number.isFinite(desejado) || !(coeficiente > 0)) {
      resultado.innerHTML = '<h2>Resultado</h2><p>Informe quanto deseja receber para visualizar o cálculo.</p>';
      return;
    }

    valorVenda = desejado / coeficiente;
    valorVenda = Math.ceil(valorVenda * 100 - 0.000001) / 100;

    // Ajusta centavos para garantir que o líquido nunca fique abaixo do desejado.
    while (Math.round(valorVenda * coeficiente * 100) / 100 < desejado) {
      valorVenda += 0.01;
    }

    liquido = Math.round(valorVenda * coeficiente * 100) / 100;
    taxa = Math.round((valorVenda - liquido) * 100) / 100;
  } else {
    const valorInformado = Number(inputValor.value);
    if (!(valorInformado > 0) || !Number.isFinite(valorInformado) || !(coeficiente > 0)) {
      resultado.innerHTML = '<h2>Resultado</h2><p>Informe um valor de venda válido.</p>';
      return;
    }

    valorVenda = valorInformado;
    liquido = Math.round(valorVenda * coeficiente * 100) / 100;
    taxa = Math.round((valorVenda - liquido) * 100) / 100;
  }


  valorParcela = Math.round((valorVenda / quantidadeParcelas) * 100) / 100;
  const diferencaParcelas = Math.round((valorVenda - valorParcela * quantidadeParcelas) * 100) / 100;
  const textoModo = modo === 'receber' ? 'Valor líquido desejado' : 'Valor da venda';

  resultado.innerHTML = `
    <h2>Resultado</h2>
    <p><strong>${textoModo}:</strong> ${formatarMoeda(modo === 'receber' ? Number(inputValorDesejado.value) : Number(inputValor.value))}</p>
    <p><strong>Total a cobrar:</strong> ${formatarMoeda(valorVenda)}</p>
    <p class="destaque-resultado"><strong>Você recebe:</strong> ${formatarMoeda(liquido)}</p>
    <p><strong>Taxa da máquina:</strong> ${formatarMoeda(taxa)}</p>
    <p><strong>Parcelamento:</strong> ${quantidadeParcelas}x de ${formatarMoeda(valorParcela)}${diferencaParcelas !== 0 ? ' (ajuste de centavos na última parcela)' : ''}</p>
    ${modo === 'receber' && liquido >= Number(inputValorDesejado.value) ? '<p>Meta de recebimento atingida.</p>' : ''}
  `;
}

document.getElementById('calculadora-form').addEventListener('submit', function (e) {
  e.preventDefault();
  calcular();
});

modoCalculo.addEventListener('change', atualizarModoCalculo);
inputValor.addEventListener('input', calcular);
inputValorDesejado.addEventListener('input', calcular);
selectPagamento.addEventListener('change', calcular);

atualizarModoCalculo();

// PWA: sugerir instalação automaticamente (quando suportado) + fallback iOS
let deferredInstallPrompt = null;
const installBanner = document.getElementById('install-banner');
const btnInstalar = document.getElementById('btn-instalar');
const btnFecharInstall = document.getElementById('btn-fechar-install');

function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

function isIos() {
  return /iphone|ipad|ipod/i.test(window.navigator.userAgent);
}

function mostrarBannerInstalacao(mensagemExtra) {
  if (!installBanner) return;
  const texto = installBanner.querySelector('.install-banner__text span');
  if (texto && mensagemExtra) texto.textContent = mensagemExtra;
  installBanner.hidden = false;
}

function esconderBannerInstalacao() {
  if (installBanner) installBanner.hidden = true;
}

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;

  // Mostra sugestão automática (não chama prompt() sem gesto do usuário)
  if (!isStandalone()) {
    mostrarBannerInstalacao('Use a calculadora offline direto da sua tela inicial.');
  }
});

if (btnInstalar) {
  btnInstalar.addEventListener('click', async () => {
    if (!deferredInstallPrompt) {
      // Fallback (iOS/Safari ou quando o prompt não está disponível)
      if (isIos()) {
        alert('No iPhone/iPad: toque em Compartilhar e depois em "Adicionar à Tela de Início".');
      } else {
        alert('Para instalar, use o menu do navegador e selecione "Instalar app".');
      }
      return;
    }

    deferredInstallPrompt.prompt();
    try {
      await deferredInstallPrompt.userChoice;
    } finally {
      deferredInstallPrompt = null;
      esconderBannerInstalacao();
    }
  });
}

if (btnFecharInstall) {
  btnFecharInstall.addEventListener('click', esconderBannerInstalacao);
}

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  esconderBannerInstalacao();
});

// Sugestão para iOS (não há beforeinstallprompt)
window.addEventListener('load', () => {
  if (isIos() && !isStandalone()) {
    mostrarBannerInstalacao('No iPhone/iPad: toque em Compartilhar e depois em "Adicionar à Tela de Início".');
  }
});
