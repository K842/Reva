"use client"
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react"
import { useWallet } from "./wallet-context"
import {
  getVaultTVL,
  getPricePerShare,
  getUserShares,
  getUserValue,
  getTokenBalance,
  approveToken,
  depositToVault,
  withdrawFromVault,
} from "@/lib/contract-wrapper"
import { pollTransaction } from "@/lib/stellar-rpc"

// ── Types ─────────────────────────────────────────────────────────────────────

export type TxStatus =
  | "idle"
  | "approving"
  | "submitting"
  | "confirming"
  | "success"
  | "error"

export type VaultStats = {
  tvl: bigint
  apy: number
  totalShares: bigint
  pricePerShare: bigint
}

export type UserPosition = {
  shares: bigint
  currentValue: bigint
  principalDeposited: bigint
  yieldEarned: bigint
}

type TxResult = {
  success: boolean
  txHash?: string
  error?: string
}

type VaultContextType = {
  // Shaped data for components
  vaultStats: VaultStats | null
  userPosition: UserPosition | null
  // Raw values
  tokenBalance: bigint
  // State
  isLoading: boolean
  txStatus: TxStatus
  lastTxHash: string | null
  lastOperationType: "deposit" | "withdraw" | null
  txError: string | null
  // Actions
  deposit: (amount: bigint) => Promise<TxResult>
  withdraw: (shares: bigint) => Promise<TxResult>
  refetch: () => void
  resetTxStatus: () => void
}

// ── Context ───────────────────────────────────────────────────────────────────

const VaultContext = createContext<VaultContextType | null>(null)

const FALLBACK_ADDRESS = "GAAZI4TCR3TY5OJHCTJC2A4QSY6CJWJH5IAJTGKIN2ER7LBNVKOCCWN"
const APY_PERCENT = 8 // matches your contract's 800 bps rate

export function VaultProvider({ children }: { children: React.ReactNode }) {
  const { walletAddress, isConnected, signTransaction } = useWallet()

  // Raw state
  const [tvl, setTvl] = useState<bigint>(BigInt(0))
  const [pricePerShare, setPricePerShare] = useState<bigint>(1_000_000n)
  const [userShares, setUserShares] = useState<bigint>(0n)
  const [userValue, setUserValue] = useState<bigint>(0n)
  const [totalShares, setTotalShares] = useState<bigint>(0n)
  const [tokenBalance, setTokenBalance] = useState<bigint>(0n)

  // UI state
  const [isLoading, setIsLoading] = useState(false)
  const [txStatus, setTxStatus] = useState<TxStatus>("idle")
  const [lastTxHash, setLastTxHash] = useState<string | null>(null)
  const [lastOperationType, setLastOperationType] = useState<"deposit" | "withdraw" | null>(null)
  const [txError, setTxError] = useState<string | null>(null)

  const caller = walletAddress || FALLBACK_ADDRESS

  // ── Data fetching ────────────────────────────────────────────────────────

  const fetchData = useCallback(async () => {
    setIsLoading(true)
    try {
      const [tvlVal, priceVal] = await Promise.all([
        getVaultTVL(caller),
        getPricePerShare(caller),
      ])
      setTvl(tvlVal)
      setPricePerShare(priceVal)

      // totalShares = tvl * SCALE / pricePerShare
      if (priceVal > 0n) {
        setTotalShares((tvlVal * 1_000_000n) / priceVal)
      }

      if (isConnected && walletAddress) {
        const [shares, value, balance] = await Promise.all([
          getUserShares(walletAddress),
          getUserValue(walletAddress),
          getTokenBalance(walletAddress),
        ])
        setUserShares(shares)
        setUserValue(value)
        setTokenBalance(balance)
      }
    } catch (err) {
      console.error("Vault data fetch error:", err)
    } finally {
      setIsLoading(false)
    }
  }, [walletAddress, isConnected, caller])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  useEffect(() => {
    const interval = setInterval(fetchData, 15000)
    return () => clearInterval(interval)
  }, [fetchData])

  // ── Derived shapes for components ────────────────────────────────────────

  const vaultStats: VaultStats | null = {
    tvl,
    apy: APY_PERCENT,
    totalShares,
    pricePerShare,
  }

  // principalDeposited = shares * 1.0 (what they put in at price=1)
  // yieldEarned = currentValue - principalDeposited
  // This is an approximation — accurate enough for demo
  const principalDeposited = (userShares * 1_000_000n) / 1_000_000n
  const yieldEarned = userValue > principalDeposited
    ? userValue - principalDeposited
    : 0n

  const userPosition: UserPosition | null = isConnected
    ? {
        shares: userShares,
        currentValue: userValue,
        principalDeposited,
        yieldEarned,
      }
    : null

  // ── Transactions ─────────────────────────────────────────────────────────

  const deposit = useCallback(
    async (amount: bigint): Promise<TxResult> => {
      if (!walletAddress) return { success: false, error: "Wallet not connected" }
      try {
        setTxStatus("approving")
        setTxError(null)
        await approveToken(walletAddress, amount, signTransaction)

        setTxStatus("submitting")
        const txHash = await depositToVault(walletAddress, amount, signTransaction)

        setTxStatus("confirming")
        setLastTxHash(txHash)
        const result = await pollTransaction(txHash)

        if (result.success) {
          setTxStatus("success")
          setLastOperationType("deposit")
          await fetchData()
          return { success: true, txHash }
        } else {
          setTxStatus("error")
          setTxError(result.error || "Deposit failed on chain")
          return { success: false, error: result.error }
        }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Deposit failed"
        setTxStatus("error")
        setTxError(message)
        return { success: false, error: message }
      }
    },
    [walletAddress, signTransaction, fetchData]
  )

  const withdraw = useCallback(
    async (shares: bigint): Promise<TxResult> => {
      if (!walletAddress) return { success: false, error: "Wallet not connected" }
      try {
        setTxStatus("submitting")
        setTxError(null)
        const txHash = await withdrawFromVault(walletAddress, shares, signTransaction)

        setTxStatus("confirming")
        setLastTxHash(txHash)
        const result = await pollTransaction(txHash)

        if (result.success) {
          setTxStatus("success")
          setLastOperationType("withdraw")
          await fetchData()
          return { success: true, txHash }
        } else {
          setTxStatus("error")
          setTxError(result.error || "Withdrawal failed on chain")
          return { success: false, error: result.error }
        }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Withdrawal failed"
        setTxStatus("error")
        setTxError(message)
        return { success: false, error: message }
      }
    },
    [walletAddress, signTransaction, fetchData]
  )

  const resetTxStatus = useCallback(() => {
    setTxStatus("idle")
    setLastTxHash(null)
    setLastOperationType(null)
    setTxError(null)
  }, [])

  return (
    <VaultContext.Provider
      value={{
        vaultStats,
        userPosition,
        tokenBalance,
        isLoading,
        txStatus,
        lastTxHash,
        lastOperationType,
        txError,
        deposit,
        withdraw,
        refetch: fetchData,
        resetTxStatus,
      }}
    >
      {children}
    </VaultContext.Provider>
  )
}

export function useVault() {
  const ctx = useContext(VaultContext)
  if (!ctx) throw new Error("useVault must be used inside VaultProvider")
  return ctx
}