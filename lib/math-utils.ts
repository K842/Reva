// Math utilities for bigint handling
export const DECIMALS = 7; // Stellar standard is 7 decimals
export const ONE_TOKEN = BigInt(10 ** DECIMALS);

// Convert human-readable amount to stroops/smallest unit
export const toSmallestUnit = (amount: number | string): bigint => {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return BigInt(Math.floor(num * Number(ONE_TOKEN)));
};

// Convert stroops/smallest unit to human-readable amount
export const toLargestUnit = (amount: bigint): number => {
  return Number(amount) / Number(ONE_TOKEN);
};

// Format amount for display
export const formatAmount = (amount: bigint, decimals: number = 4): string => {
  const displayAmount = toLargestUnit(amount);
  return displayAmount.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  });
};

// Parse percentage value
export const parsePercentage = (value: string): number => {
  const parsed = parseFloat(value);
  return isNaN(parsed) ? 0 : parsed;
};

// Calculate compound interest
export const calculateCompoundInterest = (
  principal: bigint,
  rate: number,
  time: number
): bigint => {
  const rateDecimal = rate / 100;
  const result = Number(principal) * Math.pow(1 + rateDecimal, time);
  return BigInt(Math.floor(result));
};

// Calculate shares from deposit amount
export const calculateSharesFromDeposit = (
  depositAmount: bigint,
  totalAssets: bigint,
  totalShares: bigint
): bigint => {
  if (totalAssets === BigInt(0)) {
    return depositAmount; // Initial deposit
  }
  return (depositAmount * totalShares) / totalAssets;
};

// Calculate assets from shares
export const calculateAssetsFromShares = (
  shares: bigint,
  totalAssets: bigint,
  totalShares: bigint
): bigint => {
  if (totalShares === BigInt(0)) {
    return BigInt(0);
  }
  return (shares * totalAssets) / totalShares;
};

// Minimum of two bigints
export const minBigInt = (a: bigint, b: bigint): bigint => (a < b ? a : b);

// Maximum of two bigints
export const maxBigInt = (a: bigint, b: bigint): bigint => (a > b ? a : b);

// Clamp bigint between min and max
export const clampBigInt = (value: bigint, min: bigint, max: bigint): bigint =>
  maxBigInt(min, minBigInt(value, max));

// Safe division with error handling
export const safeDivide = (
  numerator: bigint,
  denominator: bigint,
  defaultValue: bigint = BigInt(0)
): bigint => {
  if (denominator === BigInt(0)) {
    return defaultValue;
  }
  return numerator / denominator;
};

// Calculate percentage of amount
export const calculatePercentage = (amount: bigint, percentage: number): bigint => {
  return (amount * BigInt(Math.floor(percentage * 100))) / BigInt(10000);
};

// Add two bigints with overflow check
export const safeAdd = (a: bigint, b: bigint, maxValue?: bigint): bigint => {
  const result = a + b;
  if (maxValue && result > maxValue) {
    throw new Error('Value overflow');
  }
  return result;
};

// Subtract two bigints with underflow check
export const safeSubtract = (a: bigint, b: bigint): bigint => {
  if (a < b) {
    throw new Error('Value underflow');
  }
  return a - b;
};
