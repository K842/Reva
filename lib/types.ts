// Stellar types and constants
export const NETWORK_PASSPHRASE = 'Public Global Stellar Network ; September 2015';
export const HORIZON_URL = 'https://horizon.stellar.org';
export const RPC_URL = 'https://soroban-rpc.stellar.org';

// Asset types
export interface Asset {
  code: string;
  issuer: string;
}

// Vault types
export interface VaultStats {
  tvl: bigint; // Total Value Locked
  apy: number; // Annual Percentage Yield
  totalShares: bigint;
}

export interface UserPosition {
  shares: bigint;
  principalDeposited: bigint;
  yieldEarned: bigint;
}

// Transaction types
export interface TransactionRecord {
  id: string;
  type: 'deposit' | 'withdraw' | 'claim';
  amount: string;
  timestamp: string;
  status: 'success' | 'pending' | 'failed';
  txHash?: string;
}

// Contract interaction types
export interface ContractInteractionResult {
  success: boolean;
  txHash?: string;
  error?: string;
}

// Wallet types
export interface Keypair {
  publicKey: () => string;
  secret: () => string;
}

export interface TransactionEnvelope {
  toXDR: (type?: string) => string;
}

// Error mapping for contract errors
export const CONTRACT_ERROR_MESSAGES: Record<number, string> = {
  0: 'Success',
  1: 'Insufficient balance',
  2: 'Vault is full',
  3: 'Invalid amount',
  4: 'Unauthorized',
  5: 'Vault not initialized',
  6: 'Invalid timestamp',
  7: 'Approve failed',
  8: 'Deposit failed',
  9: 'Withdraw failed',
  10: 'Insufficient allowance',
};

export function getErrorMessage(code: number): string {
  return CONTRACT_ERROR_MESSAGES[code] || `Unknown error (code: ${code})`;
}
