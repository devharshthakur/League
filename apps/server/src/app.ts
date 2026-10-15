import express from "express";
import { type Request, type Response, type Express } from "express";
import cookieParser from "cookie-parser";
import { query } from "./db/pool.ts";

const app: Express = express();
app.use(express.json());
app.use(cookieParser()); // parses the Cookie header into req.cookies

//for checking database connection
app.use(cookieParser());
app.get("/db-check", async (req: Request, res: Response) => {
  try {
    const result = await query("select now() as time");
    res.json(result.rows[0]);
  } catch (error) {
    console.log(`DB check error ${error}`);
    res.status(500).json({ error: "database error" });
  }
});

//testing
app.get("/", (req: Request, res: Response) => {
  res.send("Hello world");
});

export default app;
