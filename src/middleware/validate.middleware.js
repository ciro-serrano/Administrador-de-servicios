//en los parametros indicamos que schema queremos usar para realziar la validacion
export const validate = (schema, source = "body") => {
  return (req, res, next) => {
    const data = req[source] ?? {};

    const result = schema.safeParse(data);

    if (!result.success) {
      const errors = result.error.issues.map((issue) => {
        const field = issue.path.join(".");
        return `${field}: ${issue.message}`;
      });

      return res.status(400).json({
        error: "Error de validación",
        details: errors,
      });
    }

    req[source] = result.data;

    next();
  };
};
