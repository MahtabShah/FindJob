import { writeFile, readFile } from "node:fs/promises";

const json = [
  {
    role: "user",
    content: "the is the users data",
  },
  {
    role: "assistant",
    content: "hey how can i help u",
  },
];

await writeFile("data.txt", JSON.stringify(json), "utf8");
await writeFile("data.txt", "This is overrride", "utf8");
// const res = await readFile("data.txt", "utf8");
// console.log(JSON.parse(res));
