import express,{request, type Express,type Request,type Response} from "express";
import "dotenv/config";
import {query} from "./db/pool.ts"

const app:Express =express();
export const port =process.env.PORT;

app.listen(port,()=>{
    console.log(`Listening on port ${port}`)
})

//for checking database connection
app.get("/db-check",async(req:Request,res:Response)=>{
    try {
        const result = await query("select now() as time")
        res.json(result.rows[0])
    } catch (error) {
        console.log(`DB check error ${error}`)
        res.status(500).json({error:"database error"})
    }
})
app.get("/",(req:Request,res:Response)=>{
    res.send("Hello world");
})




