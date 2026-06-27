type Brand<T, Name extends string> = T & { readonly __brand: Name };

export type UserId = Brand<string, 'UserId'>;
export type GroupId = Brand<string, 'GroupId'>;
export type ItemId = Brand<string, 'ItemId'>;
export type InviteCode = Brand<string, 'InviteCode'>;

export type DomainError =
  | { readonly kind: 'NotFound'; readonly message: string }
  | { readonly kind: 'Unauthorized'; readonly message: string }
  | { readonly kind: 'Forbidden'; readonly message: string }
  | { readonly kind: 'ValidationFailed'; readonly message: string }
  | { readonly kind: 'Conflict'; readonly message: string }
  | { readonly kind: 'PersistenceError'; readonly message: string };
