'use client';

import React from 'react';
import { Shield, Zap, Lock, BarChart3 } from 'lucide-react';

const features = [
  {
    icon: Shield,
    title: 'Secure Smart Contracts',
    description:
      'Audited contracts on Stellar blockchain with battle-tested security measures.',
  },
  {
    icon: Zap,
    title: 'Optimized Strategies',
    description:
      'Automated yield farming strategies continuously optimized for maximum returns.',
  },
  {
    icon: Lock,
    title: 'No Intermediaries',
    description:
      'Direct interaction with smart contracts. No third-party custody or hidden fees.',
  },
  {
    icon: BarChart3,
    title: 'Transparent Analytics',
    description:
      'Real-time performance tracking and detailed transaction history on-chain.',
  },
];

export const FeaturesSection: React.FC = () => {
  return (
    <section className="py-20 md:py-32 bg-muted/30" id="features">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Why Choose RemiSave?</h2>
          <p className="text-foreground/60 max-w-2xl mx-auto text-lg">
            Built on Stellar for security, efficiency, and transparency. The vault
            you can trust for long-term yield farming.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                className="bg-card border border-border rounded-xl p-6 hover:shadow-lg transition-shadow"
              >
                <div className="mb-4 w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-foreground/60 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
