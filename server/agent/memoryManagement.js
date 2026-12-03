import { model } from "./agent.js";

// Memory management for current conversations
export class CURRENT_CHAT_MEMEORY {
  constructor() {
    this.CURRENT_CHAT_MEMEORY = [];
    this.INSTRUCTION = `You are a Conversation Memory Manager. Summarize conversation history into minimal context for an LLM.

    Rules:
    1. Preserve the latest 4-5 messages with important details.
    2. Use chronological format:
      user: ...
      assistant: ...
    3. Retain older context only if important for continuity.
    4. Preserve user intent, decisions, technical details, and unresolved questions.
    5. Remove repetition, greetings, and irrelevant information.
    6. Never invent or assume details.
    7. Update outdated information with newer decisions.

    STRICT:
    - Preserves user's messages as it is, only remove unecessory things or Remove repetition, greetings, and irrelevant information. 

    Output only concise plain text. Minimize tokens without losing essential context.`;
  }

  async SHORT_TERM_MEMORY_MANAGE() {
    const result = await model.invoke(
      this.INSTRUCTION + " " + JSON.stringify(this.CURRENT_CHAT_MEMEORY),
    );
    console.log(result.content);

    const SUMMRIZED = {
      role: "system",
      content: result.content,
    };

    return SUMMRIZED;
  }

  async RECYCLE_MEMORY(CurrMessage) {
    const MEMORY_LEN = this.CURRENT_CHAT_MEMEORY?.length || 0;

    if (MEMORY_LEN > 0 && MEMORY_LEN % 6 == 0) {
      // console.log("NOW SUMMERIZING THE CHAT--------------------------\n\n");
      const SUMMRIZED = await this.SHORT_TERM_MEMORY_MANAGE();
      this.CURRENT_CHAT_MEMEORY?.splice(-6);
      this.CURRENT_CHAT_MEMEORY.push(SUMMRIZED);
    }

    if (CurrMessage.role || CurrMessage.content) {
      this.CURRENT_CHAT_MEMEORY.push({
        role: CurrMessage.role,
        content: CurrMessage.content,
      });
    }

    return "SUCCESSFUL";
  }

  async FETCH_MEMEORY(hystrory, isMessageReset) {
    if (isMessageReset === true) {
      const PREV_PROMISES = hystrory
        ?.slice(-10)
        ?.map((conv) => this.RECYCLE_MEMORY(conv));
      await Promise.all(PREV_PROMISES);
    }
    return "PREV CHAT RECOVERED";
  }
}
