import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function classifyRequest(title: string, description: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are an HOA request classifier. Classify the request into one of these categories: 'maintenance', 'general', 'violation_report', or 'other'. Respond with JSON in this format: { 'category': string }",
        },
        {
          role: "user",
          content: `Title: ${title}\nDescription: ${description}`,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return result.category || "other";
  } catch (error) {
    console.error("AI classification failed:", error);
    return "other";
  }
}

export async function draftViolationLetter(prompt: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are a professional HOA administrator. Draft a professional, firm but courteous violation notice based on the provided details. Include a clear description of the violation, reference to relevant rules if applicable, and a reasonable timeframe for resolution. Keep it under 250 words.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      max_completion_tokens: 500,
    });

    return response.choices[0].message.content || "Failed to generate violation letter.";
  } catch (error) {
    console.error("AI violation drafting failed:", error);
    throw new Error("Failed to draft violation letter");
  }
}

export async function draftAnnouncement(prompt: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are a professional HOA community manager. Create a polished, friendly community announcement based on the provided key points. Make it clear, concise, and engaging. Keep it under 200 words.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      max_completion_tokens: 400,
    });

    return response.choices[0].message.content || "Failed to generate announcement.";
  } catch (error) {
    console.error("AI announcement drafting failed:", error);
    throw new Error("Failed to draft announcement");
  }
}

export async function summarizeConversation(messages: string[]): Promise<string> {
  try {
    const conversation = messages.join("\n\n");
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are an HOA assistant. Summarize the conversation thread concisely, highlighting key points, decisions, and action items. Keep it under 150 words.",
        },
        {
          role: "user",
          content: conversation,
        },
      ],
      max_completion_tokens: 300,
    });

    return response.choices[0].message.content || "Failed to summarize conversation.";
  } catch (error) {
    console.error("AI summarization failed:", error);
    throw new Error("Failed to summarize conversation");
  }
}

export async function explainRule(question: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are a helpful HOA assistant. Explain HOA rules and regulations in simple, easy-to-understand language. Provide general guidance while noting that residents should refer to official documents for specific rules. Be friendly and helpful. Keep explanations under 200 words.",
        },
        {
          role: "user",
          content: question,
        },
      ],
      max_completion_tokens: 400,
    });

    return response.choices[0].message.content || "I'm unable to provide an explanation at this time. Please refer to your community documents or contact your HOA administrator.";
  } catch (error) {
    console.error("AI rule explanation failed:", error);
    throw new Error("Failed to explain rule");
  }
}

export async function summarizeArcRequest(title: string, description: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are an HOA architectural review assistant. Provide a brief summary of the ARC request, highlighting the key modifications proposed and any potential concerns or considerations for the review committee. Keep it under 100 words.",
        },
        {
          role: "user",
          content: `Title: ${title}\nDescription: ${description}`,
        },
      ],
      max_completion_tokens: 200,
    });

    return response.choices[0].message.content || "Failed to summarize ARC request.";
  } catch (error) {
    console.error("AI ARC summarization failed:", error);
    return "Summary unavailable.";
  }
}

export async function draftArcResponse(decision: "approved" | "denied" | "more_info", context: string): Promise<string> {
  try {
    const systemPrompt = decision === "approved"
      ? "Draft a brief, professional approval message for an ARC request. Be congratulatory and include any standard compliance reminders."
      : decision === "denied"
      ? "Draft a brief, professional denial message for an ARC request. Be respectful and explain the general reasoning."
      : "Draft a brief, professional message requesting additional information for an ARC request. Be specific about what's needed.";

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: systemPrompt + " Keep it under 150 words.",
        },
        {
          role: "user",
          content: context,
        },
      ],
      max_completion_tokens: 300,
    });

    return response.choices[0].message.content || "Failed to draft response.";
  } catch (error) {
    console.error("AI ARC response drafting failed:", error);
    throw new Error("Failed to draft ARC response");
  }
}
