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
  { en: "Member & Other", bn: "সদস্য ও অন্যান্য" }
] as const;

const legacyPoliticalPositions: Record<string, string> = {
  "Member and Others": "Member & Other",
  "Member & Others": "Member & Other"
};

export function translatePoliticalPosition(value?: string | null): string {
  const trimmed = value?.trim() ?? "";
  if (!trimmed) return "";
  return legacyPoliticalPositions[trimmed] ?? politicalPositions.find((position) => position.bn === trimmed)?.en ?? trimmed;
}

export function displayPoliticalPosition(profile?: { applyingPosition?: string; applyingPositionCustom?: string } | null): string {
  const position = translatePoliticalPosition(profile?.applyingPosition);
  const custom = profile?.applyingPositionCustom?.trim();
  if (position === "Member & Other" && custom) return custom;
  return position;
}

export function politicalProfileCustomSection(profile?: Record<string, unknown> | null) {
  if (!profile) return null;
  const rows: Array<[string, string]> = [
    ["Father's Name", String(profile.fathersName ?? "")],
    ["Mother's Name", String(profile.mothersName ?? "")],
    ["District", String(profile.district ?? "")],
    ["Upazila", String(profile.upazila ?? "")],
    ["Union", String(profile.union ?? "")],
    ["Post Office", String(profile.postOffice ?? "")],
    ["Village", String(profile.village ?? "")],
    ["Present Address", String(profile.presentAddress ?? "")],
    ["Party / Organisation", String(profile.partyOrOrganisation ?? "")],
    ["Constituency", String(profile.constituency ?? "")],
    ["Current Position", String(profile.currentPosition ?? "")],
    ["Personal Statement", String(profile.personalStatement ?? "")]
  ];
  const activities = Array.isArray(profile.activities) ? profile.activities as Array<Record<string, unknown>> : [];
  activities.forEach((item, index) => {
    const value = [item.title, item.organisation, item.period, item.description].filter(Boolean).join(" — ");
    if (value) rows.push([`Political Activity ${index + 1}`, value]);
  });
  const fields = rows.filter(([, value]) => value.trim()).map(([label, value], index) => ({ id: `political-${index}`, label, value: value.trim() }));
  return fields.length ? { id: "political-profile", title: "Political Profile", fields } : null;
}
