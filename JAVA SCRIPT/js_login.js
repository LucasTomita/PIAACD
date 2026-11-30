
const form = document.querySelector('form');
const msg = document.getElementById('mensagem');

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const email = document.getElementById('email').value.trim();
  const senha = document.getElementById('senha').value;

  msg.textContent = '';

  if (!email || !senha) {
    msg.textContent = 'Preencha todos os campos!';
    return;
  }

  try {
    const res = await fetch('http://localhost:3000/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, senha })
    });

    const data = await res.json();

    if (!res.ok) {
      msg.textContent = data.message || 'Erro ao fazer login.';
      return;
    }

    localStorage.setItem('token', data.token);
    localStorage.setItem('role', data.role);
    localStorage.setItem('nomeUsuario', data.nome);

    msg.textContent = 'Login realizado com sucesso!';

    const paginas = {
      ADM: 'tela_inicio_ADM.html',
      AACD: 'tela_inicio_AACD.html',
      MAUA: 'tela_inicio_MAUA.html'
    };

    const destino = paginas[data.role];

    if (!destino) {
      localStorage.clear();
      msg.textContent = 'Perfil de usuário inválido.';
      return;
    }

    window.location.href = destino;

  } catch (err) {
    console.error(err);
    msg.textContent = 'Erro ao conectar com o servidor.';
  }
});
