
import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { supabase } from "@/lib/supabase";

function secureEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function POST(req: Request) {
  try {
    const { participantId, accessToken } = await req.json();

    const { data: participant } = await supabase
      .from("participants")
      .select("id, group_id, access_token")
      .eq("id", participantId)
      .single();

    if (
      !participant ||
      typeof accessToken !== "string" ||
      !secureEqual(participant.access_token, accessToken)
    ) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { data: group } = await supabase
      .from("groups")
      .select("name, budget, drawn")
      .eq("id", participant.group_id)
      .single();

    if (!group?.drawn) {
      return NextResponse.json(
        { error: "The draw hasn't happened yet" },
        { status: 400 }
      );
    }

    const { data: assignment } = await supabase
      .from("assignments")
      .select("receiver_id")
      .eq("giver_id", participantId)
      .eq("group_id", participant.group_id)
      .single();

    if (!assignment) {
      return NextResponse.json(
        { error: "Assignment not found" },
        { status: 404 }
      );
    }

    const { data: recipient } = await supabase
      .from("participants")
      .select("name, wishlist")
      .eq("id", assignment.receiver_id)
      .single();

    return NextResponse.json({
      group,
      recipient,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not retrieve assignment" },
      { status: 500 }
    );
  }
}
