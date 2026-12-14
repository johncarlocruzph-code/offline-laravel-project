import { API_URL } from '../constants/api';

export type AuthUser = {
  id: number;
  name: string;
  email: string;
};

export type Item = {
  id: number;
  name: string;
  description: string;
  location: string;
  status: 'lost' | 'found' | 'claimed';
  created_at: string;
  updated_at: string;
};

type AuthResponse = {
  user: AuthUser;
  token: string;
};

type ValidationErrors = Record<string, string[]>;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly errors: ValidationErrors | null = null,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function parseValidationErrors(value: unknown): ValidationErrors | null {
  if (!isRecord(value)) {
    return null;
  }

  const errors: ValidationErrors = {};
  for (const [field, messages] of Object.entries(value)) {
    if (!Array.isArray(messages) || !messages.every((message) => typeof message === 'string')) {
      return null;
    }
    errors[field] = messages;
  }

  return errors;
}

function parseAuthResponse(value: unknown): AuthResponse {
  if (!isRecord(value) || typeof value.token !== 'string' || !isRecord(value.user)) {
    throw new Error('The server returned an invalid authentication response.');
  }

  const { id, name, email } = value.user;
  if (typeof id !== 'number' || typeof name !== 'string' || typeof email !== 'string') {
    throw new Error('The server returned an invalid authentication response.');
  }

  return { token: value.token, user: { id, name, email } };
}

async function authenticate(
  endpoint: '/login' | '/register',
  details: Record<string, string>,
): Promise<AuthResponse> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(details),
  });
  const payload: unknown = await response.json();

  if (!response.ok) {
    const body = isRecord(payload) ? payload : null;
    const message =
      body && typeof body.message === 'string'
        ? body.message
        : `The request failed with status ${response.status}.`;
    throw new ApiError(message, response.status, parseValidationErrors(body?.errors));
  }

  return parseAuthResponse(payload);
}

export function login(email: string, password: string): Promise<AuthResponse> {
  return authenticate('/login', { email, password });
}

export function register(name: string, email: string, password: string): Promise<AuthResponse> {
  return authenticate('/register', { name, email, password });
}

export async function apiRequest<T>(
  path: string,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET',
  body?: object,
  token?: string | null,
): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const details = isRecord(payload) ? payload : null;
    const message =
      details && typeof details.message === 'string'
        ? details.message
        : `The request failed with status ${response.status}.`;
    throw new ApiError(message, response.status, parseValidationErrors(details?.errors));
  }

  return payload as T;
}