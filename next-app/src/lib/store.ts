import { TransferRecord } from "@/types";

// In-memory store — swap for Supabase/Redis in production
const transfers = new Map<string, TransferRecord>();

function generateCode(): string {
  return Math.random().toString(36).substring(2, 10).toUpperCase();
}

export function createTransfer(data: Omit<TransferRecord, "id" | "claimCode" | "createdAt" | "expiresAt" | "status">): TransferRecord {
  const id = crypto.randomUUID();
  const claimCode = generateCode();
  const record: TransferRecord = {
    ...data,
    id,
    claimCode,
    status: "pending",
    createdAt: Date.now(),
    expiresAt: Date.now() + 24 * 60 * 60 * 1000, // 24h
  };
  transfers.set(claimCode, record);
  return record;
}

export function getTransfer(claimCode: string): TransferRecord | null {
  return transfers.get(claimCode.toUpperCase()) ?? null;
}

export function updateTransfer(claimCode: string, updates: Partial<TransferRecord>): TransferRecord | null {
  const record = transfers.get(claimCode.toUpperCase());
  if (!record) return null;
  const updated = { ...record, ...updates };
  transfers.set(claimCode.toUpperCase(), updated);
  return updated;
}

export function listTransfers(): TransferRecord[] {
  return Array.from(transfers.values()).sort((a, b) => b.createdAt - a.createdAt);
}
