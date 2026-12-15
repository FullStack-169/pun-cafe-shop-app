export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function sendProblemJson(res, status, title) {
  return res
    .status(status)
    .type('application/problem+json')
    .json({
      type: 'about:blank',
      title,
      status,
      requestId: res.locals.requestId,
    });
}

export function notFoundHandler(_req, res) {
  return sendProblemJson(res, 404, 'Endpoint not found');
}

export function globalErrorHandler(error, _req, res, next) {
  if (res.headersSent) return next(error);

  if (error instanceof ApiError) {
    return sendProblemJson(res, error.status, error.message);
  }
  if (error?.type === 'entity.parse.failed') {
    return sendProblemJson(res, 400, 'Invalid JSON payload');
  }
  if (error?.type === 'entity.too.large') {
    return sendProblemJson(res, 413, 'Request body exceeds 100KB limit');
  }
  if (error?.code === 11000) {
    return sendProblemJson(res, 409, 'Product name or Thai name already exists');
  }

  console.error(error);
  return sendProblemJson(res, 500, 'Internal server error');
}
