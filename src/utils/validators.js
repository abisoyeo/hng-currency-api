import Joi from "joi";

const stringSchema = Joi.string().trim().min(1).required().messages({
  "string.empty": "is required",
  "any.required": "is required",
});

const countryValidator = Joi.object({
  name: stringSchema.label("name"),
  population: stringSchema.label("population"),
  currency_code: stringSchema.label("currency_code"),
});

export default countryValidator;
