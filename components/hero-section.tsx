'use client';

import React from 'react';
import Link from 'next/link';
import { useWallet } from '@/app/contexts/wallet-context';
import { Button } from '@/components/ui/button';
import { ArrowRight, TrendingUp } from 'lucide-react';

export const HeroSection: React.FC = () => {
  const { isConnected } = useWallet();

  return (
    <section className="relative py-20 md:py-32 overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/5 -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Left side - Content */}
          <div className="flex flex-col gap-6">
            <div className="inline-flex items-center gap-2 w-fit px-3 py-1 rounded-full bg-accent/20">
              <TrendingUp className="w-4 h-4 text-accent" />
              <span className="text-sm font-medium text-accent">Sustainable Yield Farming</span>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-balance leading-tight">
              Earn Passive Income on{' '}
              <span className="text-primary">Stellar</span>
            </h1>

            <p className="text-lg text-foreground/70 text-balance max-w-md">
              RemiSave is a smart vault that automates yield farming strategies
              on the Stellar blockchain. Deposit once, earn continuously with
              transparent fees and no middlemen.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              {isConnected ? (
                <Link href="/dashboard">
                  <Button size="lg" className="gap-2">
                    Go to Dashboard <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              ) : (
                <Button size="lg" className="gap-2">
                  Get Started <ArrowRight className="w-4 h-4" />
                </Button>
              )}
              <Button size="lg" variant="outline">
                Learn More
              </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 pt-8 border-t border-border">
              <div>
                <div className="text-2xl font-bold text-primary">$50M</div>
                <div className="text-sm text-foreground/60">TVL</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-accent">12.5%</div>
                <div className="text-sm text-foreground/60">APY</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-primary">10k+</div>
                <div className="text-sm text-foreground/60">Users</div>
              </div>
            </div>
          </div>

          {/* Right side - Visual */}
          <div className="hidden md:flex flex-col gap-6">
            <div className="relative">
              {/* Dashboard preview card */}
              <div className="bg-card border border-border rounded-xl p-6 shadow-lg">
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm text-foreground/60 mb-1">Your Balance</p>
                      <p className="text-3xl font-bold">$5,234.50</p>
                    </div>
                    <div className="flex items-center gap-1 text-accent">
                      <TrendingUp className="w-5 h-5" />
                      <span className="text-sm font-semibold">+12.5%</span>
                    </div>
                  </div>

                  <div className="h-32 bg-muted/50 rounded-lg flex items-end justify-around gap-1 p-4">
                    {[40, 60, 35, 80, 50, 70, 45, 90].map((height, i) => (
                      <div
                        key={i}
                        className="flex-1 bg-gradient-to-t from-primary to-primary/50 rounded"
                        style={{
                          height: `${height}%`,
                        }}
                      />
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="bg-muted/50 rounded-lg p-3">
                      <p className="text-foreground/60 text-xs mb-1">Yield Earned</p>
                      <p className="font-semibold">$623.45</p>
                    </div>
                    <div className="bg-muted/50 rounded-lg p-3">
                      <p className="text-foreground/60 text-xs mb-1">APY</p>
                      <p className="font-semibold">12.5%</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
