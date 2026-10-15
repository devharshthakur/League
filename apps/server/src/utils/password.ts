import argon2 from "argon2";
import { ApiError } from "./ApiError";

//To hash the password inside the database for security
export async function PasswordHash(plainText: string): Promise<string> {
  const hashedPassword: string = await argon2.hash(plainText);
  return hashedPassword;
}

//to check if the password given by the user is correct or not
export async function HashedPasswordCheck(
  hashedPassword: string,
  inputPassword: string,
): Promise<boolean> {
  const isVerified: boolean = await argon2.verify(
    hashedPassword,
    inputPassword,
  );
  if (!isVerified) {
    throw new ApiError(401, "Incorrect Password");
  }
  return isVerified;
}
