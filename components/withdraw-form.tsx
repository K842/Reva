'use client';

import React, { useState } from 'react';
import { useWallet } from '@/app/contexts/wallet-context';
import { useVault } from '@/app/contexts/vault-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AlertCircle, Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { formatAmount } from '@/lib/math-utils';

export const WithdrawForm: React.FC = () => {
  const { isConnected } = useWallet();
  const { userPosition, isLoading: vaultLoading } = useVault();
  const [shares, setShares] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSharesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setShares(value);
      setError(null);
    }
  };

  const handleWithdraw = async () => {
    if (!shares || parseFloat(shares) <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      // Placeholder for actual withdraw logic
      await new Promise((resolve) => setTimeout(resolve, 1500));

      setSuccess(`Withdrawal of ${shares} shares initiated. Waiting for confirmation...`);
      setShares('');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Withdrawal failed';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isConnected) {
    return (
      <div className="bg-card border border-border rounded-xl p-6">
        <p className="text-sm text-foreground/60">
          Connect your wallet to withdraw funds
        </p>
      </div>
    );
  }

  const maxShares = userPosition?.shares || BigInt(0);
  const maxSharesDisplay = formatAmount(maxShares, 0);

  return (
    <div className="bg-card border border-border rounded-xl p-6">
      <h3 className="text-lg font-semibold mb-4">Withdraw</h3>

      {error && (
        <Alert variant="destructive" className="mb-4">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert className="mb-4 border-accent bg-accent/10">
          <AlertCircle className="h-4 w-4 text-accent" />
          <AlertDescription className="text-accent">{success}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium mb-2 block">Shares to Withdraw</label>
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
              onClick={() => setShares(maxSharesDisplay)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-primary hover:text-primary/80"
            >
              Max
            </button>
          </div>
          <p className="text-xs text-foreground/60 mt-1">
            Available: {maxSharesDisplay} shares
          </p>
        </div>

        {/* Preview */}
        {shares && (
          <div className="bg-muted/50 rounded-lg p-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-foreground/60">You will receive</span>
              <span className="font-semibold">${(parseFloat(shares) * 1).toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-foreground/60">Shares to burn</span>
              <span className="font-semibold">{shares}</span>
            </div>
            <div className="border-t border-border pt-2 flex justify-between">
              <span className="text-foreground/60">Estimated yield included</span>
              <span className="font-semibold text-accent">+$0.00</span>
            </div>
          </div>
        )}

        <Button
          onClick={handleWithdraw}
          disabled={!shares || parseFloat(shares) <= 0 || isLoading || vaultLoading}
          className="w-full"
          size="lg"
          variant="outline"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Processing...
            </>
          ) : (
            'Withdraw'
          )}
        </Button>
      </div>
    </div>
  );
};
