export const generateId = (prefix) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;

export const generateNumericId = () => Date.now() + Math.random();
