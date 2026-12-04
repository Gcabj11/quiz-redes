(function (root, factory) {
  const validation = factory();
  if (root) root.QuizBankValidation = validation;
  if (typeof module !== 'undefined' && module.exports) module.exports = validation;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  const expectedKeys = ['a', 'info', 'options', 'q'];
  const infoMarkup = /<\/?(?:script|b|i|u|em|strong|span|div|br|p|font)\b[^>]*>|\[(?:\/?(?:b|i|u|strong|em))\]/i;
  const infoMarker = /\b(?:TODO|FIXME)\b|(?:^|\s)(?:CORRECTA|INCORRECTA|RESPUESTA)\s*:/;

  function validateQuestionBank(bank, { requiredOptionCount } = {}) {
    const errors = [];
    if (!Array.isArray(bank) || bank.length === 0) {
      return { valid: false, errors: ['El archivo debe contener un arreglo de preguntas no vacío.'] };
    }

    bank.forEach((question, index) => {
      const label = `Pregunta ${index + 1}`;
      if (!question || typeof question !== 'object' || Array.isArray(question)) {
        errors.push(`${label}: debe ser un objeto.`);
        return;
      }

      const keys = Object.keys(question).sort();
      if (keys.length !== expectedKeys.length || keys.some((key, keyIndex) => key !== expectedKeys[keyIndex])) {
        errors.push(`${label}: debe tener exactamente las claves q, options, a e info.`);
      }
      if (typeof question.q !== 'string' || question.q.trim().length === 0) {
        errors.push(`${label}: q debe ser un texto no vacío.`);
      }
      if (
        !Array.isArray(question.options) ||
        question.options.length < 2 ||
        (requiredOptionCount !== undefined && question.options.length !== requiredOptionCount) ||
        question.options.some(option => typeof option !== 'string' || option.trim().length === 0)
      ) {
        const requiredText = requiredOptionCount === undefined
          ? 'al menos dos'
          : `exactamente ${requiredOptionCount}`;
        errors.push(`${label}: options debe contener ${requiredText} textos no vacíos.`);
      } else if (new Set(question.options.map(option => option.trim().toLocaleLowerCase('es'))).size !== question.options.length) {
        errors.push(`${label}: las opciones deben ser distintas.`);
      }
      if (
        !Number.isInteger(question.a) ||
        question.a < 0 ||
        !Array.isArray(question.options) ||
        question.a >= question.options.length
      ) {
        errors.push(`${label}: a debe ser un índice entero dentro de options.`);
      }
      if (typeof question.info !== 'string') {
        errors.push(`${label}: info debe ser un texto.`);
      } else if (infoMarkup.test(question.info) || infoMarker.test(question.info)) {
        errors.push(`${label}: info no debe contener marcado ni marcas de respuesta pendientes.`);
      }
    });

    return { valid: errors.length === 0, errors };
  }

  return Object.freeze({ validateQuestionBank });
});
