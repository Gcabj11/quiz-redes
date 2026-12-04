const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = __dirname;
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const js = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const getByIdMatches = [...js.matchAll(/getElementById\('([^']+)'\)/g)].map(match => match[1]);
const htmlIds = [...html.matchAll(/id="([^"]+)"/g)].map(match => match[1]);
const htmlIdSet = new Set(htmlIds);
const missingIds = [...new Set(getByIdMatches.filter(id => !htmlIdSet.has(id)))];
const duplicateHtmlIds = [...new Set(htmlIds.filter((id, index) => htmlIds.indexOf(id) !== index))];

if (missingIds.length > 0) {
  console.error('IDs used in JS but NOT found in HTML:', missingIds.join(', '));
}
if (duplicateHtmlIds.length > 0) {
  console.error('Duplicate IDs in HTML:', duplicateHtmlIds.join(', '));
}

const banks = {
  arquitectura: 'redes_de_datos_arquitectura_de_redes_editado.json',
  'acceso-medio': 'redes_de_datos_capa_de_acceso_al_medio_editado.json',
  ipv4: 'redes_de_datos_ipv4_editado.json',
  unidad1: 'redes_de_datos_unidad_1_editado.json',
  unidad2: 'redes_de_datos_unidad_2_editado.json',
  unidad3: 'redes_de_datos_unidad_3_editado.json',
  'p2-unidad3': 'redes_de_datos_unidad_3_p2.json',
  'p2-unidad4': 'redes_de_datos_unidad_4_p2.json',
  'p3-aplicacion': 'redes_de_datos_capa_aplicacion_editado.json',
  'p3-integradoras': 'redes_de_datos_integradoras_editado.json',
  'p3-nat-pat': 'redes_de_datos_nat___pat_editado.json',
  'p3-pregunteros': 'redes_de_datos_pregunteros_editado.json',
  'p3-seguridad': 'redes_de_datos_seguridad_editado.json',
  'p3-tcp': 'redes_de_datos_tcp_editado.json',
  'p3-voz-ip': 'redes_de_datos_voz___ip_editado.json'
};

const context = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'data.js'), 'utf8'), context, {
  filename: 'data.js'
});
const bundledData = context.window.REDES_DATA;
const bundledKeys = bundledData && Object.keys(bundledData);
const missingBanks = Object.keys(banks).filter(key => !bundledData || !Array.isArray(bundledData[key]));
const unexpectedBanks = bundledKeys ? bundledKeys.filter(key => !Object.prototype.hasOwnProperty.call(banks, key)) : [];
const infoMarkup = /<\/?(?:script|b|i|u|em|strong|span|div|br|p|font)\b[^>]*>|\[(?:\/?(?:b|i|u|strong|em))\]/i;
const infoMarker = /\b(?:TODO|FIXME)\b|(?:^|\s)(?:CORRECTA|INCORRECTA|RESPUESTA)\s*:/;
const invalidQuestions = [];
const staleBanks = [];
const totalsByParcial = { 1: 0, 2: 0, 3: 0 };
const parcialByBank = {
  arquitectura: 1, 'acceso-medio': 1, ipv4: 1, unidad1: 1, unidad2: 1, unidad3: 1,
  'p2-unidad3': 2, 'p2-unidad4': 2,
  'p3-aplicacion': 3, 'p3-integradoras': 3, 'p3-nat-pat': 3,
  'p3-pregunteros': 3, 'p3-seguridad': 3, 'p3-tcp': 3, 'p3-voz-ip': 3
};

for (const [key, file] of Object.entries(banks)) {
  const sourceData = JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
  const questions = bundledData && bundledData[key];
  if (!Array.isArray(questions)) continue;
  if (JSON.stringify(questions) !== JSON.stringify(sourceData)) {
    staleBanks.push(key);
  }
  totalsByParcial[parcialByBank[key]] += questions.length;

  questions.forEach((question, index) => {
    const options = question && question.options;
    if (
      !question || typeof question.q !== 'string' || question.q.trim().length === 0 ||
      !Array.isArray(options) || options.length < 2 ||
      options.some(option => typeof option !== 'string' || option.trim().length === 0) ||
      !Number.isInteger(question.a) || question.a < 0 || question.a >= options.length ||
      typeof question.info !== 'string' || infoMarkup.test(question.info) || infoMarker.test(question.info)
    ) {
      invalidQuestions.push(`${key}[${index}]`);
    }
  });
}

if (missingBanks.length > 0) console.error('Missing embedded banks:', missingBanks.join(', '));
if (unexpectedBanks.length > 0) console.error('Unexpected embedded banks:', unexpectedBanks.join(', '));
if (staleBanks.length > 0) console.error('Embedded banks differ from their JSON source:', staleBanks.join(', '));
if (invalidQuestions.length > 0) console.error('Invalid question records:', invalidQuestions.join(', '));

console.log(`HTML IDs: ${htmlIds.length}; JS getElementById calls: ${getByIdMatches.length}; missing: ${missingIds.length}; duplicate HTML IDs: ${duplicateHtmlIds.length}`);
console.log(`Banks: ${bundledKeys ? bundledKeys.length : 0}; questions by parcial: ${JSON.stringify(totalsByParcial)}; invalid records: ${invalidQuestions.length}; stale banks: ${staleBanks.length}`);

if (
  missingIds.length > 0 || duplicateHtmlIds.length > 0 || missingBanks.length > 0 ||
  unexpectedBanks.length > 0 || staleBanks.length > 0 || invalidQuestions.length > 0
) {
  process.exitCode = 1;
} else {
  console.log('All IDs and embedded question banks are valid.');
}
