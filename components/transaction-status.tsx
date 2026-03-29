'use client';

import React from 'react';
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  Loader2,
  XCircle,
} from 'lucide-react';
import { getErrorMessage } from '@/lib/types';

interface TransactionStatusProps {
  status: 'pending' | 'success' | 'failed';
  errorCode?: number;
}

export const TransactionStatus: React.FC<TransactionStatusProps> = ({
  status,
  errorCode,
}) => {
  switch (status) {
    case 'pending':
      return (
        <div className="flex items-center gap-2 text-sm">
          <Loader2 className="w-4 h-4 animate-spin text-primary" />
          <span className="text-foreground/70">Pending</span>
        </div>
      );

    case 'success':
      return (
        <div className="flex items-center gap-2 text-sm">
          <CheckCircle2 className="w-4 h-4 text-accent" />
          <span className="text-accent font-medium">Confirmed</span>
        </div>
      );

    case 'failed':
      return (
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 text-sm">
            <XCircle className="w-4 h-4 text-destructive" />
            <span className="text-destructive font-medium">Failed</span>
          </div>
          {errorCode !== undefined && (
            <p className="text-xs text-destructive/70">
              {getErrorMessage(errorCode)}
            </p>
          )}
        </div>
      );

    default:
      return null;
  }
};

interface TransactionStatusBadgeProps {
  status: 'pending' | 'success' | 'failed';
}

export const TransactionStatusBadge: React.FC<TransactionStatusBadgeProps> = ({
  status,
}) => {
  const statusConfig = {
    pending: {
      bg: 'bg-primary/10',
      text: 'text-primary',
      icon: Clock,
      label: 'Pending',
    },
    success: {
      bg: 'bg-accent/10',
      text: 'text-accent',
      icon: CheckCircle2,
      label: 'Success',
    },
    failed: {
      bg: 'bg-destructive/10',
      text: 'text-destructive',
      icon: XCircle,
      label: 'Failed',
    },
  };

  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${config.bg}`}>
      <Icon className={`w-4 h-4 ${config.text}`} />
      <span className={`text-xs font-semibold ${config.text}`}>
        {config.label}
      </span>
    </div>
  );
};
