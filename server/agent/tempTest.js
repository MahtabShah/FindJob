import { CURRENT_CHAT_MEMEORY } from "./memoryManagement.js";

const CONV = [
  {
    role: "user",
    content:
      "Hi! Mujhe ek real-time chat app banana hai. Kaunsa tech stack best rahega?",
  },
  {
    role: "assistant",
    content:
      "Hello! Real-time chat app ke liye frontend par React aur backend par Node.js ke saath Express sabse popular hai. Real-time messaging ke liye aap Socket.IO ka istemal kar sakte hain.",
  },
  {
    role: "user",
    content: "Kya main backend ke liye Python FastAPI use kar sakta hoon?",
  },
  {
    role: "assistant",
    content:
      "Bilkul! FastAPI bahut fast hai aur isme built-in WebSockets ka support milta hai. Agar aap AI features bhi add karna chahte hain, toh Python ek behtareen choice hai.",
  },
  {
    role: "user",
    content: "Achha, aur database ke liye kya use karun? SQL ya NoSQL?",
  },
  {
    role: "assistant",
    content:
      "Chat history store karne ke liye MongoDB (NoSQL) kaafi aasan rehta hai kyunki messages JSON format mein save hote hain. Lekin agar aapko structured data aur strict relations chahiye, toh PostgreSQL bhi achha option hai.",
  },
  {
    role: "user",
    content:
      "Mujhe messages mein sirf role aur content save karna hai. Iska schema kaisa dikhega?",
  },
  {
    role: "assistant",
    content:
      "Aap har conversation ke liye ek array bana sakte hain jisme har object ke andar 'role' (user ya assistant), 'content' (message text), aur ek 'timestamp' field ho.",
  },
  {
    role: "user",
    content:
      "Aur jab user naya message bhejega toh purani chat AI ko kaise pata chalegi?",
  },
  {
    role: "assistant",
    content:
      "Jab bhi user naya message bhejega, aapko database se us session ke pichhle kuch messages nikal kar naye message ke saath ek array mein AI API ko bhejna hoga. Isi se AI ko context milta hai.",
  },
  {
    role: "user",
    content:
      "Samajh gaya! Toh kya mujhe har baar poori chat history bhejni padegi?",
  },
  {
    role: "assistant",
    content:
      "Haan, lekin token limit aur cost bachane ke liye aap sirf aakhiri 10 se 20 messages hi bhejein. Isse context bhi bana rehta hai aur response bhi fast aata hai.",
  },
];

const CURRENT_MEMORY = new CURRENT_CHAT_MEMEORY();

console.log(CURRENT_MEMORY.CURRENT_CHAT_MEMEORY);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

for await (const conv of CONV) {
  console.log("sleep for 2s......\n");
  await sleep(2000);
  console.log("Trying to summerize the CHAT---------\n");
  await CURRENT_MEMORY.RECYCLE_MEMORY(conv);
  console.log("sleep for 2s again-------------------\n");
  await sleep(2000);
  console.log(
    "conversation summerized----------",
    CURRENT_MEMORY.CURRENT_CHAT_MEMEORY,
    "\n\n",
  );
}
