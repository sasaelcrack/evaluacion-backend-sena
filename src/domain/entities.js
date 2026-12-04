const { requiredText, birthDate, phoneNumber, phoneType, httpUrl, positiveId, validationError } = require('../utils/validation');

class Usuario {
  #nombres; #apellidos; #fechaNacimiento; #ciudad;
  constructor(data) {
    this.nombres = data.nombres;
    this.apellidos = data.apellidos;
    this.fechaNacimiento = data.fecha_nacimiento;
    this.ciudad = data.ciudad;
  }
  get nombres() { return this.#nombres; }
  set nombres(value) { this.#nombres = requiredText(value, 'nombres', 100); }
  get apellidos() { return this.#apellidos; }
  set apellidos(value) { this.#apellidos = requiredText(value, 'apellidos', 100); }
  get fechaNacimiento() { return this.#fechaNacimiento; }
  set fechaNacimiento(value) { this.#fechaNacimiento = birthDate(value); }
  get ciudad() { return this.#ciudad; }
  set ciudad(value) { this.#ciudad = requiredText(value, 'ciudad', 100); }
  toRecord() { return { nombres: this.#nombres, apellidos: this.#apellidos, fecha_nacimiento: this.#fechaNacimiento, ciudad: this.#ciudad }; }
}

class Telefono {
  #usuarioId; #numero; #tipo; #activo;
  constructor(data, { partial = false } = {}) {
    if (data.usuario_id != null || !partial) this.usuarioId = data.usuario_id;
    if (data.numero != null || !partial) this.numero = data.numero;
    if (data.tipo != null || !partial) this.tipo = data.tipo;
    if (data.activo != null) this.activo = data.activo;
  }
  get usuarioId() { return this.#usuarioId; }
  set usuarioId(value) { this.#usuarioId = positiveId(value, 'usuario_id'); }
  get numero() { return this.#numero; }
  set numero(value) { this.#numero = phoneNumber(value); }
  get tipo() { return this.#tipo; }
  set tipo(value) { this.#tipo = phoneType(value); }
  get activo() { return this.#activo; }
  set activo(value) {
    if (typeof value !== 'boolean') throw validationError('activo', 'Debe ser verdadero o falso.');
    this.#activo = value;
  }
  toRecord() { return { usuario_id: this.#usuarioId, numero: this.#numero, tipo: this.#tipo, activo: this.#activo }; }
}

class RedSocial {
  #nombre;
  constructor(data) { this.nombre = data.nombre; }
  get nombre() { return this.#nombre; }
  set nombre(value) { this.#nombre = requiredText(value, 'nombre', 80); }
  toRecord() { return { nombre: this.#nombre }; }
}

class PerfilSocial {
  #redSocialId; #usuarioId; #urlPerfil;
  constructor(data) {
    this.redSocialId = data.red_social_id;
    this.usuarioId = data.usuario_id;
    this.urlPerfil = data.url_perfil;
  }
  get redSocialId() { return this.#redSocialId; }
  set redSocialId(value) { this.#redSocialId = positiveId(value, 'red_social_id'); }
  get usuarioId() { return this.#usuarioId; }
  set usuarioId(value) { this.#usuarioId = positiveId(value, 'usuario_id'); }
  get urlPerfil() { return this.#urlPerfil; }
  set urlPerfil(value) { this.#urlPerfil = httpUrl(value); }
  toRecord() { return { red_social_id: this.#redSocialId, usuario_id: this.#usuarioId, url_perfil: this.#urlPerfil }; }
}

module.exports = { Usuario, Telefono, RedSocial, PerfilSocial };
