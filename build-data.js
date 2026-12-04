const fs = require('fs');
const path = require('path');
const topics = require('./quiz-topics.js');
const { validateQuestionBank } = require('./quiz-bank-validation.js');

const banks = {};
for (const [topicId, topic] of Object.entries(topics)) {
  const sourcePath = path.join(__dirname, topic.file);
  const questions = JSON.parse(fs.readFileSync(sourcePath, 'utf8'));
  const validation = validateQuestionBank(questions, {
    requiredOptionCount: topic.requiredOptionCount
  });
  if (!validation.valid) {
    throw new Error(`${topic.file} no es un banco válido:\n${validation.errors.join('\n')}`);
  }
  banks[topicId] = questions;
}

const output = `window.REDES_DATA = ${JSON.stringify(banks)};\n`;
fs.writeFileSync(path.join(__dirname, 'data.js'), output, 'utf8');
console.log(`Generado data.js: ${Object.keys(banks).length} bancos, ${Object.values(banks).reduce((total, bank) => total + bank.length, 0)} preguntas.`);
