import fs from "node:fs";

const source = "server/data/lists.json";
const target = "public/lexilogo-hardcoded-lists.json";

fs.copyFileSync(source, target);
console.log(`${target} updated`);
