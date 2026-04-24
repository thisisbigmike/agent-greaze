export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
  action?: {
    type: string;
    [key: string]: unknown;
  };
}

export interface TransferRecord {
  id: string;
  claimCode: string;
  senderWallet: string;
  recipientName?: string;
  recipientPhone?: string;
  usdcAmount: number;
  ngnAmount: number;
  rate: number;
  status: "pending" | "claimed" | "expired";
  createdAt: number;
  expiresAt: number;
}

export interface RateResponse {
  usdcToNgn: number;
  usdToNgn: number;
  source: string;
  timestamp: number;
}
