const User = require('../models/userModel');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { getJwtSecret } = require('../utils/jwtSecret');
const { handleError } = require('../utils/http');

function signToken(user) {
  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    getJwtSecret(),
    { expiresIn: '1h' }
  );
}

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

exports.login = async (request, reply) => {
  try {
    const { email, password } = request.body || {};

    if (!email || !password) {
      return reply.code(400).send({ error: 'E-mail e senha são obrigatórios' });
    }

    const user = await User.findOne({ email: String(email).trim().toLowerCase() });
    if (!user) {
      return reply.code(401).send({ error: 'Credenciais inválidas' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return reply.code(401).send({ error: 'Credenciais inválidas' });
    }

    return reply.send({
      token: signToken(user),
      user: publicUser(user),
    });
  } catch (error) {
    if (error && error.message === 'JWT_SECRET não configurado') {
      return reply.code(500).send({ error: error.message });
    }
    return reply.code(500).send({ error: 'Erro interno do servidor' });
  }
};

exports.register = async (request, reply) => {
  try {
    const { name, email, password, role } = request.body || {};

    if (!name || !email || !password) {
      return reply.code(400).send({ error: 'Nome, e-mail e senha são obrigatórios' });
    }

    if (String(password).length < 6) {
      return reply.code(400).send({ error: 'Senha precisa ter ao menos 6 caracteres' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return reply.code(400).send({ error: 'E-mail já cadastrado' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = new User({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      role: role || 'funcionario',
    });

    await user.save();

    return reply.code(201).send({
      token: signToken(user),
      user: publicUser(user),
    });
  } catch (error) {
    if (error && error.message === 'JWT_SECRET não configurado') {
      return reply.code(500).send({ error: error.message });
    }
    return handleError(reply, error, 'Erro interno do servidor');
  }
};
