
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const {
  autenticar,
  autorizar
} = require('../middleware/auth');

const router = express.Router();

// CADASTRO DE USUÁRIOS: SOMENTE ADM
router.post(
  '/register',
  autenticar,
  autorizar('ADM'),
  async (req, res) => {
    try {
      const { nome, email, senha, role } = req.body;

      if (!nome || !email || !senha || !role) {
        return res.status(400).json({
          message: 'Preencha todos os campos.'
        });
      }

      if (!['ADM', 'AACD', 'MAUA'].includes(role)) {
        return res.status(400).json({
          message: 'Perfil inválido.'
        });
      }

      if (senha.length < 8) {
        return res.status(400).json({
          message: 'A senha deve ter pelo menos 8 caracteres.'
        });
      }

      const jaExiste = await User.findOne({
        email: email.toLowerCase().trim()
      });

      if (jaExiste) {
        return res.status(409).json({
          message: 'E-mail já cadastrado.'
        });
      }

      const senhaHash = await bcrypt.hash(senha, 10);

      await User.create({
        nome,
        email,
        senha: senhaHash,
        role
      });

      res.status(201).json({
        message: 'Usuário cadastrado com sucesso!'
      });

    } catch (err) {
      console.error(err);

      res.status(500).json({
        message: 'Erro no servidor.'
      });
    }
  }
);

// LOGIN
router.post('/login', async (req, res) => {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({
        message: 'Preencha e-mail e senha.'
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim()
    });

    if (!user) {
      return res.status(401).json({
        message: 'E-mail ou senha inválidos.'
      });
    }

    const senhaOk = await bcrypt.compare(
      senha,
      user.senha
    );

    if (!senhaOk) {
      return res.status(401).json({
        message: 'E-mail ou senha inválidos.'
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role
      },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({
      token,
      role: user.role,
      nome: user.nome
    });

  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: 'Erro no servidor.'
    });
  }
});

module.exports = router;
