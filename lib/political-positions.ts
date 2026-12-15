export const politicalPositions = [
  { en: "Convener", bn: "আহ্বায়ক" },
  { en: "Member Secretary", bn: "সদস্যসচিব" },
  { en: "Organizing Secretary", bn: "সাংগঠনিক সম্পাদক" },
  { en: "Finance Secretary", bn: "অর্থ সম্পাদক" },
  { en: "International Liaison Secretary", bn: "আন্তর্জাতিক লিয়াজোঁ বিষয়ক সম্পাদক" },
  { en: "Office Secretary", bn: "দপ্তর সম্পাদক" },
  { en: "Law Secretary", bn: "আইন সম্পাদক" },
  { en: "Publicity and Media Secretary", bn: "প্রচার ও মিডিয়া সম্পাদক" },
  { en: "Program and Planning Secretary", bn: "কর্মসূচি ও পরিকল্পনা সম্পাদক" },
  { en: "Member and Others", bn: "সদস্য ও অন্যান্য" }
] as const;

export function translatePoliticalPosition(value?: string | null): string {
  const trimmed = value?.trim() ?? "";
  if (!trimmed) return "";
  return politicalPositions.find((position) => position.bn === trimmed)?.en ?? trimmed;
}
