// Impressoras cadastradas.
// ADM vê todas as instituições; MAUA vê só a sua.
exigirLogin();

const role = localStorage.getItem('role');
const lista = document.getElementById('impressoras');
const vazio = document.getElementById('vazio');

// Cria um elemento de texto (textContent evita rodar HTML digitado pelos usuários)
function criar(tag, texto, classe) {
  const el = document.createElement(tag);
  el.textContent = texto;
  if (classe) el.className = classe;
  return el;
}

function linha(dl, rotulo, valor) {
  dl.appendChild(criar('dt', rotulo));
  dl.appendChild(criar('dd', valor));
}

function montarCartao(inst) {
  const li = document.createElement('li');

  li.appendChild(criar('h2', inst.instituicao));
  li.appendChild(criar('p', inst.impressora, 'modelo'));

  const dl = document.createElement('dl');
  linha(dl, 'Cidade', inst.cidade);
  linha(dl, 'Horas disponíveis', inst.horas + ' h');
  linha(dl, 'Contato', inst.contato);
  li.appendChild(dl);

  const materiais = document.createElement('div');
  materiais.className = 'materiais';
  (inst.materiais || []).forEach((m) => materiais.appendChild(criar('span', m, 'material')));
  li.appendChild(materiais);

  // O ADM também vê qual conta cadastrou
  if (inst.usuario && inst.usuario.nome) {
    li.appendChild(criar('p', 'Cadastrada por ' + inst.usuario.nome, 'responsavel'));
  }

  return li;
}

function mostrarVazio(texto) {
  vazio.textContent = texto;
  vazio.hidden = false;
}

async function carregar() {
  try {
    if (role === 'MAUA') {
      const { ok, dados } = await chamarApi('/instituicoes/minha');
      if (!ok) {
        mostrarVazio('Você ainda não cadastrou uma impressora.');
        return;
      }
      lista.appendChild(montarCartao(dados));
      return;
    }

    const { ok, dados } = await chamarApi('/instituicoes');
    if (!ok) {
      mostrarVazio(dados.message || 'Erro ao carregar as impressoras.');
      return;
    }
    if (dados.length === 0) {
      mostrarVazio('Nenhuma impressora cadastrada ainda.');
      return;
    }
    dados.forEach((inst) => lista.appendChild(montarCartao(inst)));
  } catch (err) {
    console.error(err);
    mostrarVazio('Erro ao conectar com o servidor.');
  }
}

carregar();
