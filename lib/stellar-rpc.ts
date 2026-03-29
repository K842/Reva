import * as StellarSdk from "@stellar/stellar-sdk"
import { SorobanRpc } from "@stellar/stellar-sdk"

// ── Network config ────────────────────────────────────────────────────────────
export const NETWORK = process.env.NEXT_PUBLIC_NETWORK || "testnet"
export const HORIZON_URL =
  process.env.NEXT_PUBLIC_HORIZON_URL ||
  "https://horizon-testnet.stellar.org"
export const RPC_URL = "https://soroban-testnet.stellar.org"
export const NETWORK_PASSPHRASE = StellarSdk.Networks.TESTNET

export const VAULT_ID = process.env.NEXT_PUBLIC_VAULT_ID!
export const TOKEN_ID = process.env.NEXT_PUBLIC_TOKEN_ID!

// ── Clients ───────────────────────────────────────────────────────────────────
export const rpcServer = new SorobanRpc.Server(RPC_URL, {
  allowHttp: false,
})

export const horizonServer = new StellarSdk.Horizon.Server(HORIZON_URL)

// ── Helpers ───────────────────────────────────────────────────────────────────

// Converts a Soroban ScVal i128 result to bigint
export function scValToBigInt(scVal: StellarSdk.xdr.ScVal): bigint {
  const i128 = scVal.i128()
  const hi = BigInt(i128.hi().toString())
  const lo = BigInt(i128.lo().toString())
  return (hi << BigInt(64)) | lo
}

// Builds an i128 ScVal from a bigint (for contract arguments)
export function bigIntToScVal(value: bigint): StellarSdk.xdr.ScVal {
  return StellarSdk.nativeToScVal(value, { type: "i128" })
}

// Polls Horizon until a transaction hash is confirmed or times out
export async function pollTransaction(
  txHash: string,
  timeoutMs = 30000
): Promise<{ success: boolean; error?: string }> {
  const start = Date.now()
  while (Date.now() - start < timeoutMs) {
    try {
      const tx = await horizonServer.transactions().transaction(txHash).call()
      if (tx.successful) return { success: true }
      return { success: false, error: "Transaction failed on-chain" }
    } catch {
      // Not yet on chain — wait and retry
      await new Promise((r) => setTimeout(r, 3000))
    }
  }
  return { success: false, error: "Transaction confirmation timeout" }
}

// Simulates a read-only contract call and returns the result ScVal
export async function simulateReadCall(
  contractId: string,
  method: string,
  args: StellarSdk.xdr.ScVal[] = [],
  callerAddress: string
): Promise<StellarSdk.xdr.ScVal> {
  const account = await rpcServer.getAccount(callerAddress)
  const contract = new StellarSdk.Contract(contractId)

  const tx = new StellarSdk.TransactionBuilder(
    new StellarSdk.Account(account.accountId(), account.sequenceNumber()),
    {
      fee: "100",
      networkPassphrase: NETWORK_PASSPHRASE,
    }
  )
    .addOperation(contract.call(method, ...args))
    .setTimeout(30)
    .build()

  const simResult = await rpcServer.simulateTransaction(tx)

  if (SorobanRpc.Api.isSimulationError(simResult)) {
    throw new Error(`Simulation failed: ${simResult.error}`)
  }

  const result = (simResult as SorobanRpc.Api.SimulateTransactionSuccessResponse)
    .result
  if (!result) throw new Error("No result from simulation")
  return result.retval
}