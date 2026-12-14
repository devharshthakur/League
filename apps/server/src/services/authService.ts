import { findUserByEmail, insertUser } from "../db/queries/user.ts";
import { HashedPasswordCheck, PasswordHash } from "../utils/password.ts";
import { createSession } from "../utils/session.ts";
import { ApiError } from "../utils/ApiError.ts";

export type AuthUser = {
  userId: string;
  name: string;
  email: string;
};

export type AuthResult = {
  user: AuthUser;
  token: string;
};

export async function signUp(input: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthResult> {
  //user lands on signup page
  //user enters username,email and password
  //we check whether the user already exists or not
  //if it doesnt exists we insert the user into the databse
  //we create the session for the user using its generated userId
  //now the user is logged in
  const { name, email, password } = input;

  const existingUser = await findUserByEmail(email);
  if (existingUser) {
    throw new ApiError(409, "email already exists");
  }

  const hashedPassword = await PasswordHash(password);

  const user = await insertUser(name, email, hashedPassword);
  if (!user) {
    throw new ApiError(500, "Failed to create user");
  }

  const token = createSession(user.userId); //creating the session

  return {
    user: { userId: user.userId, name: user.name, email: user.email },
    token,
  };
}

export async function signIn(input: {
  email: string;
  password: string;
}): Promise<AuthResult> {
  //user enters email password
  //we check the database if the user exists or not
  //if it doesnt exist then tell them to signup
  //check if the password given by the user is correct or not
  //if the password is correct then create the session for the user using userId
  const { email, password } = input;

  const user = await findUserByEmail(email);

  //check existence BEFORE reading anything off the row
  if (!user) {
    throw new ApiError(404, "User doesnt exist");
  }

  const isValid: boolean = await HashedPasswordCheck(
    user.passwordHash,
    password,
  ); //checking if the password is correct or not
  if (!isValid) {
    throw new ApiError(401, "Password is Incorrect");
  }

  const token = createSession(user.userId);

  return {
    user: { userId: user.userId, name: user.name, email: user.email },
    token,
  };
}
