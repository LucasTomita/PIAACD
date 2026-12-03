// Só o ADM cadastra usuários (regra do servidor). Quem não for ADM volta para a sua tela inicial.
exigirLogin();

const TELA_INICIAL = {
  ADM: 'tela_inicio_ADM.html',
  AACD: 'tela_inicio_AACD.html',
  MAUA: 'tela_inicio_MAUA.html'
};

if (localStorage.getItem('role') !== 'ADM') {
  alert('Apenas o administrador (ADM) pode cadastrar usuários.');
  window.location.href = TELA_INICIAL[localStorage.getItem('role')] || 'tela_login.html';
}

const form = document.getElementById('formCadastro');
const msg = document.getElementById('mensagem');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  msg.textContent = '';

  const nome = document.getElementById('nome').value;
  const email = document.getElementById('email').value;
  const senha = document.getElementById('senha').value;
  const role = document.getElementById('role').value;

  if (senha.length < 8) {
    mostrarMensagem(msg, 'A senha deve ter pelo menos 8 caracteres.', false);
    return;
  }

  try {
    // chamarApi já manda o token do ADM junto
    const { ok, dados } = await chamarApi('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ nome, email, senha, role })
    });

    if (ok) {
      mostrarMensagem(msg, 'Usuário cadastrado com sucesso!', true);
      form.reset(); // limpa o formulário para cadastrar o próximo
    } else {
      mostrarMensagem(msg, dados.message || 'Erro ao cadastrar.', false);
    }
  } catch (error) {
    console.error('Erro ao enviar o cadastro:', error);
    mostrarMensagem(msg, 'Erro ao conectar com o servidor. Tente novamente mais tarde.', false);
  }
});
