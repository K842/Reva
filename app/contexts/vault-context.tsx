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

type TxStatus =
  | "idle"
  | "approving"
  | "submitting"
  | "confirming"
  | "success"
  | "error"

type TxResult = {
  success: boolean
  txHash?: string
  error?: string
}

type VaultContextType = {
  tvl: bigint
  pricePerShare: bigint
  userShares: bigint
  userValue: bigint
  tokenBalance: bigint
  isLoading: boolean
  txStatus: TxStatus
  lastTxHash: string | null
  txError: string | null
  deposit: (amount: bigint) => Promise<TxResult>
  withdraw: (shares: bigint) => Promise<TxResult>
  refetch: () => void
  resetTxStatus: () => void
}

const VaultContext = createContext<VaultContextType | null>(null)

export function VaultProvider({ children }: { children: React.ReactNode }) {
  const { walletAddress, isConnected, signTransaction } = useWallet()

  const [tvl, setTvl] = useState<bigint>(BigInt(0))
  const [pricePerShare, setPricePerShare] = useState<bigint>(BigInt(1_000_000))
  const [userShares, setUserShares] = useState<bigint>(BigInt(0))
  const [userValue, setUserValue] = useState<bigint>(BigInt(0))
  const [tokenBalance, setTokenBalance] = useState<bigint>(BigInt(0))
  const [isLoading, setIsLoading] = useState(false)
  const [txStatus, setTxStatus] = useState<TxStatus>("idle")
  const [lastTxHash, setLastTxHash] = useState<string | null>(null)
  const [txError, setTxError] = useState<string | null>(null)

  // Use a fallback public address for TVL reads when not connected
  const FALLBACK = "GAAZI4TCR3TY5OJHCTJC2A4QSY6CJWJH5IAJTGKIN2ER7LBNVKOCCWN"
  const caller = walletAddress || FALLBACK

  const fetchData = useCallback(async () => {
    setIsLoading(true)
    try {
      const [tvlVal, priceVal] = await Promise.all([
        getVaultTVL(caller),
        getPricePerShare(caller),
      ])
      setTvl(tvlVal)
      setPricePerShare(priceVal)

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
      console.error("Data fetch error:", err)
    } finally {
      setIsLoading(false)
    }
  }, [walletAddress, isConnected, caller])

  // Fetch on mount and when wallet changes
  useEffect(() => {
    fetchData()
  }, [fetchData])

  // Auto-refresh every 15 seconds
  useEffect(() => {
    const interval = setInterval(fetchData, 15000)
    return () => clearInterval(interval)
  }, [fetchData])

  const deposit = useCallback(
    async (amount: bigint): Promise<TxResult> => {
      if (!walletAddress) return { success: false, error: "Not connected" }
      try {
        // Step 1: Approve
        setTxStatus("approving")
        await approveToken(walletAddress, amount, signTransaction)

        // Step 2: Deposit
        setTxStatus("submitting")
        const txHash = await depositToVault(walletAddress, amount, signTransaction)

        // Step 3: Confirm
        setTxStatus("confirming")
        setLastTxHash(txHash)
        const result = await pollTransaction(txHash)

        if (result.success) {
          setTxStatus("success")
          fetchData()
          return { success: true, txHash }
        } else {
          setTxStatus("error")
          setTxError(result.error || "Deposit failed")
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
      if (!walletAddress) return { success: false, error: "Not connected" }
      try {
        setTxStatus("submitting")
        const txHash = await withdrawFromVault(walletAddress, shares, signTransaction)

        setTxStatus("confirming")
        setLastTxHash(txHash)
        const result = await pollTransaction(txHash)

        if (result.success) {
          setTxStatus("success")
          fetchData()
          return { success: true, txHash }
        } else {
          setTxStatus("error")
          setTxError(result.error || "Withdrawal failed")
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
    setTxError(null)
  }, [])

  return (
    <VaultContext.Provider
      value={{
        tvl,
        pricePerShare,
        userShares,
        userValue,
        tokenBalance,
        isLoading,
        txStatus,
        lastTxHash,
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