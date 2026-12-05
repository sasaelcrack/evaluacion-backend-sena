const reportFacade = require('../services/report.facade');

async function personas(req, res) {
  const pdf = await reportFacade.generarReporte({ token: req.bearerToken, email: req.user.email });
  const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  res.status(200)
    .set('Content-Type', 'application/pdf')
    .set('Content-Disposition', `attachment; filename="reporte_personas_${date}.pdf"`)
    .set('Content-Length', String(pdf.length))
    .send(pdf);
}
module.exports = { personas };
