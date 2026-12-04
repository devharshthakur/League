import React, { useState, type SubmitEvent } from "react";
import { useNavigate } from "react-router";

type LoginResponse = {
  name: string;
  email: string;
  password: string;
};

export default function LogInPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    try {
      const response = await fetch("/auth/loginIn", {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });
      if (!response.ok) {
        const problem = await (response.json() as { message?: string });
        setErrorMessage(
          problem.message ?? "Srry log in failed please try again",
        );
        return;
      }

      const logged = (await response.json()) as LoginResponse;
      setEmail("");
      setPassword("");
      navigate("/dashboard", { replace: true }); //Redirect to the dashboard after the user is logged in
      setSuccessMessage(`Welcome ${logged.name}! You have been logged in `);
    } catch (error) {
      if (error instanceof Error) {
        setErrorMessage(error.message);
      } else {
        console.log(`Log in unsuccessfull,error : ${error}`);
      }
    }
  }
  return (
    <main>
      <form
        onSubmit={(e) => handleSubmit(e)}
        className="grid grid-row-3 gap-3 text-xl"
      >
        <h1>Log In</h1>
        <h2>Email:</h2>
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="border-2"
        />
        <h2>Password</h2>
        <input
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="border-2"
        />
        <button type="submit" className="border-2 rounded-md">
          Submit
        </button>
      </form>
    </main>
  );
}
