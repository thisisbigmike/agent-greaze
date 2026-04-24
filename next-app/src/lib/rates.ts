import { RateResponse } from "@/types";

// Simulated Yellow Card rate (replace with real API key in prod)
export async function getUSDCtoNGNRate(): Promise<RateResponse> {
  try {
    // Try open exchange rates as fallback
    const res = await fetch(
      "https://open.er-api.com/v6/latest/USD",
      { next: { revalidate: 300 } }
    );
    if (res.ok) {
      const data = await res.json();
      const usdToNgn = data.rates?.NGN ?? 1580;
      return {
        usdcToNgn: usdToNgn * 0.999, // slight USDC discount
        usdToNgn,
        source: "open.er-api.com",
        timestamp: Date.now(),
      };
    }
  } catch {}

  // Hardcoded fallback
  return {
    usdcToNgn: 1578,
    usdToNgn: 1580,
    source: "fallback",
    timestamp: Date.now(),
  };
}

export function formatNGN(amount: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
  }).format(amount);
}

export function formatUSDC(amount: number): string {
  return `${amount.toFixed(2)} USDC`;
}
