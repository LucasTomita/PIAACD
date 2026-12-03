const express = require('express');
const Instituicao = require('../models/Instituicao');
const {
  autenticar,
  autorizar
} = require('../middleware/auth');

const router = express.Router();

const MATERIAIS = ['PLA', 'PETG', 'ABS', 'TPU'];

router.post(
  '/',
  autenticar,
  autorizar('ADM', 'MAUA'),
  async (req, res) => {
  try {
    const { instituicao, impressora, horas, materiais, cidade, contato } = req.body;

    const materiaisValidos = (materiais || []).filter((m) => MATERIAIS.includes(m));

    if (!instituicao || !impressora || horas === undefined || !cidade || !contato) {
      return res.status(400).json({ message: 'Preencha todos os campos.' });
    }
    if (materiaisValidos.length === 0) {
      return res.status(400).json({ message: 'Escolha pelo menos um material.' });
    }

    const salva = await Instituicao.findOneAndUpdate(
      { usuario: req.usuario.id },
      { instituicao, impressora, horas, materiais: materiaisValidos, cidade, contato },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(201).json(salva);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erro no servidor.' });
  }
});

router.get(
  '/',
  autenticar,
  autorizar('ADM'),
  async (req, res) => {
  try {
    const todas = await Instituicao.find()
      .sort({ createdAt: -1 })
      .populate('usuario', 'nome');
    res.json(todas);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erro no servidor.' });
  }
});

router.get(
  '/minha',
  autenticar,
  autorizar('ADM', 'MAUA'),
  async (req, res) => {
  try {
    const minha = await Instituicao.findOne({ usuario: req.usuario.id });
    if (!minha) {
      return res.status(404).json({ message: 'Nenhuma instituição cadastrada.' });
    }
    res.json(minha);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erro no servidor.' });
  }
});

module.exports = router;
