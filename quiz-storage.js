(function (root) {
  const warned = new Set();

  function warnOnce(key, operation, error) {
    const warningKey = `${operation}:${key}`;
    if (warned.has(warningKey)) return;
    warned.add(warningKey);
    console.warn(`[Quiz] No se pudo ${operation} "${key}".`, error);
  }

  function get(key) {
    try {
      return root.localStorage.getItem(key);
    } catch (error) {
      warnOnce(key, 'leer', error);
      return null;
    }
  }

  function getJSON(key, fallback, isValid) {
    const raw = get(key);
    if (raw === null) return fallback;

    let value;
    try {
      value = JSON.parse(raw);
    } catch (error) {
      warnOnce(key, 'interpretar datos guardados', error);
      return fallback;
    }
    if (isValid && !isValid(value)) {
      warnOnce(key, 'validar datos guardados', new TypeError('Formato inesperado'));
      return fallback;
    }
    return value;
  }

  function set(key, value) {
    try {
      root.localStorage.setItem(key, String(value));
      return true;
    } catch (error) {
      warnOnce(key, 'guardar', error);
      return false;
    }
  }

  function setJSON(key, value) {
    try {
      const serialized = JSON.stringify(value);
      if (typeof serialized !== 'string') throw new TypeError('El valor no se puede serializar como JSON');
      return set(key, serialized);
    } catch (error) {
      warnOnce(key, 'serializar datos para guardar', error);
      return false;
    }
  }

  function remove(key) {
    try {
      root.localStorage.removeItem(key);
      return true;
    } catch (error) {
      warnOnce(key, 'eliminar', error);
      return false;
    }
  }

  root.QuizStorage = Object.freeze({ get, getJSON, set, setJSON, remove });
})(window);
