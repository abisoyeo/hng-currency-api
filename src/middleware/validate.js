const validate =
  (schema, property = "body") =>
  (req, res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const details = {};
      error.details.forEach((d) => {
        const field = d.context?.label || d.path?.[0];
        details[field] = d.message.replace(/"/g, "");
      });

      return res.status(400).json({
        error: "Validation failed",
        details,
      });
    }

    req[property] = value;
    next();
  };

export default validate;
