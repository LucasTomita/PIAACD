// Painel de demanda: mostra os pedidos que estão no banco.
// Serve para as telas tela_painel_demanda_ADM / _AACD / _MAUA.
exigirLogin();

const role = localStorage.getItem('role');
const lista = document.getElementById('pedidos');
const vazio = document.getElementById('vazio');

const NOMES_TIPO = { mao: 'Mão', braco: 'Braço', perna: 'Perna', pe: 'Pé' };
const NOMES_URGENCIA = { baixa: 'baixa', media: 'média', alta: 'alta' };

// Fica preenchida se a pessoa cadastrou uma impressora (só ADM e MAUA podem)
let minhaInstituicao = null;

// Cria um elemento de texto (textContent evita rodar HTML digitado pelos usuários)
function criar(tag, texto, classe) {
  const el = document.createElement(tag);
  el.textContent = texto;
  if (classe) el.className = classe;
  return el;
}

function montarItem(demanda) {
  const li = document.createElement('li');

  li.appendChild(criar('strong', demanda.caso));

  const detalhes = [
    NOMES_TIPO[demanda.tipo],
    demanda.material,
    demanda.volume ? demanda.volume + ' g' : null,
    demanda.cidade,
    demanda.solicitante ? 'pedido por ' + demanda.solicitante.nome : null
  ].filter(Boolean);
  li.appendChild(criar('span', detalhes.join(' · '), 'detalhes'));

  li.appendChild(
    criar('span', 'Urgência ' + NOMES_URGENCIA[demanda.urgencia], 'urgencia urg-' + demanda.urgencia)
  );

  const acoes = document.createElement('div');
  acoes.className = 'acoes';

  if (demanda.status === 'aceita') {
    // Mostra qual instituição pegou o pedido
    const quem = demanda.aceitaPor
      ? demanda.aceitaPor.instituicao + ' (' + demanda.aceitaPor.cidade + ')'
      : 'uma instituição';
    acoes.appendChild(criar('span', 'Aceito por ' + quem, 'aceito'));
  } else if (minhaInstituicao) {
    // Só quem cadastrou impressora vê o botão de aceitar
    const botao = criar('button', 'Aceitar', 'acao acao-aceitar');
    botao.type = 'button';
    botao.addEventListener('click', () => aceitar(demanda._id));
    acoes.appendChild(botao);
  } else {
    acoes.appendChild(criar('span', 'Aguardando instituição', 'detalhes'));
  }

  li.appendChild(acoes);
  return li;
}

async function carregar() {
  lista.innerHTML = '';
  vazio.hidden = true;

  try {
    const { ok, dados } = await chamarApi('/demandas');

    if (!ok) {
      vazio.textContent = dados.message || 'Erro ao carregar os pedidos.';
      vazio.hidden = false;
      return;
    }

    if (dados.length === 0) {
      vazio.textContent = 'Nenhum pedido ainda.';
      vazio.hidden = false;
      return;
    }

    dados.forEach((demanda) => lista.appendChild(montarItem(demanda)));
  } catch (err) {
    console.error(err);
    vazio.textContent = 'Erro ao conectar com o servidor.';
    vazio.hidden = false;
  }
}

async function aceitar(id) {
  const { ok, dados } = await chamarApi('/demandas/' + id + '/aceitar', { method: 'PATCH' });

  if (!ok) {
    alert(dados.message || 'Não foi possível aceitar o pedido.');
  }

  carregar();
}

// Primeiro descobre se a pessoa tem impressora cadastrada, depois mostra os pedidos
async function iniciar() {
  if (role === 'ADM' || role === 'MAUA') {
    try {
      const { ok, dados } = await chamarApi('/instituicoes/minha');
      if (ok) minhaInstituicao = dados;
    } catch (err) {
      console.error(err);
    }
  }
  carregar();
}

iniciar();
