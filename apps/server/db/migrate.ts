import { readFile, readdir } from 'node:fs/promises';
import {Client} from "pg";
import "dotenv/config";
import { config } from '../src/config.ts';
import {ApiError} from "../src/utils/ApiError.ts"

const connectionString= process.env.DATABASE_URL
if(!connectionString){
    throw new ApiError(500,"Database is not found")
}

//job is to run the sql file 1 by 1 in order and maintain a ledger to keep the track

const migrationsDir = new URL("../migrations/",import.meta.url);

const LEDGER = "app_migrations";

async function ensureLedger(client:Client):Promise<void>{
    await client.query(
        `CREATE TABLE IF NOT EXIST ${LEDGER} (
        filename text PRIMARY KEY,
        applied_at timestamptz NOT NULL DEFAULT now()
        )`
    );
}

async function alreadyApplied(client:Client):Promise <Set<string>>{
    const {rows}=await client.query<{filename: string}>(
        `SELECT filename FROM ${LEDGER}`
    );
    return new Set(rows.map((r)=>r.filename))
}

async function migrationFiles(){
    const entries =await readdir(migrationsDir); //reading the files in migration directories
    return entries
    .filter((name)=>name.endsWith(".sql")) //returning the file that ends with .sql 
    .sort() //sorting the files in the order 001,002,003...
}

async function applyOne(client: Client, file: string):Promise<void>{
    const sql= await readFile(new URL(__filename,migrationsDir),"utf-8")
    client.query("BEGIN");
    try {
        await client.query(sql);
        await client.query(`INSERT INTO ${LEDGER} (filename) VALUES AT ($1)`,[__filename]) //insert the filename into the first variable placeholder\
        await client.query("COMMIT");
    } catch (e) {
        await client.query('ROLLBACK');
        throw new ApiError(500,"Rolling back changes internal server error");
    }
}


async function main():Promise<void>{
    const client=new Client({connectionString});
    await client.connect();

    await ensureLedger(client);
    const files=await migrationFiles();
    const applied=await alreadyApplied(client);
    const pending = files.filter((f) => !(applied).has(f));


    if(pending.length==0){
        console.log("Nothin to apply - database is upto date")
        return
    }

    for (const file of pending) {
      console.log(`Applying ${file} ...`);
      await applyOne(client, file); // one transaction per file
      console.log(`  ✓ ${file}`);
    }
    console.log(`Done. Applied ${pending.length} migration(s).`);
  } finally {
    await client.end(); // ALWAYS close, even if something threw
  }

  main().catch((err) => {
  console.error("Migration failed:", err);
  process.exitCode = 1; // non-zero so the CLI/CI reports failure
});
