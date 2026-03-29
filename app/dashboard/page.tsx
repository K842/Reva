'use client';

import React from 'react';
import { useWallet } from '@/app/contexts/wallet-context';
import { VaultProvider } from '@/app/contexts/vault-context';
import { StatsBar } from '@/components/stats-bar';
import { UserBalanceCard } from '@/components/user-balance-card';
import { DepositForm } from '@/components/deposit-form';
import { WithdrawForm } from '@/components/withdraw-form';
import { TransactionHistory } from '@/components/transaction-history';
import { Button } from '@/components/ui/button';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

// Contract ID - replace with actual vault contract ID
const VAULT_CONTRACT_ID = process.env.NEXT_PUBLIC_VAULT_CONTRACT_ID || '';

function DashboardContent() {
  const { isConnected, publicKey } = useWallet();

  if (!isConnected) {
    return (
      <div className="max-w-4xl mx-auto">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Please connect your wallet to access the dashboard
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!VAULT_CONTRACT_ID) {
    return (
      <div className="max-w-4xl mx-auto">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Vault contract not configured. Please set NEXT_PUBLIC_VAULT_CONTRACT_ID environment variable.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Dashboard</h1>
          <p className="text-foreground/60">
            Manage your vault position and track earnings
          </p>
        </div>
      </div>

      {/* Stats */}
      <StatsBar />

      {/* User Balance */}
      <UserBalanceCard />

      {/* Forms */}
      <div className="grid md:grid-cols-2 gap-6">
        <DepositForm />
        <WithdrawForm />
      </div>

      {/* Transaction History */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Transaction History</h2>
        <TransactionHistory />
      </div>

      {/* Info Section */}
      <div className="bg-muted/30 border border-border rounded-xl p-6">
        <h3 className="font-semibold text-lg mb-3">How to Get Started</h3>
        <ol className="space-y-3 text-sm">
          <li className="flex gap-3">
            <span className="font-bold text-primary min-w-6">1.</span>
            <span>Approve USDC spending from your wallet</span>
          </li>
          <li className="flex gap-3">
            <span className="font-bold text-primary min-w-6">2.</span>
            <span>Enter the amount you want to deposit</span>
          </li>
          <li className="flex gap-3">
            <span className="font-bold text-primary min-w-6">3.</span>
            <span>Confirm the transaction in your Freighter wallet</span>
          </li>
          <li className="flex gap-3">
            <span className="font-bold text-primary min-w-6">4.</span>
            <span>Start earning yields automatically</span>
          </li>
        </ol>
      </div>
    </div>
  );
}

export default function Dashboard() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <VaultProvider contractId={VAULT_CONTRACT_ID}>
        <DashboardContent />
      </VaultProvider>
    </div>
  );
}
