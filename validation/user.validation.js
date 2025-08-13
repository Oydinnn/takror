const joi = require("joi");
 
const registerSchema = joi.object({
  email: joi.string().email().required(),
  password: joi.string().min(4).required(),
  role: joi.string().valid("owner", "admin", "user").default("user"),
});

const loginSchema = joi.object({
  email: joi.string().email().required(),
  password: joi.string().required(),
})

module.exports = {registerSchema, loginSchema};