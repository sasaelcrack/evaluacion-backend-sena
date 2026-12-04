const repository = require('../repositories/account.repository');
const { verifyPassword } = require('../utils/password');
const { AppError } = require('../utils/validation');

class EmailStrategy {
  async authenticate(email, password) {
    const account = await repository.findForLogin(email);
    const passwordMatches = await verifyPassword(password, account?.password_hash, account?.password_salt);
    if (!account || !passwordMatches) throw new AppError(401, 'Correo o contraseña incorrectos.');
    if (!account.verificada) throw new AppError(403, 'La cuenta todavía no está verificada.');
    return account;
  }
}
module.exports = { EmailStrategy };
