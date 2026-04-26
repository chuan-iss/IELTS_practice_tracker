import cors from "cors";
import express from "express";
import { router } from "./routes.js";

const app = express();
const port = Number(process.env.PORT || 4000);

app.use(cors());
app.use(express.json());
app.use("/api", router);

app.listen(port, () => {
  console.log(`IELTS tracker API is running at http://localhost:${port}/api`);
});
