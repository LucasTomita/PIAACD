// Cria o PRIMEIRO usuário ADM direto no banco.
//
// Por que isso existe: o site só deixa um ADM cadastrar usuários. Como no começo
// não existe nenhum ADM, o primeiro precisa ser criado por aqui.
//
// Como usar (no terminal, dentro da pasta "backend", com o .env preenchido):
//   node criarAdmin.js
//
// Se o e-mail já existir (por exemplo, uma conta de teste antiga), o script
// oferece transformar essa conta em ADM, sem mudar a senha dela.

require('dotenv').config();
const readline = require('readline/promises');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

async function main() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

  const nome = (await rl.question('Nome do ADM: ')).trim();
  const email = (await rl.question('E-mail do ADM: ')).trim().toLowerCase();

  if (!nome || !email) {
    rl.close();
    console.log('Nome e e-mail são obrigatórios.');
    return;
  }

  await mongoose.connect(process.env.MONGO_URI);

  const existente = await User.findOne({ email });

  if (existente) {
    const resposta = (
      await rl.question(`O e-mail ${email} já existe (tipo atual: ${existente.role}). Transformar em ADM? (s/n): `)
    )
      .trim()
      .toLowerCase();
    rl.close();

    if (resposta !== 's') {
      console.log('Nada foi alterado.');
      return;
    }

    existente.role = 'ADM';
    await existente.save();
    console.log('Pronto! Essa conta agora é ADM. A senha continua a mesma.');
    return;
  }

  const senha = await rl.question('Senha (mínimo 8 caracteres): ');
  rl.close();

  if (senha.length < 8) {
    console.log('A senha precisa ter pelo menos 8 caracteres.');
    return;
  }

  const senhaHash = await bcrypt.hash(senha, 10);
  await User.create({ nome, email, senha: senhaHash, role: 'ADM' });
  console.log('Pronto! ADM criado. Já pode entrar pelo site com esse e-mail e senha.');
}

main()
  .catch((err) => console.error('Erro:', err.message))
  .finally(() => mongoose.disconnect());
