import { createApp } from "vue";
import "#css/index.css";
import App from "./App.vue";
import router from "#routes/index.ts";

createApp(App).use(router).mount("#app");
