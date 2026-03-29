import * as StellarSdk from "@stellar/stellar-sdk"
import { SorobanRpc } from "@stellar/stellar-sdk"
import {
  rpcServer,
  horizonServer,
  VAULT_ID,
  TOKEN_ID,
  NETWORK_PASSPHRASE,
  scValToBigInt,
  bigIntToScVal,
  simulateReadCall,
  pollTransaction,
} from "./stellar-rpc"

const SCALE = BigInt(1000000)

// ── READ FUNCTIONS (simulation only — no tx submission) ───────────────────────

export async function getVaultTVL(callerAddress: string): Promise<bigint> {
  try {
    const result = await simulateReadCall(
      VAULT_ID,
      "get_tvl",
      [],
      callerAddress
    )
    return scValToBigInt(result)
  } catch {
    return BigInt(0)
  }
}

export async function getPricePerShare(
  callerAddress: string
): Promise<bigint> {
  try {
    const result = await simulateReadCall(
      VAULT_ID,
      "get_price_per_share",
      [],
      callerAddress
    )
    return scValToBigInt(result)
  } catch {
    return SCALE // default: 1.0
  }
}

export async function getUserShares(
  userAddress: string
): Promise<bigint> {
  try {
    const result = await simulateReadCall(
      VAULT_ID,
      "get_user_shares",
      [StellarSdk.nativeToScVal(userAddress, { type: "address" })],
      userAddress
    )
    return scValToBigInt(result)
  } catch {
    return BigInt(0)
  }
}

export async function getUserValue(
  userAddress: string
): Promise<bigint> {
  try {
    const result = await simulateReadCall(
      VAULT_ID,
      "get_user_value",
      [StellarSdk.nativeToScVal(userAddress, { type: "address" })],
      userAddress
    )
    return scValToBigInt(result)
  } catch {
    return BigInt(0)
  }
}

export async function getTokenBalance(
  userAddress: string
): Promise<bigint> {
  try {
    const result = await simulateReadCall(
      TOKEN_ID,
      "balance",
      [StellarSdk.nativeToScVal(userAddress, { type: "address" })],
      userAddress
    )
    return scValToBigInt(result)
  } catch {
    return BigInt(0)
  }
}

// ── WRITE FUNCTIONS (build → sign → submit → poll) ────────────────────────────

async function buildAndSubmitTx(
  callerAddress: string,
  contractId: string,
  method: string,
  args: StellarSdk.xdr.ScVal[],
  signTransaction: (xdr: string) => Promise<string>
): Promise<{ txHash: string }> {
  // 1. Fetch account sequence number
  const account = await rpcServer.getAccount(callerAddress)
  const contract = new StellarSdk.Contract(contractId)

  // 2. Build the transaction
  const tx = new StellarSdk.TransactionBuilder(
    new StellarSdk.Account(account.accountId(), account.sequenceNumber()),
    { fee: "300", networkPassphrase: NETWORK_PASSPHRASE }
  )
    .addOperation(contract.call(method, ...args))
    .setTimeout(30)
    .build()

  // 3. Simulate to get the soroban data (footprint)
  const simResult = await rpcServer.simulateTransaction(tx)
  if (SorobanRpc.Api.isSimulationError(simResult)) {
    throw new Error(`Simulation failed: ${simResult.error}`)
  }

  // 4. Assemble the transaction with the simulation results
  const preparedTx = SorobanRpc.assembleTransaction(
    tx,
    simResult as SorobanRpc.Api.SimulateTransactionSuccessResponse
  ).build()

  // 5. Sign via wallet (Freighter/Wallets Kit)
  const signedXdr = await signTransaction(
    preparedTx.toEnvelope().toXDR("base64")
  )

  // 6. Submit to network
  const signedTx = StellarSdk.TransactionBuilder.fromXDR(
    signedXdr,
    NETWORK_PASSPHRASE
  )
  const sendResult = await rpcServer.sendTransaction(signedTx)

  if (sendResult.status === "ERROR") {
    throw new Error(`Submit failed: ${sendResult.errorResult}`)
  }

  return { txHash: sendResult.hash }
}

export async function approveToken(
  userAddress: string,
  amount: bigint,
  signTransaction: (xdr: string) => Promise<string>
): Promise<string> {
  // expiration ledger: current + 100 (plenty for the deposit to follow)
  const ledgerInfo = await rpcServer.getLatestLedger()
  const expirationLedger = ledgerInfo.sequence + 100

  const { txHash } = await buildAndSubmitTx(
    userAddress,
    TOKEN_ID,
    "approve",
    [
      StellarSdk.nativeToScVal(userAddress, { type: "address" }),
      StellarSdk.nativeToScVal(VAULT_ID, { type: "address" }),
      bigIntToScVal(amount),
      StellarSdk.nativeToScVal(expirationLedger, { type: "u32" }),
    ],
    signTransaction
  )

  // Wait for approval to confirm before caller submits deposit
  const confirmed = await pollTransaction(txHash)
  if (!confirmed.success) throw new Error(confirmed.error)

  return txHash
}

export async function depositToVault(
  userAddress: string,
  amount: bigint,
  signTransaction: (xdr: string) => Promise<string>
): Promise<string> {
  const { txHash } = await buildAndSubmitTx(
    userAddress,
    VAULT_ID,
    "deposit",
    [
      StellarSdk.nativeToScVal(userAddress, { type: "address" }),
      bigIntToScVal(amount),
    ],
    signTransaction
  )
  return txHash
}

export async function withdrawFromVault(
  userAddress: string,
  shares: bigint,
  signTransaction: (xdr: string) => Promise<string>
): Promise<string> {
  const { txHash } = await buildAndSubmitTx(
    userAddress,
    VAULT_ID,
    "withdraw",
    [
      StellarSdk.nativeToScVal(userAddress, { type: "address" }),
      bigIntToScVal(shares),
    ],
    signTransaction
  )
  return txHash
}