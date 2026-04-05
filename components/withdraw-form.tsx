'use client';

import React, { useState } from 'react';
import { useWallet } from '@/app/contexts/wallet-context';
import { useVault } from '@/app/contexts/vault-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { sharesToTokens, formatAmount, parseInputAmount } from '@/lib/utils';

export const WithdrawForm: React.FC = () => {
  const { isConnected } = useWallet();
  const {
    userPosition,
    vaultStats,
    isLoading: vaultLoading,
    txStatus,
    lastTxHash,
    lastOperationType,
    txError,
    withdraw,
    resetTxStatus,
  } = useVault();

  const [shares, setShares] = useState('');
  const [error, setError] = useState<string | null>(null);

  const isLoading = ['submitting', 'confirming'].includes(txStatus);

  const maxShares = userPosition?.shares ?? 0n;

  const handleSharesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setShares(value);
      setError(null);
      if (txStatus !== 'idle') resetTxStatus();
    }
  };

  const handleSetMax = () => {
    // maxShares is bigint with 7 decimals
    const whole = maxShares / 10_000_000n;
    const fraction = maxShares % 10_000_000n;
    setShares(`${whole}.${fraction.toString().padStart(7, '0')}`);
  };

  const handleWithdraw = async () => {
    if (!shares || parseFloat(shares) <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    const sharesBigInt = parseInputAmount(shares);

    if (sharesBigInt <= 0n) {
      setError('Amount too small');
      return;
    }

    if (sharesBigInt > maxShares) {
      setError('Amount exceeds your available shares');
      return;
    }

    setError(null);
    await withdraw(sharesBigInt);
    setShares('');
  };

  // Preview: how many tokens will the user receive
  const previewTokens = shares && vaultStats
    ? sharesToTokens(parseInputAmount(shares), vaultStats.pricePerShare)
    : null;

  // Yield included = previewTokens - shares (since price > 1.0 means yield accrued)
  const sharesRaw = shares ? parseInputAmount(shares) : 0n;
  const yieldIncluded = previewTokens && previewTokens > sharesRaw
    ? previewTokens - sharesRaw
    : 0n;

  if (!isConnected) {
    return (
      <div className="bg-card border border-border rounded-xl p-6">
        <p className="text-sm text-foreground/60">
          Connect your wallet to withdraw funds
        </p>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-xl p-6">
      <h3 className="text-lg font-semibold mb-4">Withdraw</h3>

      {error && (
        <Alert variant="destructive" className="mb-4">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {txStatus === 'error' && txError && (
        <Alert variant="destructive" className="mb-4">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{txError}</AlertDescription>
        </Alert>
      )}

      {txStatus === 'success' && lastOperationType === 'withdraw' && lastTxHash && (
        <Alert className="mb-4 border-green-500 bg-green-500/10">
          <CheckCircle2 className="h-4 w-4 text-green-500" />
          <AlertDescription className="text-green-600">
            Withdrawal confirmed!{' '}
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
            Shares to Withdraw
          </label>
          <div className="relative">
            <Input
              type="text"
              placeholder="0.00"
              value={shares}
              onChange={handleSharesChange}
              className="pr-16"
              disabled={isLoading || vaultLoading}
            />
            <button
              onClick={handleSetMax}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-primary hover:text-primary/80"
            >
              Max
            </button>
          </div>
          <p className="text-xs text-foreground/60 mt-1">
            Available: {formatAmount(maxShares)} shares
          </p>
        </div>

        {/* Preview */}
        {shares && parseFloat(shares) > 0 && (
          <div className="bg-muted/50 rounded-lg p-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-foreground/60">You will receive</span>
              <span className="font-semibold">
                {previewTokens ? formatAmount(previewTokens) : '—'} tokens
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-foreground/60">Shares to burn</span>
              <span className="font-semibold">{shares}</span>
            </div>
            <div className="border-t border-border pt-2 flex justify-between">
              <span className="text-foreground/60">Yield included</span>
              <span className="font-semibold text-green-500">
                +{formatAmount(yieldIncluded)} tokens
              </span>
            </div>
          </div>
        )}

        {isLoading && (
          <p className="text-xs text-center text-foreground/60">
            {txStatus === 'submitting' && 'Submitting withdrawal...'}
            {txStatus === 'confirming' && 'Confirming on Stellar...'}
          </p>
        )}

        <Button
          onClick={handleWithdraw}
          disabled={
            !shares ||
            parseFloat(shares) <= 0 ||
            isLoading ||
            vaultLoading ||
            maxShares === 0n
          }
          className="w-full"
          size="lg"
          variant="outline"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              {txStatus === 'submitting' ? 'Withdrawing...' : 'Confirming...'}
            </>
          ) : (
            'Withdraw'
          )}
        </Button>
      </div>
    </div>
  );
};