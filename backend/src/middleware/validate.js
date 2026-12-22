import { ApiError } from '../utils/apiError.js';

export function validate(schemas = {}) {
  return function validateRequest(req, _res, next) {
    try {
      if (schemas.params) {
        const result = schemas.params.safeParse(req.params);
        if (!result.success) {
          return next(
            new ApiError(400, 'Invalid route parameters', formatZodErrors(result.error))
          );
        }
        req.params = result.data;
      }

      if (schemas.query) {
        const result = schemas.query.safeParse(req.query);
        if (!result.success) {
          return next(
            new ApiError(400, 'Invalid query parameters', formatZodErrors(result.error))
          );
        }
        req.query = result.data;
      }

      if (schemas.body) {
        const result = schemas.body.safeParse(req.body);
        if (!result.success) {
          return next(
            new ApiError(400, 'Validation failed', formatZodErrors(result.error))
          );
        }
        req.body = result.data;
      }

      return next();
    } catch (err) {
      return next(err);
    }
  };
}

function formatZodErrors(error) {
  return error.issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
}
