<script setup lang="ts">
import { shallowRef } from "vue";

const name = shallowRef("");
const email = shallowRef("");
const password = shallowRef("");

const successMessage = shallowRef("");
const errorMessage = shallowRef("");

async function handleSubmit() {
  try {
    const response = await fetch("/api/auth/signUp", {
      // fetching backend to post our data and storing the response
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({
        name: name.value,
        email: email.value,
        password: password.value,
      }),
    });

    // if the response is not okay
    if (!response.ok) {
      const problem = (await response.json()) as { message?: string };
      errorMessage.value = problem.message ?? "Sign up failed please try again";
      return;
    }

    // after the user is created we reset the values
    successMessage.value = `Welcome ${name.value}! Your account was created`;
    email.value = "";
    password.value = "";
    name.value = "";
  } catch (error) {
    if (error instanceof Error) {
      errorMessage.value = error.message;
    }
  }
}
</script>

<template>
  <div>
    <main>
      <form class="grid grid-row-3 gap-3 text-xl" @submit.prevent="handleSubmit">
        <h1>Create Account</h1>
        <h2>Email:</h2>
        <input v-model="email" type="email" autocomplete="email" class="border-2" />
        <h2>Username:</h2>
        <input v-model="name" type="text" autocomplete="name" class="border-2" />
        <h2>Password</h2>
        <input v-model="password" type="password" autocomplete="new-password" class="border-2" />
        <button type="submit" class="border-2 rounded-md">Submit</button>
      </form>
      <p v-if="errorMessage">{{ errorMessage }}</p>
      <p v-if="successMessage">{{ successMessage }}</p>
    </main>
  </div>
</template>
