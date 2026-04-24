import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

const SYSTEM_PROMPT = `You are Agent Greaze, an AI remittance agent that helps the Nigerian diaspora send money home via Solana USDC.

You help users:
1. Send USDC to Nigerian recipients who can claim it as Naira
2. Check the current USDC → NGN exchange rate  
3. Track the status of transfers
4. Create claim codes for recipients

When a user wants to send money, extract:
- amount (in USDC or USD — treat them the same)
- recipient name (if given)
- recipient phone number (if given)

Always respond in a warm, helpful tone. Be concise. Use ₦ for Naira amounts.

When you detect intent to send money, end your message with a JSON block like:
<action>
{"type": "send_usdc", "amount": 50, "recipientName": "Mama", "recipientPhone": "+2348012345678"}
</action>

When user asks for rate, end with:
<action>
{"type": "get_rate"}
</action>

When user asks to check a claim code status:
<action>
{"type": "check_status", "claimCode": "ABC12345"}
</action>

If no action needed, don't include the action block.`;

export interface AgentMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AgentResponse {
  text: string;
  action?: {
    type: string;
    [key: string]: unknown;
  };
}

export async function runAgent(
  messages: AgentMessage[],
  walletConnected: boolean,
  walletAddress?: string
): Promise<AgentResponse> {
  const contextNote = walletConnected
    ? `\n\nUser's wallet: ${walletAddress} (connected)`
    : `\n\nUser's wallet: NOT connected. If they try to send, remind them to connect wallet first.`;

  const model = genAI.getGenerativeModel({ 
    model: "gemini-1.5-flash",
    systemInstruction: SYSTEM_PROMPT + contextNote
  });

  const formattedMessages = messages.map(m => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }]
  }));

  const response = await model.generateContent({ contents: formattedMessages });
  const raw = response.response.text() || "";

  // Parse action block if present
  const actionMatch = raw.match(/<action>\s*([\s\S]*?)\s*<\/action>/);
  let action: AgentResponse["action"] | undefined;
  const text = raw.replace(/<action>[\s\S]*?<\/action>/g, "").trim();

  if (actionMatch) {
    try {
      action = JSON.parse(actionMatch[1]);
    } catch {}
  }

  return { text, action };
}
