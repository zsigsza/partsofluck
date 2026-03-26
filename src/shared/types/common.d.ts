type Writeable<T> = { -readonly [P in keyof T]: T[P] };
type DeepWriteable<T> = { -readonly [P in keyof T]: DeepWriteable<T[P]> };

type Identity<T> = { [K in keyof T]: T[K] } & {};

/**
 * This is just a string, but annotated that this user id is a string.
 */
type StringUserId = Identity<string>;
