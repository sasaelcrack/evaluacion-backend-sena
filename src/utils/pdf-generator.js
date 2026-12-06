const PDFDocument = require('pdfkit');

function valueOr(value, fallback = 'Sin dato') {
  if (value === null || value === undefined || String(value).trim() === '') return fallback;
  return String(value);
}
function formatBirthDate(value) {
  if (!value) return 'Sin dato';
  const dateString = value instanceof Date
    ? value.toISOString().slice(0, 10)
    : String(value).slice(0, 10);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateString);
  if (!match) return String(value);

  const [, year, month, day] = match;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day), 12));
  if (date.toISOString().slice(0, 10) !== dateString) return String(value);

  return new Intl.DateTimeFormat('es-CO', { dateStyle: 'long', timeZone: 'UTC' }).format(date);
}
function calculateAge(value) {
  if (!value) return 'Sin dato';
  const dateString = value instanceof Date ? value.toISOString().slice(0, 10) : String(value).slice(0, 10);
  const [year, month, day] = dateString.split('-').map(Number);
  if (!year || !month || !day) return 'Sin dato';
  const now = new Date();
  let age = now.getUTCFullYear() - year;
  if (now.getUTCMonth() + 1 < month || (now.getUTCMonth() + 1 === month && now.getUTCDate() < day)) age -= 1;
  return age;
}
function lineSafeUrl(value) {
  const text = valueOr(value);
  return text.replace(/(.{64})/g, '$1\n');
}
function drawLabel(doc, label, value) {
  doc.font('Helvetica-Bold').fontSize(10).fillColor('#334155').text(`${label}: `, { continued: true });
  doc.font('Helvetica').fontSize(10).fillColor('#1f2937').text(valueOr(value));
  doc.moveDown(0.18);
}
function drawPerson(doc, person, index) {
  if (index > 0) doc.moveDown(0.5);
  const name = [person.nombres, person.apellidos].filter(Boolean).join(' ').trim() || 'Persona sin nombre';
  doc.font('Helvetica-Bold').fontSize(14).fillColor('#1d4ed8').text(`${index + 1}. ${name}`);
  doc.moveDown(0.25);
  drawLabel(doc, 'Fecha de nacimiento', formatBirthDate(person.fecha_nacimiento));
  drawLabel(doc, 'Edad', person.edad ?? calculateAge(person.fecha_nacimiento));
  drawLabel(doc, 'Ciudad', person.ciudad);

  doc.moveDown(0.15);
  doc.font('Helvetica-Bold').fontSize(10).fillColor('#0f172a').text('Teléfonos');
  const phones = Array.isArray(person.telefonos) ? person.telefonos : [];
  if (!phones.length) {
    doc.font('Helvetica').fontSize(10).fillColor('#1f2937').text('Sin registros');
  } else {
    for (const phone of phones) {
      doc.font('Helvetica').fontSize(10).fillColor('#1f2937').text(
        `- ${valueOr(phone.numero)} | ${valueOr(phone.tipo)} | ${phone.activo ? 'Activo' : 'Inactivo'}`
      );
    }
  }

  doc.moveDown(0.2);
  doc.font('Helvetica-Bold').fontSize(10).fillColor('#0f172a').text('Perfiles sociales');
  const profiles = Array.isArray(person.perfiles_sociales) ? person.perfiles_sociales : [];
  if (!profiles.length) {
    doc.font('Helvetica').fontSize(10).fillColor('#1f2937').text('Sin registros');
  } else {
    for (const profile of profiles) {
      doc.font('Helvetica').fontSize(10).fillColor('#1f2937')
        .text(`- ${valueOr(profile.red)}: ${lineSafeUrl(profile.url_perfil)}`);
    }
  }
}

function addFooters(doc) {
  const range = doc.bufferedPageRange();
  for (let pageIndex = range.start; pageIndex < range.start + range.count; pageIndex += 1) {
    doc.switchToPage(pageIndex);
    const page = doc.page;
    const lineY = page.height - 49;
    doc.save().lineWidth(0.6).strokeColor('#cbd5e1')
      .moveTo(page.margins.left, lineY)
      .lineTo(page.width - page.margins.right, lineY)
      .stroke().restore();
    doc.font('Helvetica').fontSize(9).fillColor('#64748b')
      .text(`Página ${pageIndex + 1} de ${range.count}`, page.margins.left, page.height - 36, {
        width: page.width - page.margins.left - page.margins.right,
        align: 'center', lineBreak: false
      });
  }
}

function generarPdf({ people, accountEmail, generatedAt = new Date() }) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margins: { top: 48, bottom: 66, left: 48, right: 48 },
      bufferPages: true,
      info: { Title: 'Reporte de personas activas', Author: 'Servicio de reportes' }
    });
    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.once('error', reject);
    doc.once('end', () => resolve(Buffer.concat(chunks)));

    try {
      const dateLabel = new Intl.DateTimeFormat('es-CO', {
        dateStyle: 'full', timeStyle: 'short', timeZone: 'America/Bogota'
      }).format(generatedAt);
      doc.font('Helvetica-Bold').fontSize(22).fillColor('#0f172a').text('Reporte de personas activas');
      doc.moveDown(0.6);
      drawLabel(doc, 'Generado', dateLabel);
      drawLabel(doc, 'Solicitado por', accountEmail);
      drawLabel(doc, 'Total de personas', people.length);
      doc.moveDown(0.55);

      if (people.length === 0) {
        doc.font('Helvetica').fontSize(12).fillColor('#475569')
          .text('No se encontraron personas activas para incluir en este reporte.');
      } else {
        people.forEach((person, index) => drawPerson(doc, person, index));
      }
      addFooters(doc);
      doc.end();
    } catch (error) {
      reject(error);
      doc.destroy(error);
    }
  });
}

module.exports = { generarPdf };
