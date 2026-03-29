'use client';

import React from 'react';
import { useWallet } from '@/app/contexts/wallet-context';
import { Button } from '@/components/ui/button';
import { Loader2, Wallet } from 'lucide-react';

export const ConnectButton: React.FC = () => {
  const { isConnected, isConnecting, walletAddress, connect, disconnect } =
    useWallet();

  if (isConnected && walletAddress) {
    return (
      <div className="flex items-center gap-2">
        <div className="px-3 py-2 rounded-lg bg-accent/10 text-sm font-mono">
          {walletAddress.slice(0, 6)}...{walletAddress.slice(-6)}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={disconnect}
          className="border-destructive hover:bg-destructive/10"
        >
          Disconnect
        </Button>
      </div>
    );
  }

  return (
    <Button
      onClick={connect}
      disabled={isConnecting}
      className="gap-2"
      size="sm"
    >
      {isConnecting ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          Connecting...
        </>
      ) : (
        <>
          <Wallet className="h-4 w-4" />
          Connect Wallet
        </>
      )}
    </Button>
  );
};
