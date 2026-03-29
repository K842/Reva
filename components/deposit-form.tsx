'use client';

import React, { useState } from 'react';
import { useWallet } from '@/app/contexts/wallet-context';
import { useVault } from '@/app/contexts/vault-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AlertCircle, Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

export const DepositForm: React.FC = () => {
  const { isConnected } = useWallet();
  const { vaultStats } = useVault();
  const [amount, setAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setAmount(value);
      setError(null);
    }
  };

  const handleDeposit = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      // Placeholder for actual deposit logic
      // Will connect to backend when contract IDs are configured
      await new Promise((resolve) => setTimeout(resolve, 1500));

      setSuccess(`Deposit of ${amount} USDC initiated. Waiting for confirmation...`);
      setAmount('');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Deposit failed';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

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
          <label className="text-sm font-medium mb-2 block">Amount (USDC)</label>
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
              onClick={() => setAmount('100')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-primary hover:text-primary/80"
            >
              Max
            </button>
          </div>
        </div>

        {/* Preview */}
        {amount && (
          <div className="bg-muted/50 rounded-lg p-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-foreground/60">You will receive</span>
              <span className="font-semibold">{amount} Shares</span>
            </div>
            <div className="flex justify-between">
              <span className="text-foreground/60">Current APY</span>
              <span className="font-semibold">
                {vaultStats?.apy.toFixed(2) || '0'}%
              </span>
            </div>
            <div className="border-t border-border pt-2 flex justify-between">
              <span className="text-foreground/60">Est. Annual Yield</span>
              <span className="font-semibold">
                ${(parseFloat(amount) * (vaultStats?.apy || 0) / 100).toFixed(2)}
              </span>
            </div>
          </div>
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
              Processing...
            </>
          ) : (
            'Deposit'
          )}
        </Button>
      </div>
    </div>
  );
};
