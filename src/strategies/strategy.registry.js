const { EmailStrategy } = require('./email.strategy');
const { GoogleStrategy, FacebookStrategy } = require('./oauth.strategies');

const strategies = Object.freeze({
  email: new EmailStrategy(),
  google: new GoogleStrategy(),
  facebook: new FacebookStrategy()
});
function getStrategy(method) {
  const strategy = strategies[method];
  if (!strategy) throw new Error(`Estrategia de autenticación desconocida: ${method}`);
  return strategy;
}
module.exports = { getStrategy };
