import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../db/queries/user.ts", () => ({
  findUserByEmail: vi.fn(),
  insertUser: vi.fn(),
}));

vi.mock("../utils/password.ts", () => ({
  PasswordHash: vi.fn(),
  HashedPasswordCheck: vi.fn(),
}));

vi.mock("../utils/session.ts", () => ({
  createSession: vi.fn(),
}));

import {
  findUserByEmail,
  insertUser,
  type UserRow,
} from "../db/queries/user.ts";
import { HashedPasswordCheck, PasswordHash } from "../utils/password.ts";
import { createSession } from "../utils/session.ts";
import { signIn, signUp } from "./authService.ts";

const mockFindUserByEmail = vi.mocked(findUserByEmail);
const mockInsertUser = vi.mocked(insertUser);
const mockPasswordHash = vi.mocked(PasswordHash);
const mockHashedPasswordCheck = vi.mocked(HashedPasswordCheck);
const mockCreateSession = vi.mocked(createSession);

const storedUser: UserRow = {
  userId: "user-1",
  name: "Nam",
  email: "nam@test.com",
  passwordHash: "stored-hash",
};

beforeEach(() => {
  vi.resetAllMocks();
});

describe("signUp", () => {
  it("hashes the password, inserts the user, and returns user + token", async () => {
    mockFindUserByEmail.mockResolvedValue(null);
    mockPasswordHash.mockResolvedValue("hashed-password");
    mockInsertUser.mockResolvedValue(storedUser);
    mockCreateSession.mockReturnValue("token-1");

    const result = await signUp({
      name: "Nam",
      email: "nam@test.com",
      password: "plain-password",
    });

    expect(mockPasswordHash).toHaveBeenCalledWith("plain-password");
    expect(mockInsertUser).toHaveBeenCalledWith(
      "Nam",
      "nam@test.com",
      "hashed-password",
    );
    expect(mockCreateSession).toHaveBeenCalledWith("user-1");
    expect(result).toEqual({
      user: { userId: "user-1", name: "Nam", email: "nam@test.com" },
      token: "token-1",
    });
  });

  it("rejects with 409 when the email already exists, without hashing or inserting", async () => {
    mockFindUserByEmail.mockResolvedValue(storedUser);

    await expect(
      signUp({
        name: "Nam",
        email: "nam@test.com",
        password: "plain-password",
      }),
    ).rejects.toMatchObject({
      statusCode: 409,
      message: "email already exists",
    });

    expect(mockPasswordHash).not.toHaveBeenCalled();
    expect(mockInsertUser).not.toHaveBeenCalled();
  });

  it("rejects with 500 when the insert returns no row", async () => {
    mockFindUserByEmail.mockResolvedValue(null);
    mockPasswordHash.mockResolvedValue("hashed-password");
    mockInsertUser.mockResolvedValue(null);

    await expect(
      signUp({
        name: "Nam",
        email: "nam@test.com",
        password: "plain-password",
      }),
    ).rejects.toMatchObject({
      statusCode: 500,
      message: "Failed to create user",
    });
  });
});

describe("signIn", () => {
  it("rejects with 404 for an unknown email, without checking the password", async () => {
    mockFindUserByEmail.mockResolvedValue(null);

    await expect(
      signIn({ email: "ghost@test.com", password: "plain-password" }),
    ).rejects.toMatchObject({ statusCode: 404, message: "User doesnt exist" });

    expect(mockHashedPasswordCheck).not.toHaveBeenCalled();
    expect(mockCreateSession).not.toHaveBeenCalled();
  });

  it("rejects with 401 for a wrong password, without creating a session", async () => {
    mockFindUserByEmail.mockResolvedValue(storedUser);
    mockHashedPasswordCheck.mockResolvedValue(false);

    await expect(
      signIn({ email: "nam@test.com", password: "wrong-password" }),
    ).rejects.toMatchObject({
      statusCode: 401,
      message: "Password is Incorrect",
    });

    expect(mockCreateSession).not.toHaveBeenCalled();
  });

  it("returns user + token when the password matches", async () => {
    mockFindUserByEmail.mockResolvedValue(storedUser);
    mockHashedPasswordCheck.mockResolvedValue(true);
    mockCreateSession.mockReturnValue("token-2");

    const result = await signIn({
      email: "nam@test.com",
      password: "plain-password",
    });

    expect(mockHashedPasswordCheck).toHaveBeenCalledWith(
      "stored-hash",
      "plain-password",
    );
    expect(mockCreateSession).toHaveBeenCalledWith("user-1");
    expect(result).toEqual({
      user: { userId: "user-1", name: "Nam", email: "nam@test.com" },
      token: "token-2",
    });
  });
});
