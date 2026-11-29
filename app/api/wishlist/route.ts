
import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { supabase } from "@/lib/supabase";

export async function POST(req: Request) {
  try {
    const { participantId, accessToken, wishlist } = await req.json();

    const { data: person } = await supabase
      .from("participants")
      .select("access_token, group_id")
      .eq("id", participantId)
      .single();

    if (!person || typeof accessToken !== "string") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const a = Buffer.from(person.access_token);
    const b = Buffer.from(accessToken);

    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: group } = await supabase
      .from("groups")
      .select("drawn")
      .eq("id", person.group_id)
      .single();

    if (group?.drawn) {
      return NextResponse.json(
        { error: "Wishlists are locked after the draw" },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from("participants")
      .update({ wishlist: String(wishlist || "").slice(0, 2000) })
      .eq("id", participantId);

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Could not save wishlist" },
      { status: 500 }
    );
  }
}
