import app from "./app.ts";
import { config } from "./config.ts";

export const port = config.port;
app.listen(port, () => {
  console.log(`Listening on port ${port}`);
});
