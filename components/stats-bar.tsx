'use client';

import React from 'react';
import { useVault } from '@/app/contexts/vault-context';
import { formatAmount } from '@/lib/math-utils';
import { BarChart3, Zap, TrendingUp } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export const StatsBar: React.FC = () => {
  const { vaultStats, isLoading } = useVault();

  if (isLoading) {
    return (
      <div className="grid md:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-28" />
        ))}
      </div>
    );
  }

  if (!vaultStats) {
    return null;
  }

  return (
    <div className="grid md:grid-cols-3 gap-4">
      {/* TVL */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-foreground/60 mb-2">Total Value Locked</p>
            <p className="text-3xl font-bold">
              ${formatAmount(vaultStats.tvl)}
            </p>
          </div>
          <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
            <BarChart3 className="w-6 h-6 text-primary" />
          </div>
        </div>
      </div>

      {/* APY */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-foreground/60 mb-2">Current APY</p>
            <p className="text-3xl font-bold">{vaultStats.apy.toFixed(2)}%</p>
          </div>
          <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
            <TrendingUp className="w-6 h-6 text-accent" />
          </div>
        </div>
      </div>

      {/* Total Shares */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-foreground/60 mb-2">Total Shares</p>
            <p className="text-3xl font-bold">
              {formatAmount(vaultStats.totalShares, 0)}
            </p>
          </div>
          <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
            <Zap className="w-6 h-6 text-primary" />
          </div>
        </div>
      </div>
    </div>
  );
};
