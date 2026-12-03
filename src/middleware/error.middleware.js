const errorMiddleware = (error, req, res, next) => {
  const status = error.status || 500;

  if (status === 500) {
    console.error(error);

    return res.status(500).json({
      error: "Error interno del servidor",
    });
  }

  return res.status(status).json({
    error: error.message,
  });
};

export default errorMiddleware;
