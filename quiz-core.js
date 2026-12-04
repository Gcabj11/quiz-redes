(function (root) {
  const searchTextCache = new WeakMap();

  function normalizeSearchText(value) {
    return String(value || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase('es')
      .trim();
  }

  function getSearchableText(topic, question) {
    const options = Array.isArray(question.options) ? question.options : [];
    const cached = searchTextCache.get(question);
    if (
      cached &&
      cached.topicTitle === topic.title &&
      cached.question === question.q &&
      cached.info === question.info &&
      cached.options.length === options.length &&
      cached.options.every((option, index) => option === options[index])
    ) {
      return cached.text;
    }

    const text = normalizeSearchText([
      topic.title,
      question.q,
      question.info,
      ...options
    ].join(' '));
    searchTextCache.set(question, {
      topicTitle: topic.title,
      question: question.q,
      info: question.info,
      options: [...options],
      text
    });
    return text;
  }

  function searchQuestions(query, topics, questionBanks) {
    const terms = normalizeSearchText(query).split(/\s+/).filter(Boolean);
    if (terms.length === 0) return [];

    const matches = [];
    Object.keys(topics).forEach(topicId => {
      const topic = topics[topicId];
      const questions = questionBanks[topicId] || [];
      questions.forEach(question => {
        const searchableText = getSearchableText(topic, question);
        if (!terms.every(term => searchableText.includes(term))) return;

        matches.push({
          topicId,
          topicTitle: topic.title,
          parcial: topic.parcial,
          q: question.q,
          options: question.options,
          a: question.a,
          info: question.info || 'Sin explicación adicional.',
          correctText: question.options[question.a] || ''
        });
      });
    });
    return matches;
  }

  function computeWeightedCounts(loadedKeys, questionBanks, targetCount) {
    const sizes = loadedKeys.map(key => Math.max(0, questionBanks[key].length));
    const totalAvailable = sizes.reduce((total, size) => total + size, 0);
    const target = Math.min(Math.max(0, Math.floor(Number(targetCount) || 0)), totalAvailable);
    const counts = Object.fromEntries(loadedKeys.map(key => [key, 0]));
    if (target === 0 || totalAvailable === 0) return counts;

    const activeKeys = loadedKeys.filter((key, index) => sizes[index] > 0);
    const minimumPerTopic = target >= activeKeys.length ? 1 : 0;
    activeKeys.forEach(key => { counts[key] = minimumPerTopic; });

    const remainingTarget = target - (minimumPerTopic * activeKeys.length);
    const remainingCapacity = activeKeys.reduce((total, key) => {
      return total + questionBanks[key].length - minimumPerTopic;
    }, 0);
    if (remainingTarget === 0 || remainingCapacity === 0) return counts;

    const remainders = [];
    let assigned = 0;
    activeKeys.forEach((key, index) => {
      const capacity = questionBanks[key].length - minimumPerTopic;
      const exact = (capacity / remainingCapacity) * remainingTarget;
      const base = Math.floor(exact);
      counts[key] += base;
      assigned += base;
      remainders.push({ key, fraction: exact - base, index });
    });

    remainders.sort((a, b) => b.fraction - a.fraction || a.index - b.index);
    for (let index = 0; assigned < remainingTarget; index++, assigned++) {
      counts[remainders[index % remainders.length].key]++;
    }
    return counts;
  }

  root.QuizCore = Object.freeze({
    normalizeSearchText,
    searchQuestions,
    computeWeightedCounts
  });
})(window);
