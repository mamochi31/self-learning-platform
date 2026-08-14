export abstract class AuthDomainException extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class DuplicateEmailException extends AuthDomainException {
  constructor() {
    super('Duplicate email');
  }
}

export class AuthenticationFailedException extends AuthDomainException {
  constructor() {
    super('Authentication failed');
  }
}

export class UserNotFoundException extends AuthDomainException {
  constructor() {
    super('User not found');
  }
}
