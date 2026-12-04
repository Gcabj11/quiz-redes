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
const coreContext = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'quiz-core.js'), 'utf8'), coreContext, {
  filename: 'quiz-core.js'
});
const storageValues = new Map();
const storageWarnings = [];
const storageContext = {
  window: {
    localStorage: {
      getItem: key => storageValues.has(key) ? storageValues.get(key) : null,
      setItem: (key, value) => storageValues.set(key, String(value)),
      removeItem: key => storageValues.delete(key)
    }
  },
  console: { warn: (...args) => storageWarnings.push(args) }
};
vm.runInNewContext(fs.readFileSync(path.join(root, 'quiz-storage.js'), 'utf8'), storageContext, {
  filename: 'quiz-storage.js'
});
const bundledKeys = bundledData && Object.keys(bundledData);
const missingBanks = Object.keys(banks).filter(key => !bundledData || !Array.isArray(bundledData[key]));
const unexpectedBanks = bundledKeys ? bundledKeys.filter(key => !Object.prototype.hasOwnProperty.call(banks, key)) : [];
const missingUtilityScripts = ['quiz-core.js', 'quiz-storage.js'].filter(file => !fs.existsSync(path.join(root, file)) || !html.includes(`<script src="${file}"></script>`));
const infoMarkup = /<\/?(?:script|b|i|u|em|strong|span|div|br|p|font)\b[^>]*>|\[(?:\/?(?:b|i|u|strong|em))\]/i;
const infoMarker = /\b(?:TODO|FIXME)\b|(?:^|\s)(?:CORRECTA|INCORRECTA|RESPUESTA)\s*:/;
const invalidQuestions = [];
const staleBanks = [];
const promptLocations = new Map();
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
      typeof question.info !== 'string' || infoMarkup.test(question.info) || infoMarker.test(question.info) ||
      new Set(options.map(option => option.trim().toLocaleLowerCase('es'))).size !== options.length
    ) {
      invalidQuestions.push(`${key}[${index}]`);
    }
    if (question && typeof question.q === 'string') {
      const prompt = question.q.normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLocaleLowerCase('es')
        .replace(/[^\p{L}\p{N}]+/gu, ' ')
        .trim();
      if (!promptLocations.has(prompt)) promptLocations.set(prompt, []);
      promptLocations.get(prompt).push(`${key}[${index}]`);
    }
  });
}

const repeatedPrompts = [...promptLocations.entries()]
  .filter(([, locations]) => locations.length > 1)
  .map(([prompt, locations]) => ({ prompt, locations }));

const coreFailures = [];
const demoTopics = { demo: { title: 'Capa de Aplicación', parcial: 3 } };
const demoQuestions = {
  demo: [{ q: '¿Qué protocolo resuelve nombres?', options: ['DNS', 'HTTP alternativo'], a: 0, info: 'El servicio DNS resuelve nombres de dominio.' }]
};
if (coreContext.window.QuizCore.normalizeSearchText('APLICACIÓN') !== 'aplicacion') {
  coreFailures.push('Search normalization does not ignore accents');
}
if (coreContext.window.QuizCore.searchQuestions('aplicacion', demoTopics, demoQuestions).length !== 1) {
  coreFailures.push('Accent-insensitive topic search failed');
}
if (coreContext.window.QuizCore.searchQuestions('http alternativo', demoTopics, demoQuestions).length !== 1) {
  coreFailures.push('Search did not include non-correct options');
}
const sampleSizes = { small: [{}], large: Array.from({ length: 9 }, () => ({})) };
const weighted = coreContext.window.QuizCore.computeWeightedCounts(['small', 'large'], sampleSizes, 3);
if (Object.values(weighted).reduce((sum, count) => sum + count, 0) !== 3 || weighted.small > 1) {
  coreFailures.push('Weighted allocation did not respect target or bank capacity');
}
const capped = coreContext.window.QuizCore.computeWeightedCounts(['small', 'large'], sampleSizes, 20);
if (Object.values(capped).reduce((sum, count) => sum + count, 0) !== 10) {
  coreFailures.push('Weighted allocation did not cap at available questions');
}
const expressCounts = coreContext.window.QuizCore.computeWeightedCounts(
  Object.keys(bundledData),
  bundledData,
  20
);
if (
  Object.values(expressCounts).reduce((sum, count) => sum + count, 0) !== 20 ||
  Object.values(expressCounts).some(count => count < 1)
) {
  coreFailures.push('Express weighted quiz must contain 20 questions and cover every available topic');
}

storageValues.set('corrupt', '{bad json');
if (JSON.stringify(storageContext.window.QuizStorage.getJSON('corrupt', [])) !== '[]') {
  coreFailures.push('Corrupt stored JSON did not return its fallback');
}
storageContext.window.QuizStorage.setJSON('roundtrip', { ok: true });
if (!storageContext.window.QuizStorage.getJSON('roundtrip', {}).ok) {
  coreFailures.push('JSON storage round-trip failed');
}
storageContext.window.QuizStorage.remove('roundtrip');
if (storageValues.has('roundtrip') || storageWarnings.length === 0) {
  coreFailures.push('Storage removal or corrupt-data warning failed');
}
const blockedStorageWindow = {};
Object.defineProperty(blockedStorageWindow, 'localStorage', {
  get() {
    throw new Error('Storage disabled');
  }
});
const blockedStorageContext = {
  window: blockedStorageWindow,
  console: { warn() {} }
};
vm.runInNewContext(fs.readFileSync(path.join(root, 'quiz-storage.js'), 'utf8'), blockedStorageContext, {
  filename: 'quiz-storage-blocked-test.js'
});
if (
  blockedStorageContext.window.QuizStorage.get('key') !== null ||
  blockedStorageContext.window.QuizStorage.set('key', 'value') !== false ||
  blockedStorageContext.window.QuizStorage.remove('key') !== false
) {
  coreFailures.push('Unavailable localStorage should fail safely');
}

if (missingBanks.length > 0) console.error('Missing embedded banks:', missingBanks.join(', '));
if (unexpectedBanks.length > 0) console.error('Unexpected embedded banks:', unexpectedBanks.join(', '));
if (staleBanks.length > 0) console.error('Embedded banks differ from their JSON source:', staleBanks.join(', '));
if (invalidQuestions.length > 0) console.error('Invalid question records:', invalidQuestions.join(', '));
if (missingUtilityScripts.length > 0) console.error('Missing or unreferenced utility scripts:', missingUtilityScripts.join(', '));
if (coreFailures.length > 0) console.error('Utility checks failed:', coreFailures.join('; '));

console.log(`HTML IDs: ${htmlIds.length}; JS getElementById calls: ${getByIdMatches.length}; missing: ${missingIds.length}; duplicate HTML IDs: ${duplicateHtmlIds.length}`);
console.log(`Banks: ${bundledKeys ? bundledKeys.length : 0}; questions by parcial: ${JSON.stringify(totalsByParcial)}; invalid records: ${invalidQuestions.length}; stale banks: ${staleBanks.length}`);
console.log(`Repeated prompt groups retained across topics: ${repeatedPrompts.length}`);
repeatedPrompts.forEach(({ prompt, locations }) => {
  console.log(`  ${prompt}: ${locations.join(', ')}`);
});

if (
  missingIds.length > 0 || duplicateHtmlIds.length > 0 || missingBanks.length > 0 ||
  unexpectedBanks.length > 0 || staleBanks.length > 0 || invalidQuestions.length > 0 ||
  missingUtilityScripts.length > 0 || coreFailures.length > 0
) {
  process.exitCode = 1;
} else {
  console.log('All IDs and embedded question banks are valid.');
}
