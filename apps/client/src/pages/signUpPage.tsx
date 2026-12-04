import React, { useState, type FormEvent, type SyntheticEvent } from "react";

type signUpResponse = {};

export default function SignUpPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [sucessMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: SyntheticEvent) {
    event.preventDefault();
    try {
      const response = await fetch("/api/auth/signUp", {
        //fetching backend to post our data and storing the response
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({ name, email, password }),
      });

      //if the response is not a okay
      if (!response.ok) {
        const problem = await (response.json() as { message?: string });
        setErrorMessage(problem.message ?? "Sign up failed please try again");
        return;
      }

      //after the user is created we reset the setters

      const created = await response.json();
      setSuccessMessage(`Welcome ${name}! Your account was created`);
      setEmail("");
      setPassword("");
      setName("");
    } catch (error) {
      if (error instanceof Error) {
        setErrorMessage(error.message);
      }
    }
  }

  return (
    <div>
      <main>
        <form
          onSubmit={(e) => handleSubmit(e)}
          className="grid grid-row-3 gap-3 text-xl"
        >
          <h1>Create Account</h1>
          <h2>Email:</h2>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border-2"
          />
          <h2>Username:</h2>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border-2"
          />
          <h2>Password</h2>
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="border-2"
          />
          <button type="submit" className="border-2 rounded-md">
            {" "}
            Submit
          </button>
        </form>
      </main>
    </div>
  );
}
