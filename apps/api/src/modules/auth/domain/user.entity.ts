export interface UserProps {
  id: string;
  email: string;
  passwordHash: string | null;
}

export class User {
  readonly id: string;
  readonly email: string;
  readonly passwordHash: string | null;

  private constructor(props: UserProps) {
    this.id = props.id;
    this.email = props.email;
    this.passwordHash = props.passwordHash;
  }

  static create(props: UserProps): User {
    if (props.id.trim() === '') {
      throw new Error('id is required');
    }
    if (props.email.trim() === '') {
      throw new Error('email is required');
    }
    if (props.passwordHash !== null && props.passwordHash.trim() === '') {
      throw new Error('passwordHash must not be empty');
    }
    return new User(props);
  }

  toString(): string {
    return `User(id=${this.id}, email=***, passwordHash=***)`;
  }
}
