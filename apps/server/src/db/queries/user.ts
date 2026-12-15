import { query } from "../pool.ts";

// Postgres folds unquoted camelCase columns to lowercase, so raw rows come
// back keyed `userid`, `passwordhash`, etc. Normalize once at this boundary
// so callers only ever see camelCase.

export type UserRow = {
  userId: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt?: string;
};

type RawUserRow = {
  userid: string;
  name: string;
  email: string;
  passwordhash: string;
  createdat?: string;
};

function normalizeUserRow(row: RawUserRow): UserRow {
  return {
    userId: row.userid,
    name: row.name,
    email: row.email,
    passwordHash: row.passwordhash,
    createdAt: row.createdat,
  };
}

export async function findUserByEmail(email: string): Promise<UserRow | null> {
  const { rows } = await query(
    `SELECT userId, name, email, passwordHash FROM users WHERE email = $1`,
    [email],
  );
  const user = rows[0] as RawUserRow | undefined;
  return user ? normalizeUserRow(user) : null;
}

export async function insertUser(
  name: string,
  email: string,
  passwordHash: string,
): Promise<UserRow | null> {
  const { rows } = await query(
    `INSERT INTO users(name,email,passwordHash)
        VALUES($1,$2,$3)
        RETURNING userId,name,passwordHash,email,createdAt`,
    [name, email, passwordHash],
  );
  const user = rows[0] as RawUserRow | undefined;
  return user ? normalizeUserRow(user) : null;
}
