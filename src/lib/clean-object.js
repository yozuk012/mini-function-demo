/**
 * Bersihkan object dari nilai yang tidak diperlukan.
 *
 * Secara default menghapus:
 * - null
 * - undefined
 * - string kosong ""
 *
 * Contoh:
 * cleanObject({
 *   name: 'Achmad',
 *   email: null,
 *   phone: undefined,
 *   bio: '',
 * })
 *
 * Hasil:
 * {
 *   name: 'Achmad'
 * }
 */

const REMOVE_KEY = Symbol('REMOVE_KEY');

const DEFAULT_OPTIONS = {
  deep: true,
  removeNull: true,
  removeUndefined: true,
  removeEmptyStrings: true,
  removeWhitespaceOnlyStrings: false,
  trimStrings: false,
  removeNaN: false,
  removeEmptyArrays: false,
  removeEmptyObjects: false,
  preserveKeys: [],
};

export function cleanObject(value, options = {}) {
  const config = {
    ...DEFAULT_OPTIONS,
    ...options,
  };

  if (Array.isArray(value)) {
    const cleanedArray = cleanArray(value, config, new WeakMap());

    return cleanedArray === REMOVE_KEY ? [] : cleanedArray;
  }

  if (!isPlainObject(value)) {
    return value;
  }

  const cleanedObject = cleanPlainObject(value, config, true, new WeakMap());

  return cleanedObject === REMOVE_KEY ? {} : cleanedObject;
}

function cleanPlainObject(obj, config, isRoot, seen) {
  if (seen.has(obj)) {
    return seen.get(obj);
  }

  const result = {};

  seen.set(obj, result);

  for (const [key, value] of Object.entries(obj)) {
    if (shouldPreserveKey(key, value, config)) {
      result[key] = value;
      continue;
    }

    let currentValue = value;

    if (typeof currentValue === 'string' && config.trimStrings) {
      currentValue = currentValue.trim();
    }

    if (shouldRemoveValue(currentValue, config)) {
      continue;
    }

    let cleanedValue;

    if (config.deep && isPlainObject(currentValue)) {
      cleanedValue = cleanPlainObject(currentValue, config, false, seen);
    } else if (config.deep && Array.isArray(currentValue)) {
      cleanedValue = cleanArray(currentValue, config, seen);
    } else {
      cleanedValue = currentValue;
    }

    if (cleanedValue === REMOVE_KEY) {
      continue;
    }

    result[key] = cleanedValue;
  }

  if (
    !isRoot &&
    config.removeEmptyObjects &&
    Object.keys(result).length === 0
  ) {
    return REMOVE_KEY;
  }

  return result;
}

function cleanArray(array, config, seen) {
  if (seen.has(array)) {
    return seen.get(array);
  }

  const result = [];

  seen.set(array, result);

  for (const item of array) {
    let currentItem = item;

    if (typeof currentItem === 'string' && config.trimStrings) {
      currentItem = currentItem.trim();
    }

    if (config.deep && isPlainObject(currentItem)) {
      const cleanedObject = cleanPlainObject(
        currentItem,
        config,
        false,
        seen
      );

      if (cleanedObject !== REMOVE_KEY) {
        result.push(cleanedObject);
      }
    } else if (config.deep && Array.isArray(currentItem)) {
      const cleanedArray = cleanArray(currentItem, config, seen);

      if (cleanedArray !== REMOVE_KEY) {
        result.push(cleanedArray);
      }
    } else {
      result.push(currentItem);
    }
  }

  if (config.removeEmptyArrays && result.length === 0) {
    return REMOVE_KEY;
  }

  return result;
}

function shouldRemoveValue(value, config) {
  if (value === undefined) {
    return config.removeUndefined;
  }

  if (value === null) {
    return config.removeNull;
  }

  if (typeof value === 'string') {
    if (config.removeEmptyStrings && value === '') {
      return true;
    }

    if (config.removeWhitespaceOnlyStrings && value.trim() === '') {
      return true;
    }
  }

  if (typeof value === 'number' && Number.isNaN(value)) {
    return config.removeNaN;
  }

  return false;
}

function shouldPreserveKey(key, value, config) {
  if (Array.isArray(config.preserveKeys)) {
    return config.preserveKeys.includes(key);
  }

  if (typeof config.preserveKeys === 'function') {
    return Boolean(config.preserveKeys(key, value));
  }

  return false;
}

function isPlainObject(value) {
  return Object.prototype.toString.call(value) === '[object Object]';
}

export default cleanObject;