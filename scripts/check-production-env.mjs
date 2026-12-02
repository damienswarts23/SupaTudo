import { loadEnv } from "vite";
import { validateProductionEnv } from "./production-env.mjs";

validateProductionEnv(loadEnv("production", process.cwd(), ""));
console.log("Production browser configuration passed (values withheld).");
