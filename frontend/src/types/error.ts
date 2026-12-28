export type ErrorCode =
  | 'INVALID_INPUT'
  | 'UNAUTHENTICATED'
  | 'LOGIN_FAILED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'EMAIL_TAKEN'
  | 'EXPRESSION_DUPLICATED'
  | 'INTERNAL_ERROR';

export type ErrorRes = {
  code: ErrorCode;
  message: string;
  fieldErrors: { field: string; message: string }[];
};
