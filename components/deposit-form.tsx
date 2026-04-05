'use client';

import React, { useState } from 'react';
import { useWallet } from '@/app/contexts/wallet-context';
import { useVault } from '@/app/contexts/vault-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { parseInputAmount, tokensToShares, formatAmount } from '@/lib/utils';

export const DepositForm: React.FC = () => {
  const { isConnected } = useWallet();
  const {
    vaultStats,
    tokenBalance,
    txStatus,
    lastTxHash,
    lastOperationType,
    txError,
    deposit,
    resetTxStatus,
  } = useVault();

  const [amount, setAmount] = useState('');
  const [error, setError] = useState<string | null>(null);

  const isLoading = ['approving', 'submitting', 'confirming'].includes(txStatus);

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setAmount(value);
      setError(null);
      if (txStatus !== 'idle') resetTxStatus();
    }
  };

  const handleSetMax = () => {
    // Convert tokenBalance (bigint, 7 decimals) to display string
    const whole = tokenBalance / 10_000_000n;
    const fraction = tokenBalance % 10_000_000n;
    setAmount(`${whole}.${fraction.toString().padStart(7, '0')}`);
  };

  const handleDeposit = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    const amountBigInt = parseInputAmount(amount);

    if (amountBigInt <= 0n) {
      setError('Amount too small');
      return;
    }

    if (amountBigInt > tokenBalance) {
      setError('Amount exceeds your available balance');
      return;
    }

    setError(null);
    await deposit(amountBigInt);
    setAmount('');
  };

  // Calculate share preview
  const previewShares = amount && vaultStats
    ? tokensToShares(parseInputAmount(amount), vaultStats.pricePerShare)
    : null;

  const estimatedYield = amount
    ? (parseFloat(amount) * (vaultStats?.apy || 0)) / 100
    : 0;

  if (!isConnected) {
    return (
      <div className="bg-card border border-border rounded-xl p-6">
        <p className="text-sm text-foreground/60">
          Connect your wallet to deposit funds
        </p>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-xl p-6">
      <h3 className="text-lg font-semibold mb-4">Deposit</h3>

      {/* Error from local validation */}
      {error && (
        <Alert variant="destructive" className="mb-4">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Error from transaction */}
      {txStatus === 'error' && txError && (
        <Alert variant="destructive" className="mb-4">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{txError}</AlertDescription>
        </Alert>
      )}

      {/* Success */}
      {txStatus === 'success' && lastOperationType === 'deposit' && lastTxHash && (
        <Alert className="mb-4 border-green-500 bg-green-500/10">
          <CheckCircle2 className="h-4 w-4 text-green-500" />
          <AlertDescription className="text-green-600">
            Deposit confirmed!{' '}
            <a
              href={`https://stellar.expert/explorer/testnet/tx/${lastTxHash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-medium"
            >
              View on Stellar Expert
            </a>
          </AlertDescription>
        </Alert>
      )}

      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium mb-2 block">
            Amount (Tokens)
          </label>
          <div className="relative">
            <Input
              type="text"
              placeholder="0.00"
              value={amount}
              onChange={handleAmountChange}
              className="pr-16"
              disabled={isLoading}
            />
            <button
              onClick={handleSetMax}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-primary hover:text-primary/80"
            >
              Max
            </button>
          </div>
          <p className="text-xs text-foreground/60 mt-1">
            Balance: {formatAmount(tokenBalance)} tokens
          </p>
        </div>

        {/* Preview */}
        {amount && parseFloat(amount) > 0 && (
          <div className="bg-muted/50 rounded-lg p-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-foreground/60">You will receive</span>
              <span className="font-semibold">
                {previewShares ? formatAmount(previewShares) : '—'} shares
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-foreground/60">Current APY</span>
              <span className="font-semibold text-green-500">
                {vaultStats?.apy.toFixed(2) || '8.00'}%
              </span>
            </div>
            <div className="border-t border-border pt-2 flex justify-between">
              <span className="text-foreground/60">Est. Annual Yield</span>
              <span className="font-semibold">
                {estimatedYield.toFixed(4)} tokens
              </span>
            </div>
          </div>
        )}

        {/* Transaction status label */}
        {isLoading && (
          <p className="text-xs text-center text-foreground/60">
            {txStatus === 'approving' && 'Step 1/2: Approving token spend...'}
            {txStatus === 'submitting' && 'Step 2/2: Submitting deposit...'}
            {txStatus === 'confirming' && 'Confirming on Stellar...'}
          </p>
        )}

        <Button
          onClick={handleDeposit}
          disabled={!amount || parseFloat(amount) <= 0 || isLoading}
          className="w-full"
          size="lg"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              {txStatus === 'approving' ? 'Approving...' :
               txStatus === 'submitting' ? 'Depositing...' : 'Confirming...'}
            </>
          ) : (
            'Deposit'
          )}
        </Button>
      </div>
    </div>
  );
};