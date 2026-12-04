const fs = require('fs');
const path = require('path');
const vm = require('vm');
const banks = require('./quiz-topics.js');
const { validateQuestionBank } = require('./quiz-bank-validation.js');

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
const missingUtilityScripts = ['quiz-topics.js', 'quiz-bank-validation.js', 'quiz-core.js', 'quiz-storage.js']
  .filter(file => !fs.existsSync(path.join(root, file)) || !html.includes(`<script src="${file}"></script>`));
const invalidQuestions = [];
const staleBanks = [];
const promptLocations = new Map();
const totalsByParcial = { 1: 0, 2: 0, 3: 0 };

for (const [key, topic] of Object.entries(banks)) {
  const sourceData = JSON.parse(fs.readFileSync(path.join(root, topic.file), 'utf8'));
  const validation = validateQuestionBank(sourceData, {
    requiredOptionCount: topic.requiredOptionCount
  });
  validation.errors.forEach(error => invalidQuestions.push(`${key}: ${error}`));
  const questions = bundledData && bundledData[key];
  if (!Array.isArray(questions)) continue;
  if (JSON.stringify(questions) !== JSON.stringify(sourceData)) {
    staleBanks.push(key);
  }
  totalsByParcial[topic.parcial] += questions.length;

  questions.forEach((question, index) => {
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
demoQuestions.demo[0].q = '¿Qué protocolo resuelve nombres en índice actualizado?';
if (coreContext.window.QuizCore.searchQuestions('índice actualizado', demoTopics, demoQuestions).length !== 1) {
  coreFailures.push('Search cache did not refresh after question content changed');
}
const validDemoBank = [{
  q: '¿Qué protocolo resuelve nombres?',
  options: ['DNS', 'HTTP', 'FTP', 'SSH'],
  a: 0,
  info: 'El servicio DNS resuelve nombres de dominio.'
}];
const validFiveChoiceBank = [{
  ...validDemoBank[0],
  options: ['DNS', 'HTTP', 'FTP', 'SSH', 'SMTP'],
  a: 4
}];
if (
  !validateQuestionBank(validDemoBank).valid ||
  !validateQuestionBank(validFiveChoiceBank).valid ||
  validateQuestionBank([{ ...validDemoBank[0], options: validDemoBank[0].options.slice(0, 3) }], {
    requiredOptionCount: 4
  }).valid
) {
  coreFailures.push('Configured question banks must enforce their exact option count');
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
