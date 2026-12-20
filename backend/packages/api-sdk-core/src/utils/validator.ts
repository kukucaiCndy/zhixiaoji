// ========== 验证器基础 ==========

export interface ValidationErrorItem {
  field: string;
  message: string;
}

export class ValidationResult {
  constructor(
    public readonly isValid: boolean,
    public readonly errors: ValidationErrorItem[] = []
  ) {}

  static success(): ValidationResult {
    return new ValidationResult(true);
  }

  static failure(errors: ValidationErrorItem[]): ValidationResult {
    return new ValidationResult(false, errors);
  }

  getErrorMessage(): string {
    return this.errors.map(e => `${e.field}: ${e.message}`).join('; ');
  }
}

export function validateRequired(value: any, fieldName: string): ValidationErrorItem | null {
  if (value === undefined || value === null || value === '') {
    return { field: fieldName, message: `${fieldName} 不能为空` };
  }
  return null;
}

export function validateString(value: any, fieldName: string, minLength?: number, maxLength?: number): ValidationErrorItem | null {
  if (value === undefined || value === null) return null;

  if (typeof value !== 'string') {
    return { field: fieldName, message: `${fieldName} 必须是字符串` };
  }

  if (minLength !== undefined && value.length < minLength) {
    return { field: fieldName, message: `${fieldName} 最少 ${minLength} 个字符` };
  }

  if (maxLength !== undefined && value.length > maxLength) {
    return { field: fieldName, message: `${fieldName} 最多 ${maxLength} 个字符` };
  }

  return null;
}

export function validateEmail(value: any, fieldName: string): ValidationErrorItem | null {
  if (value === undefined || value === null) return null;

  if (typeof value !== 'string') {
    return { field: fieldName, message: `${fieldName} 必须是字符串` };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(value)) {
    return { field: fieldName, message: `${fieldName} 必须是有效的邮箱地址` };
  }

  return null;
}

export function validateUrl(value: any, fieldName: string): ValidationErrorItem | null {
  if (value === undefined || value === null) return null;

  if (typeof value !== 'string') {
    return { field: fieldName, message: `${fieldName} 必须是字符串` };
  }

  const urlRegex = /^https?:\/\/.+/;
  if (!urlRegex.test(value)) {
    return { field: fieldName, message: `${fieldName} 必须是有效的 URL 地址（以 http:// 或 https:// 开头）` };
  }

  return null;
}

export function validateEnum(value: any, fieldName: string, allowedValues: string[]): ValidationErrorItem | null {
  if (value === undefined || value === null) return null;

  if (allowedValues.indexOf(value) === -1) {
    return { field: fieldName, message: `${fieldName} 必须是以下值之一: ${allowedValues.join(', ')}` };
  }

  return null;
}

export function validateDateString(value: any, fieldName: string): ValidationErrorItem | null {
  if (value === undefined || value === null) return null;

  if (typeof value !== 'string') {
    return { field: fieldName, message: `${fieldName} 必须是字符串` };
  }

  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(value)) {
    return { field: fieldName, message: `${fieldName} 必须是有效的日期格式（YYYY-MM-DD）` };
  }

  const date = new Date(value);
  if (isNaN(date.getTime())) {
    return { field: fieldName, message: `${fieldName} 是无效的日期` };
  }

  return null;
}

export function validateUuid(value: any, fieldName: string): ValidationErrorItem | null {
  if (value === undefined || value === null) return null;

  if (typeof value !== 'string') {
    return { field: fieldName, message: `${fieldName} 必须是字符串` };
  }

  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(value)) {
    return { field: fieldName, message: `${fieldName} 必须是有效的 UUID 格式` };
  }

  return null;
}

export function validatePositiveInteger(value: any, fieldName: string): ValidationErrorItem | null {
  if (value === undefined || value === null) return null;

  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1) {
    return { field: fieldName, message: `${fieldName} 必须是正整数` };
  }

  return null;
}

export function validateIntegerRange(value: any, fieldName: string, min: number, max: number): ValidationErrorItem | null {
  if (value === undefined || value === null) return null;

  if (typeof value !== 'number' || !Number.isInteger(value)) {
    return { field: fieldName, message: `${fieldName} 必须是整数` };
  }

  if (value < min) {
    return { field: fieldName, message: `${fieldName} 不能小于 ${min}` };
  }

  if (value > max) {
    return { field: fieldName, message: `${fieldName} 不能大于 ${max}` };
  }

  return null;
}

export function combineValidations(...errors: (ValidationErrorItem | null)[]): ValidationResult {
  const actualErrors = errors.filter((e): e is ValidationErrorItem => e !== null);
  if (actualErrors.length === 0) {
    return ValidationResult.success();
  }
  return ValidationResult.failure(actualErrors);
}
