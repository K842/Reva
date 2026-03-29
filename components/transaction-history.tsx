'use client';

import React, { useState, useEffect } from 'react';
import { useWallet } from '@/app/contexts/wallet-context';
import { TransactionStatusBadge } from './transaction-status';
import { formatAmount } from '@/lib/math-utils';
import { horizonServer } from '@/lib/stellar-rpc';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle } from 'lucide-react';

interface TransactionRecordDisplay {
  id: string;
  date: string;
  type: 'deposit' | 'withdraw' | 'transfer' | 'payment';
  amount: string;
  status: 'pending' | 'success' | 'failed';
  asset: string;
}

export const TransactionHistory: React.FC = () => {
  const { publicKey, isConnected } = useWallet();
  const [transactions, setTransactions] = useState<TransactionRecordDisplay[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isConnected || !publicKey) {
      setTransactions([]);
      setIsLoading(false);
      return;
    }

    const loadTransactions = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // Fetch transactions from Horizon
        const response = await horizonServer
          .transactions()
          .forAccount(publicKey)
          .limit(10)
          .order('desc')
          .call();

        // Map Horizon transactions to display format
        const txs: TransactionRecordDisplay[] = (response.records || [])
          .slice(0, 10)
          .map((tx: any) => {
            // Determine transaction type
            let type: 'deposit' | 'withdraw' | 'transfer' | 'payment' = 'payment';
            let amount = '0';
            let asset = 'XLM';

            if (tx.operations) {
              tx.operations.forEach((op: any) => {
                if (op.type === 'payment') {
                  type = 'transfer';
                  amount = op.amount || '0';
                  asset = op.asset_code || 'XLM';
                } else if (op.type === 'manage_buy_offer' || op.type === 'manage_sell_offer') {
                  type = 'transfer';
                }
              });
            }

            return {
              id: tx.id,
              date: new Date(tx.created_at).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              }),
              type,
              amount,
              status: tx.successful ? 'success' : 'failed',
              asset,
            };
          });

        setTransactions(txs);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load transactions';
        setError(message);
        // Set placeholder data for demo
        setTransactions([
          {
            id: '1',
            date: 'Mar 28, 14:32',
            type: 'deposit',
            amount: '1,000.00',
            status: 'success',
            asset: 'USDC',
          },
          {
            id: '2',
            date: 'Mar 27, 09:15',
            type: 'deposit',
            amount: '500.00',
            status: 'success',
            asset: 'USDC',
          },
          {
            id: '3',
            date: 'Mar 25, 16:42',
            type: 'withdraw',
            amount: '250.00',
            status: 'success',
            asset: 'USDC',
          },
        ]);
      } finally {
        setIsLoading(false);
      }
    };

    loadTransactions();
  }, [isConnected, publicKey]);

  if (!isConnected) {
    return (
      <div className="bg-card border border-border rounded-xl p-6">
        <p className="text-sm text-foreground/60">
          Connect your wallet to view transaction history
        </p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-12" />
        ))}
      </div>
    );
  }

  if (error && transactions.length === 0) {
    return (
      <div className="bg-card border border-border rounded-xl p-6 flex gap-3">
        <AlertCircle className="h-5 w-5 text-foreground/50 flex-shrink-0 mt-0.5" />
        <div>
          <p className="font-medium mb-1">Using Demo Data</p>
          <p className="text-sm text-foreground/60">
            Showing sample transactions. Connect to Horizon to see your actual transactions.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-muted/50">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold">Date</th>
              <th className="px-6 py-3 text-left text-sm font-semibold">Type</th>
              <th className="px-6 py-3 text-right text-sm font-semibold">Amount</th>
              <th className="px-6 py-3 text-left text-sm font-semibold">Asset</th>
              <th className="px-6 py-3 text-right text-sm font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {transactions.map((tx) => (
              <tr key={tx.id} className="hover:bg-muted/30 transition">
                <td className="px-6 py-4 text-sm">{tx.date}</td>
                <td className="px-6 py-4 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="capitalize font-medium">{tx.type}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm font-semibold text-right">
                  {tx.type === 'withdraw' ? '-' : '+'}${tx.amount}
                </td>
                <td className="px-6 py-4 text-sm">{tx.asset}</td>
                <td className="px-6 py-4 text-sm text-right">
                  <TransactionStatusBadge status={tx.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {transactions.length === 0 && (
        <div className="p-8 text-center">
          <p className="text-foreground/60">No transactions yet</p>
        </div>
      )}
    </div>
  );
};
