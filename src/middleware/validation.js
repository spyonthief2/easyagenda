export function validateBody(schema) {
  return (req, res, next) => {
    try {
      const validatedData = schema.parse(req.body);
      req.body = validatedData;
      next();
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: 'Dados inválidos',
        errors: error.errors?.map(err => ({
          field: err.path.join('.'),
          message: err.message
        })) || [{ message: error.message }]
      });
    }
  };
}

export function validateQuery(schema) {
  return (req, res, next) => {
    try {
      const validatedData = schema.parse(req.query);
      req.query = validatedData;
      next();
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: 'Parâmetros de consulta inválidos',
        errors: error.errors?.map(err => ({
          field: err.path.join('.'),
          message: err.message
        })) || [{ message: error.message }]
      });
    }
  };
}

export function validateParams(schema) {
  return (req, res, next) => {
    try {
      const validatedData = schema.parse(req.params);
      req.params = validatedData;
      next();
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: 'Parâmetros inválidos',
        errors: error.errors?.map(err => ({
          field: err.path.join('.'),
          message: err.message
        })) || [{ message: error.message }]
      });
    }
  };
}

