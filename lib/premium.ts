export function apakahPremium(
  premiumSampai: string | null | undefined,
  sekarang: Date = new Date(),
): boolean {
  if (!premiumSampai) return false;
  const sampai = new Date(premiumSampai);
  return Number.isFinite(sampai.getTime()) && sampai > sekarang;
}
