const { sendError } = require('../utils/response.utils');

const PATTERNS = Object.freeze({
  name: /^[A-Za-z ]{2,50}$/,
  email: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/,
  phone: /^[6-9]\d{9}$/,
  password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).{8,100}$/,
  trainNumber: /^\d{5}$/,
  station: /^[A-Za-z][A-Za-z -]{0,48}[A-Za-z]$/,
  date: /^\d{4}-\d{2}-\d{2}$/,
  time: /^([01]\d|2[0-3]):[0-5]\d$/,
  id: /^[A-Za-z0-9-]+$/,
  pnr: /^[A-Za-z0-9]{10}$/,
  positiveInt: /^[1-9]\d*$/,
  age: /^(?:[1-9]\d?|1[01]\d|120)$/,
  fare: /^(?:[1-9]\d*(?:\.\d{1,2})?|0?\.\d{1,2})$/,
  role: /^(customer|admin)$/,
  gender: /^(M|F|O|MALE|FEMALE|OTHER)$/i,
  trainStatus: /^(ACTIVE|INACTIVE)$/,
  bookingStatus: /^(CONFIRMED|CANCELLED)$/,
  refundStatus: /^(PENDING|APPROVED|REJECTED)$/,
  refundDecision: /^(APPROVED|REJECTED)$/,
  runningDay: /^[0-6]$/,
  title: /^[^\x00-\x08\x0B\x0C\x0E-\x1F]{3,120}$/,
  message: /^[\s\S]{3,1000}$/,
  remarks: /^[^\x00-\x08\x0B\x0C\x0E-\x1F]{2,300}$/,
  adminKey: /^\S{4,128}$/,
  nonEmptyText: /^\S[\s\S]{0,199}$/
});

const isValidCalendarDate = (dateStr) => {
  if (!PATTERNS.date.test(dateStr)) {
    return false;
  }
  const parts = dateStr.split('-');
  const year = Number.parseInt(parts[0], 10);
  const month = Number.parseInt(parts[1], 10);
  const day = Number.parseInt(parts[2], 10);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

const isPlainObject = (value) => (
  value !== null &&
  typeof value === 'object' &&
  !Array.isArray(value)
);

const normalizeValue = (value, rule) => {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (rule && rule.coerce === 'int') {
      return Number.parseInt(trimmed, 10);
    }
    if (rule && rule.coerce === 'float') {
      return Number.parseFloat(trimmed);
    }
    return trimmed;
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  return value;
};

const validateObjectAgainstSchema = (input, schemaRules, prefix = '') => {
  const errors = [];
  const sanitized = {};

  if (!isPlainObject(input)) {
    errors.push({
      field: prefix || 'body',
      message: 'Input must be a JSON object'
    });
    return { errors, sanitized };
  }

  const allowedKeys = Object.keys(schemaRules);
  const inputKeys = Object.keys(input);

  inputKeys.forEach((key) => {
    if (!allowedKeys.includes(key)) {
      const fieldPath = prefix ? `${prefix}.${key}` : key;
      errors.push({
        field: fieldPath,
        message: `Unknown field: ${key}`
      });
    }
  });

  allowedKeys.forEach((field) => {
    const rule = schemaRules[field];
    const fieldPath = prefix ? `${prefix}.${field}` : field;
    const rawValue = input[field];
    const isMissing = (
      rawValue === undefined ||
      rawValue === null ||
      (typeof rawValue === 'string' && rawValue.trim() === '')
    );

    if (isMissing) {
      if (rule.required) {
        errors.push({
          field: fieldPath,
          message: rule.requiredMessage || `${field} is required`
        });
      }
      return;
    }

    if (rule.type === 'array') {
      if (!Array.isArray(rawValue)) {
        errors.push({
          field: fieldPath,
          message: rule.message || `${field} must be an array`
        });
        return;
      }

      if (rule.minItems && rawValue.length < rule.minItems) {
        errors.push({
          field: fieldPath,
          message: `${field} must contain at least ${rule.minItems} item(s)`
        });
        return;
      }

      if (rule.maxItems && rawValue.length > rule.maxItems) {
        errors.push({
          field: fieldPath,
          message: `${field} must contain at most ${rule.maxItems} item(s)`
        });
        return;
      }

      const cleanedItems = [];
      rawValue.forEach((item, index) => {
        const itemPath = `${fieldPath}[${index}]`;
        if (rule.itemSchema) {
          const nested = validateObjectAgainstSchema(item, rule.itemSchema, itemPath);
          if (nested.errors.length > 0) {
            errors.push(...nested.errors);
          } else {
            cleanedItems.push(nested.sanitized);
          }
          return;
        }

        if (rule.itemPattern) {
          if (typeof item !== 'string' && typeof item !== 'number') {
            errors.push({
              field: itemPath,
              message: rule.itemMessage || `${itemPath} has an invalid value`
            });
            return;
          }
          const strItem = String(item).trim();
          if (!rule.itemPattern.test(strItem)) {
            errors.push({
              field: itemPath,
              message: rule.itemMessage || `${itemPath} has an invalid format`
            });
            return;
          }
          cleanedItems.push(normalizeValue(strItem, { coerce: rule.itemCoerce }));
        }
      });

      sanitized[field] = cleanedItems;
      return;
    }

    if (typeof rawValue !== 'string' && typeof rawValue !== 'number') {
      errors.push({
        field: fieldPath,
        message: rule.message || `${field} has an invalid type`
      });
      return;
    }

    const stringValue = typeof rawValue === 'string' ? rawValue.trim() : String(rawValue);

    if (rule.pattern && !rule.pattern.test(stringValue)) {
      errors.push({
        field: fieldPath,
        message: rule.message || `${field} format is invalid`
      });
      return;
    }

    if (rule.validate && !rule.validate(stringValue)) {
      errors.push({
        field: fieldPath,
        message: rule.message || `${field} is invalid`
      });
      return;
    }

    sanitized[field] = normalizeValue(stringValue, rule);
  });

  return { errors, sanitized };
};

const createValidator = (source, schemaRules) => (req, res, next) => {
  const { errors, sanitized } = validateObjectAgainstSchema(req[source], schemaRules);
  if (errors.length > 0) {
    return sendError(res, 400, 'Validation failed', errors);
  }
  req[source] = sanitized;
  return next();
};

const validateBody = (schemaRules) => createValidator('body', schemaRules);
const validateParams = (schemaRules) => createValidator('params', schemaRules);
const validateQuery = (schemaRules) => createValidator('query', schemaRules);

module.exports = {
  PATTERNS,
  isValidCalendarDate,
  validateBody,
  validateParams,
  validateQuery
};
