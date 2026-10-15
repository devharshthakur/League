import type { Request, Response, NextFunction } from "express";
import { query } from "../pool.ts";
import { HashedPasswordCheck, PasswordHash } from "../../utils/password.ts";
import { createSession } from "../../utils/session.ts";
import { create } from "node:domain";
import { STATUS_CODES } from "node:http";
import { config } from "../../config";
import { ApiResponse } from "../../utils/ApiResponse.ts";
import { ApiError } from "../../utils/ApiError";
import type { queryResult } from "pg-promise";

const SESSION_COOKIE=config.sessionSecret


async function userSignUp(req: Request, res: Response) {
  //user lands on signup page
  //user enters username,email and password
  //we check whether the user already exists or not
  //if it doesnt exists we insert the user into the databse
  //we create the session for the user using its generated userId
  //now the user is logged in

  const { email, password, name } = req.body;
  const hashedPassword = PasswordHash(password);

  const userAlreadyExists = await query(
    `SELECT email,name FROM users WHERE email=$1`,[email],
  );
  if (userAlreadyExists) {
    throw new ApiError(409,"email already exists");
    return;
  }

  const {rows} = await query(
    `INSERT INTO users(name,email,passwordHash)
        VALUES($1,$2,$3)
        RETURNING userId,name,email,createdAt`,
    [name, email, hashedPassword],
  );

  const userId=rows[0].userid; //we typed userid because of the way postgre stores the cloumn names 
 const token=  createSession(userId); //creating the session 

  res
  .status(201)
  .cookie(SESSION_COOKIE, token, { httpOnly: true, sameSite: "lax", path: "/" })
  .json({userId,name,email});
}


async function userSignIn(req:Request,res:Response){
    //user enters email password 
    //we check the database if the user exists or not 
    //if it doesnt exist then tell them to signup
    //check if the password given by the user is correct or not 
    //if the password is correct then create the session for the user using userId
    //now the user is logged in

    const {email,password} =req.body;
    const {rows} = await query(`SELECT passwordHash,email,userId FROM users WHERE email =$1`,[email]); //this is hashed password stored in the database 
    const storedPassword=rows[0].passwordHash; 
    
    const userAlreadyExists=await query(`SELECT email FROM users WHERE email=$1`,[email]);

    if(!userAlreadyExists){
        throw new ApiError(404,"User doesnt exist");
        return;
    }

    const isValid:boolean = await HashedPasswordCheck(storedPassword,password); //checking if the password is correct or not
    if(!isValid){
        throw new ApiError(401,"Password is Incorrect");
        return;
    }

    const userId=rows[0].userId;
    const token = createSession(userId);

    res
    .status(201)
    .cookie(SESSION_COOKIE,token,{ httpOnly: true, sameSite: "lax", path: "/" })
    .json({userId,email})
}