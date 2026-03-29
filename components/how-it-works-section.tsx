'use client';

import React from 'react';
import { CheckCircle2 } from 'lucide-react';

const steps = [
  {
    number: 1,
    title: 'Connect Wallet',
    description:
      'Link your Freighter wallet to RemiSave securely. Your keys never leave your device.',
  },
  {
    number: 2,
    title: 'Deposit Assets',
    description:
      'Deposit USDC or other supported assets into the vault. Instant liquidity and no lockups.',
  },
  {
    number: 3,
    title: 'Earn Yields',
    description:
      'Watch your balance grow as the vault executes optimized strategies 24/7 on Stellar.',
  },
  {
    number: 4,
    title: 'Withdraw Anytime',
    description:
      'Withdraw your funds and earned yields at any time with no penalties or delays.',
  },
];

export const HowItWorksSection: React.FC = () => {
  return (
    <section className="py-20 md:py-32" id="how-it-works">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">How It Works</h2>
          <p className="text-foreground/60 max-w-2xl mx-auto text-lg">
            Get started with RemiSave in four simple steps and start earning
            passive income today.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, index) => (
            <div key={index} className="relative">
              {/* Connector line */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-12 left-[50%] right-0 h-0.5 bg-gradient-to-r from-primary/50 to-transparent" />
              )}

              <div className="bg-card border border-border rounded-xl p-6 relative z-10">
                {/* Step number circle */}
                <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-bold mb-4">
                  {step.number}
                </div>

                <h3 className="font-semibold text-lg mb-2">{step.title}</h3>
                <p className="text-foreground/60 text-sm leading-relaxed mb-4">
                  {step.description}
                </p>

                <div className="flex items-center gap-2 text-primary text-sm font-medium">
                  <CheckCircle2 className="w-4 h-4" />
                  Ready to start
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
