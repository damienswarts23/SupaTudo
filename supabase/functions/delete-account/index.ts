import { createClient } from "npm:@supabase/supabase-js@2";
import { createDeletionHandler } from "./handler.js";
Deno.serve(
  createDeletionHandler({ createClient, env: (name) => Deno.env.get(name) }),
);
