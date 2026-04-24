import { NextResponse } from "next/server";
import { getUSDCtoNGNRate } from "@/lib/rates";

export async function GET() {
  try {
    const rate = await getUSDCtoNGNRate();
    return NextResponse.json(rate);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Rate fetch failed" }, { status: 500 });
  }
}
