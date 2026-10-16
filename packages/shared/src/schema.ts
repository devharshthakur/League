//this is used as a paraser when a user enters an input to check if it is right format or not 

import * as z from "zod"

export const userInput =z.object({
    name:z.string().trim().min(4).max(40),
    email:z.email(),
    userId:z.uuid(),
    createdAt:z.string(),
})

export const saveInput =z.object({
    name:z.string().trim().min(4).max(20)
})

export const resultInput=z.object({
    homeGoals:z.number().int().min(0),
    awayGoals:z.number().int().min(0),
})

//derived types
export type UserInput= z.infer<typeof userInput>;
export type SaveInput = z.infer<typeof saveInput>;
export type ResultInput=z.infer<typeof resultInput>;


