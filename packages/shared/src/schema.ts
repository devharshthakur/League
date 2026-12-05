//this is used as a paraser when a user enters an input to check if it is right format or not 

import * as z from "zod"

export const logInInput=z.object({
    email:z.email(),
    password:z.string().trim().min(8).max(25)
})

export const signUpInput=z.object({
    name:z.string().trim().min(4).max(20),
    email:z.email(),
    password:z.string().trim().min(8).max(25)
})

export const saveInput =z.object({
    name:z.string().trim().min(4).max(20),
    competitionId:z.uuid()
})

export const resultInput=z.object({
    homeGoals:z.number().int().min(0),
    awayGoals:z.number().int().min(0),
})


//derived types
export type LogInInput= z.infer<typeof logInInput>;
export type SignUpInput=z.infer<typeof signUpInput>;
export type SaveInput = z.infer<typeof saveInput>;
export type ResultInput=z.infer<typeof resultInput>;


