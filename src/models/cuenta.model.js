const { normalizeEmail, requiredText, validatePassword } = require('../utils/validation');

class Cuenta {
  #correo; #nombre; #password;
  constructor({ correo, nombre, password }) {
    this.correo = correo;
    this.nombre = nombre;
    this.password = password;
  }
  get correo() { return this.#correo; }
  set correo(value) { this.#correo = normalizeEmail(value); }
  get nombre() { return this.#nombre; }
  set nombre(value) { this.#nombre = requiredText(value, 'nombre', 100); }
  get password() { return this.#password; }
  set password(value) { this.#password = validatePassword(value); }
}
module.exports = { Cuenta };
