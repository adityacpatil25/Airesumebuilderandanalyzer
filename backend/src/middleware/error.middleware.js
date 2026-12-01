export const notFound = (req, res, next) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.originalUrl}` })
}

export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500
  let message = err.message || 'Server error'

  // Duplicate email
  if (err.code === 11000) {
    statusCode = 400
    message = 'Email already registered'
  }

  // Mongoose validation errors
  if (err.name === 'ValidationError') {
    statusCode = 400
    message = Object.values(err.errors).map((e) => e.message).join(', ')
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401
    message = 'Invalid token'
  }
  if (err.name === 'TokenExpiredError') {
    statusCode = 401
    message = 'Token expired, please login again'
  }
    if (err.name === 'CastError') {
    statusCode = 400
    message = 'Invalid ID'
  }
      if (err.name === 'MulterError') {
    statusCode = 400
    message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'File is too large'
        : err.code === 'LIMIT_UNEXPECTED_FILE'
          ? 'Wrong upload field name'
          : err.message
  }

  if (statusCode === 500) console.error(err)

  res.status(statusCode).json({ success: false, message })
}