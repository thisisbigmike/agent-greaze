import { NextRequest, NextResponse } from "next/server";
import { runAgent, AgentMessage } from "@/lib/agent";
import { getUSDCtoNGNRate } from "@/lib/rates";
import { createTransfer } from "@/lib/store";

export async function POST(req: NextRequest) {
  try {
    const { messages, walletConnected, walletAddress } = await req.json();

    const result = await runAgent(messages as AgentMessage[], walletConnected, walletAddress);

    // Handle actions server-side
    let enrichedAction = result.action;

    if (result.action?.type === "get_rate") {
      const rate = await getUSDCtoNGNRate();
      enrichedAction = { ...result.action, rate };
    }

    if (result.action?.type === "send_usdc" && walletConnected) {
      const rate = await getUSDCtoNGNRate();
      const amount = (result.action.amount as number) ?? 0;
      const ngnAmount = amount * rate.usdcToNgn;

      const transfer = createTransfer({
        senderWallet: walletAddress ?? "unknown",
        recipientName: result.action.recipientName as string | undefined,
        recipientPhone: result.action.recipientPhone as string | undefined,
        usdcAmount: amount,
        ngnAmount,
        rate: rate.usdcToNgn,
      });

      enrichedAction = {
        ...result.action,
        transfer,
        rate: rate.usdcToNgn,
        ngnAmount,
      };
    }

    return NextResponse.json({ text: result.text, action: enrichedAction });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Agent error" }, { status: 500 });
  }
}
