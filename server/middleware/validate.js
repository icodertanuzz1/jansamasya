import { AppError } from '../utils/errors.js';

export function validate(schema, source = 'body') {
  return (req, _res, next) => {
    const parsed = schema.safeParse(req[source]);
    if (!parsed.success) {
      const issues = parsed.error.issues.map((i) => ({
        path: i.path.join('.'),
        message: i.message
      }));
      return next(new AppError('Validation failed', 400, issues));
    }
    req[source] = parsed.data;
    next();
  };
}
