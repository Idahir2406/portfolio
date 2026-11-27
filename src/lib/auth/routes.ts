export const LOGIN_PATH = '/admin/login';

export const LOGIN_ERRORS = {
  'invalid-credentials': 'Email or password is incorrect.',
  'not-admin': 'This account does not have admin access.',
  'missing-fields': 'Enter your email and password.',
  'server': 'Could not reach the auth server. Try again.',
} as const;

export type LoginErrorCode = keyof typeof LOGIN_ERRORS;

export function isLoginErrorCode(value: string | null): value is LoginErrorCode {
  return value !== null && value in LOGIN_ERRORS;
}

export function loginRedirect(error?: LoginErrorCode): string {
  return error ? `${LOGIN_PATH}?error=${error}` : LOGIN_PATH;
}
