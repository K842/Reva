'use client';

import React from 'react';
import Link from 'next/link';
import { useWallet } from '@/app/contexts/wallet-context';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';

export const CtaSection: React.FC = () => {
  const { isConnected } = useWallet();

  return (
    <section className="py-20 md:py-32 bg-gradient-to-r from-primary/20 via-transparent to-accent/20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Start Earning Today
          </h2>
          <p className="text-foreground/60 text-lg mb-8 max-w-2xl mx-auto">
            Join thousands of investors earning passive income on Stellar. No
            minimum deposit, no lockups, withdraw anytime.
          </p>

          {isConnected ? (
            <Link href="/dashboard">
              <Button size="lg" className="gap-2">
                Open Dashboard <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          ) : (
            <Button size="lg" className="gap-2">
              Get Started Now <ArrowRight className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>
    </section>
  );
};
