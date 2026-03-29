'use client';

import React from 'react';
import { useVault } from '@/app/contexts/vault-context';
import { formatAmount } from '@/lib/math-utils';
import { TrendingUp } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export const UserBalanceCard: React.FC = () => {
  const { userPosition, vaultStats, isLoading } = useVault();

  if (isLoading || !userPosition || !vaultStats) {
    return <Skeleton className="h-40" />;
  }

  const principalUsd = Number(userPosition.principalDeposited) / 1e7;
  const yieldUsd = Number(userPosition.yieldEarned) / 1e7;
  const totalUsd = principalUsd + yieldUsd;
  const yieldPercentage =
    principalUsd > 0 ? ((yieldUsd / principalUsd) * 100).toFixed(1) : '0';

  return (
    <div className="bg-gradient-to-br from-primary/20 to-accent/20 border border-border rounded-xl p-8">
      <div className="mb-6">
        <p className="text-sm text-foreground/60 mb-2">Your Total Balance</p>
        <p className="text-4xl md:text-5xl font-bold">${totalUsd.toFixed(2)}</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {/* Principal */}
        <div className="bg-card/50 rounded-lg p-4">
          <p className="text-xs text-foreground/60 mb-1 uppercase tracking-wider">Principal</p>
          <p className="text-2xl font-semibold">${principalUsd.toFixed(2)}</p>
        </div>

        {/* Yield Earned */}
        <div className="bg-card/50 rounded-lg p-4">
          <p className="text-xs text-foreground/60 mb-1 uppercase tracking-wider">Yield Earned</p>
          <div className="flex items-center gap-2">
            <p className="text-2xl font-semibold text-accent">${yieldUsd.toFixed(2)}</p>
            <div className="flex items-center gap-1 bg-accent/20 px-2 py-1 rounded">
              <TrendingUp className="w-3 h-3 text-accent" />
              <span className="text-xs font-semibold text-accent">+{yieldPercentage}%</span>
            </div>
          </div>
        </div>

        {/* Your Shares */}
        <div className="bg-card/50 rounded-lg p-4">
          <p className="text-xs text-foreground/60 mb-1 uppercase tracking-wider">Your Shares</p>
          <p className="text-2xl font-semibold">
            {formatAmount(userPosition.shares, 0)}
          </p>
        </div>
      </div>
    </div>
  );
};
