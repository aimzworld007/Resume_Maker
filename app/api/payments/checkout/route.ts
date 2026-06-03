import { NextResponse } from "next/server";
import { donateUrl } from "@/lib/donate";

export async function POST() {
  return NextResponse.json({
    url: donateUrl,
    message: "AI Resume Builder is open source. Donations are optional."
  });
}
