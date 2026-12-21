<script setup lang="ts">
import { shallowRef } from "vue";
import { useRouter } from "vue-router";

type LoginResponse = {
  userId: string;
  email: string;
};

const router = useRouter();
const email = shallowRef("");
const password = shallowRef("");

const errorMessage = shallowRef("");
const successMessage = shallowRef("");

async function handleSubmit() {
  try {
    const response = await fetch("/api/auth/logIn", {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({ email: email.value, password: password.value }),
    });
    if (!response.ok) {
      const problem = (await response.json()) as { message?: string };
      errorMessage.value = problem.message ?? "Srry log in failed please try again";
      return;
    }

    const logged = (await response.json()) as LoginResponse;
    email.value = "";
    password.value = "";
    successMessage.value = `Welcome ${logged.email}! You have been logged in `;
    await router.push("/dashboard"); // Redirect to the dashboard after the user is logged in
  } catch (error) {
    if (error instanceof Error) {
      errorMessage.value = error.message;
    } else {
      console.log(`Log in unsuccessfull,error : ${error}`);
    }
  }
}
</script>

<template>
  <main>
    <form class="grid grid-row-3 gap-3 text-xl" @submit.prevent="handleSubmit">
      <h1>Log In</h1>
      <h2>Email:</h2>
      <input v-model="email" type="email" autocomplete="email" class="border-2" />
      <h2>Password</h2>
      <input v-model="password" type="password" autocomplete="current-password" class="border-2" />
      <button type="submit" class="border-2 rounded-md">Submit</button>
    </form>
    <p v-if="errorMessage">{{ errorMessage }}</p>
    <p v-if="successMessage">{{ successMessage }}</p>
  </main>
</template>
