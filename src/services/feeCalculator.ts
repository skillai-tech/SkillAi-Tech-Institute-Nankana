import { Course } from '../types';

export interface CoursePricingBreakdown {
  isPerMonth: boolean;
  unitFee: number;
  monthlyFee: number;
  durationMonths: number;
  totalFee: number;
  feeLabel: string;
  displayFee: string;
  breakdownText: string;
}

export function parseCourseDurationMonths(duration?: string): number {
  const raw = (duration || '').trim();
  if (!raw) return 1;

  const monthMatch = raw.match(/(\d+(?:\.\d+)?)\s*(?:months?|mos?)\b/i);
  if (monthMatch) {
    const val = parseFloat(monthMatch[1]);
    if (Number.isFinite(val) && val > 0) return Math.max(1, val);
  }

  const weekMatch = raw.match(/(\d+(?:\.\d+)?)\s*weeks?\b/i);
  if (weekMatch) {
    const val = parseFloat(weekMatch[1]);
    if (Number.isFinite(val) && val > 0) return Math.max(1, Math.round(val / 4));
  }

  const dayMatch = raw.match(/(\d+(?:\.\d+)?)\s*days?\b/i);
  if (dayMatch) {
    const val = parseFloat(dayMatch[1]);
    if (Number.isFinite(val) && val > 0) return Math.max(1, Math.round(val / 30));
  }

  return 1;
}

export function isMonthlyFeeString(feeText?: string): boolean {
  return /\/\s*mo(?:nth)?\b|\bper\s*month\b|\bmonthly\b/i.test(feeText || '');
}

export function isExplicitTotalFeeString(feeText?: string): boolean {
  return /\b(full\s*course|total\s*fee|one[\s-]*time|lump\s*sum|package)\b/i.test(feeText || '');
}

export function calculateCoursePricing(
  course?: Partial<Pick<Course, 'fee' | 'feePKR' | 'duration'>> | null
): CoursePricingBreakdown {
  const feeText = course?.fee || '';
  const durationText = course?.duration || '';
  const numericFromText = parseInt(feeText.replace(/\D/g, ''), 10);
  const unitFee = Math.max(
    0,
    Math.round(
      typeof course?.feePKR === 'number' && course.feePKR > 0
        ? course.feePKR
        : Number.isFinite(numericFromText)
        ? numericFromText
        : 0
    )
  );

  const durationMonths = parseCourseDurationMonths(durationText);
  const explicitTotal = isExplicitTotalFeeString(feeText);
  const isPerMonth = !explicitTotal && (isMonthlyFeeString(feeText) || durationMonths > 1);
  const totalFee = isPerMonth ? Math.round(unitFee * durationMonths) : unitFee;
  const displayFee = isPerMonth
    ? `PKR ${unitFee.toLocaleString()} / month`
    : `PKR ${unitFee.toLocaleString()}`;

  const breakdownText =
    isPerMonth && durationMonths > 1
      ? `${durationMonths} Months × PKR ${unitFee.toLocaleString()}/month`
      : durationText || 'Full Course Package';

  return {
    isPerMonth,
    unitFee,
    monthlyFee: unitFee,
    durationMonths,
    totalFee,
    feeLabel: isPerMonth ? 'Monthly Fee' : 'Course Fee',
    displayFee,
    breakdownText
  };
}
