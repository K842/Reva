"use client"
import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react"
import {
  StellarWalletsKit,
  KitEventType,
  Networks,
} from "@creit-tech/stellar-wallets-kit"
import { defaultModules } from "@creit-tech/stellar-wallets-kit/modules/utils"
import { NETWORK_PASSPHRASE } from "@/lib/stellar-rpc"
import { useToast } from "@/hooks/use-toast"

// Initialize once — static class, no `new`
if (typeof window !== "undefined") {
  StellarWalletsKit.init({
    modules: defaultModules(),
    network: Networks.TESTNET,
  })
}

type WalletContextType = {
  walletAddress: string | null
  isConnected: boolean
  isConnecting: boolean
  connect: () => Promise<void>
  disconnect: () => void
  signTransaction: (xdr: string) => Promise<string>
}

const WalletContext = createContext<WalletContextType | null>(null)

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [walletAddress, setWalletAddress] = useState<string | null>(null)
  const [isConnecting, setIsConnecting] = useState(false)
  const { toast } = useToast()

  // Listen for address/disconnect events from the kit
  useEffect(() => {
    if (typeof window === "undefined") return

    // Restore address if already connected
    StellarWalletsKit.getAddress()
      .then(({ address }) => setWalletAddress(address))
      .catch(() => {})

    // Keep state in sync with kit events
    const unsubState = StellarWalletsKit.on(
      KitEventType.STATE_UPDATED,
      ({ payload }) => {
        setWalletAddress(payload.address ?? null)
      }
    )

    const unsubDisconnect = StellarWalletsKit.on(
      KitEventType.DISCONNECT,
      () => {
        setWalletAddress(null)
      }
    )

    return () => {
      unsubState()
      unsubDisconnect()
    }
  }, [])

  const connect = useCallback(async () => {
    if (typeof window === "undefined") return
    setIsConnecting(true)
    try {
      const { address } = await StellarWalletsKit.authModal()
      setWalletAddress(address)
      toast({
        title: "Wallet Connected!",
        description: `Connected as ${address.slice(0, 6)}...${address.slice(-6)}`,
      })
    } catch (err) {
      console.error("Wallet connection failed:", err)
      toast({
        title: "Connection Failed",
        description: "Could not connect wallet. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsConnecting(false)
    }
  }, [toast])

  const disconnect = useCallback(() => {
    StellarWalletsKit.disconnect()
    setWalletAddress(null)
  }, [])

  const signTransaction = useCallback(
    async (xdr: string): Promise<string> => {
      if (!walletAddress) throw new Error("Wallet not connected")
      const { signedTxXdr } = await StellarWalletsKit.signTransaction(xdr, {
        address: walletAddress,
        networkPassphrase: NETWORK_PASSPHRASE,
      })
      return signedTxXdr
    },
    [walletAddress]
  )

  return (
    <WalletContext.Provider
      value={{
        walletAddress,
        isConnected: !!walletAddress,
        isConnecting,
        connect,
        disconnect,
        signTransaction,
      }}
    >
      {children}
    </WalletContext.Provider>
  )
}

export function useWallet() {
  const ctx = useContext(WalletContext)
  if (!ctx) throw new Error("useWallet must be used inside WalletProvider")
  return ctx
}
