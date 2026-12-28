const OBJECT_ID_PATTERN = /^[a-fA-F0-9]{24}$/;

function isValidObjectId(id) {
  return typeof id === 'string' && OBJECT_ID_PATTERN.test(id);
}

function handleError(reply, error, fallbackMessage) {
  if (error && error.name === 'ValidationError') {
    return reply.code(400).send({ error: error.message });
  }
  if (error && error.name === 'CastError') {
    return reply.code(400).send({ error: 'ID inválido' });
  }
  if (error && error.code === 11000) {
    return reply.code(400).send({ error: 'Registro duplicado' });
  }
  return reply.code(500).send({ error: fallbackMessage });
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = { isValidObjectId, handleError, escapeRegExp };
