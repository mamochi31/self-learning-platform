export class InvalidTokenError extends Error {
  constructor() {
    super('Invalid token');
    this.name = 'InvalidTokenError';
  }
}

export interface ITokenService {
  sign(userId: string): string;
  verify(token: string): string;
}

export const ITokenService = Symbol('ITokenService');
