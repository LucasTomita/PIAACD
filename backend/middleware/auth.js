
const jwt = require('jsonwebtoken');

// Verifica se o usuário está autenticado
function autenticar(req, res, next) {
  const cabecalho = req.headers.authorization || '';
  const token = cabecalho.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({
      message: 'Faça login para continuar.'
    });
  }

  try {
    req.usuario = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    next();

  } catch (err) {
    return res.status(401).json({
      message: 'Sessão expirada. Faça login novamente.'
    });
  }
}

// Verifica o tipo de usuário
function autorizar(...rolesPermitidas) {
  return (req, res, next) => {

    if (!rolesPermitidas.includes(req.usuario.role)) {
      return res.status(403).json({
        message: 'Você não tem permissão para realizar esta ação.'
      });
    }

    next();
  };
}

module.exports = {
  autenticar,
  autorizar
};
