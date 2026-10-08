import express, {
  request,
  type Express,
  type Request,
  type Response,
} from "express";
import "dotenv/config";
import { query } from "./db/pool.ts";
import app from "./app.ts";

export const port = process.env.PORT;
app.listen(port, () => {
  console.log(`Listening on port ${port}`);
});

//for checking database connection
