const gestionRepository = require('../repositories/gestion.repository');
const { generarPdf } = require('../utils/pdf-generator');

class ReportFacade {
  async generarReporte({ token, email }) {
    const people = await gestionRepository.obtenerPersonasActivas(token);
    return generarPdf({ people, accountEmail: email, generatedAt: new Date() });
  }
}

module.exports = new ReportFacade();
