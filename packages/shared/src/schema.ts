//this is used as a paraser when a user enters an input to check if it is right format or not 

import * as z from "zod"

const userInput =z.object({
    name:z.string().trim().min(4).max(40),
    email:z.email(),
    userId:z.uuid(),
    createdAt:z.string(),
})

const saveInput =z.object({
    name:z.string().trim().min(4).max(20)
})

