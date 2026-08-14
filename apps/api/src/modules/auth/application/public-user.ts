export interface PublicUser {
  id: string;
  email: string;
}

export function toPublicUser(user: { id: string; email: string }): PublicUser {
  return {
    id: user.id,
    email: user.email,
  };
}
