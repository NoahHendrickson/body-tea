import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dirname = path.dirname(fileURLToPath(import.meta.url));
const target = path.join(dirname, "../lib/supabase/database.types.ts");

let content = fs.readFileSync(target, "utf8");
content = content.replace(/^Initialising login role\.\.\.\n/, "");
content = content.replace(
  /\nA new version of Supabase CLI[\s\S]*$/,
  "\n"
);

fs.writeFileSync(target, content);
