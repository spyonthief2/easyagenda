export function errorHandler(err, req, res, next) {
  console.error('Error:', err);

  // Default error
  let error = {
    success: false,
    message: 'Erro interno do servidor',
    status: 500
  };

  // Validation errors
  if (err.name === 'ZodError') {
    error.status = 400;
    error.message = 'Dados inválidos';
    error.errors = err.errors.map(e => ({
      field: e.path.join('.'),
      message: e.message
    }));
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    error.status = 401;
    error.message = 'Token inválido';
  }

  if (err.name === 'TokenExpiredError') {
    error.status = 401;
    error.message = 'Token expirado';
  }

  // Database errors
  if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
    error.status = 409;
    error.message = 'Registro já existe';
  }

  if (err.code === 'SQLITE_CONSTRAINT_FOREIGNKEY') {
    error.status = 400;
    error.message = 'Referência inválida';
  }

  // Custom errors
  if (err.status) {
    error.status = err.status;
    error.message = err.message;
  }

  res.status(error.status).json(error);
}

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: 'Endpoint não encontrado'
  });
}

