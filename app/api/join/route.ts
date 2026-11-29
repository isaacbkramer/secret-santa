
import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { supabase } from "@/lib/supabase";

export async function POST(req: Request) {
  try {
    const { groupId, name, email } = await req.json();

    if (!groupId || !name?.trim() || !email?.trim()) {
      return NextResponse.json(
        { error: "Please fill in all fields" },
        { status: 400 }
      );
    }

    const { data: group } = await supabase
      .from("groups")
      .select("drawn")
      .eq("id", groupId)
      .single();

    if (!group || group.drawn) {
      return NextResponse.json(
        { error: "Group unavailable or already drawn" },
        { status: 400 }
      );
    }

    const accessToken = randomBytes(32).toString("hex");

    const { data, error } = await supabase
      .from("participants")
      .insert({
        group_id: groupId,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        access_token: accessToken,
      })
      .select("id, name")
      .single();

    if (error) throw error;

    return NextResponse.json({
      participant: data,
      accessToken,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not join group. Check whether you're already registered." },
      { status: 400 }
    );
  }
}
