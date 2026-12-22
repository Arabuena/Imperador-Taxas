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

function calcular() {
  const valor = Number(document.getElementById('valor').value);
  const select = document.getElementById('pagamento');
  const coeficiente = Number(select.value);
  const opcaoSelecionada = select.options[select.selectedIndex].text;
  const resultado = document.getElementById('resultado');

  if (valor > 0 && Number.isFinite(valor) && coeficiente > 0) {
    const liquido = valor * coeficiente;
    const taxa = valor - liquido;

    const match = opcaoSelecionada.match(/(\d+)x/i);
    const quantidadeParcelas = match ? Number(match[1]) : 1;
    const valorParcela = valor / quantidadeParcelas;
    const mostrarParcela = quantidadeParcelas > 1;

    resultado.innerHTML = `
      <h2>Resultado</h2>
      <p><strong>Você recebe:</strong> ${formatarMoeda(liquido)}</p>
      <p><strong>Taxa da máquina:</strong> ${formatarMoeda(taxa)}</p>
      ${mostrarParcela ? `<p><strong>Valor da parcela (${quantidadeParcelas}x):</strong> ${formatarMoeda(valorParcela)}</p>` : ''}
    `;
  } else {
    resultado.innerHTML = `
      <h2>Resultado</h2>
      <p><strong>Você recebe:</strong> R$ 0,00</p>
      <p><strong>Taxa da máquina:</strong> R$ 0,00</p>
    `;
  }
}

document.getElementById('calculadora-form').addEventListener('submit', function (e) {
  e.preventDefault();
  calcular();
});

document.getElementById('valor').addEventListener('input', calcular);
document.getElementById('pagamento').addEventListener('change', calcular);

calcular();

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
