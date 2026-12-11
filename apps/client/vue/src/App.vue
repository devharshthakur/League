<script setup lang="ts">
  import { RouterView } from "vue-router";
  import NavBar from "#components/NavBar.vue";
</script>

<template>
  <div class="flex min-h-screen flex-col bg-neutral-950 text-neutral-100">
    <NavBar />
    <main class="mx-auto flex w-full max-w-2xl flex-1 items-center justify-center px-6 py-12">
      <RouterView />
    </main>
  </div>
</template>
