import { PublicUser } from '../application/public-user';
import { AuthUserResponse } from './auth-user.response';

describe('AuthUserResponse', () => {
  it('should map only id and email', () => {
    const user: PublicUser = { id: 'user-1', email: 'user@example.com' };

    const response = AuthUserResponse.from(user);

    expect(Object.keys(response).sort()).toEqual(['email', 'id']);
    expect(response).toEqual(user);
  });
});
