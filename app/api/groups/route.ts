import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { supabase } from "@/lib/supabase";

export async function POST(req: Request) {
  try {
    const { name, budget } = await req.json();

    if (!name?.trim()) {
      return NextResponse.json(
        { error: "Group name is required" },
        { status: 400 }
      );
    }

    const organizerToken = randomBytes(32).toString("hex");

    const { data, error } = await supabase
      .from("groups")
      .insert({
        name: name.trim(),
        budget: budget || null,
        organizer_token: organizerToken,
      })
      .select("id, name, budget")
      .single();

    if (error) throw error;

    return NextResponse.json({
      group: data,
      organizerToken,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not create group" },
      { status: 500 }
    );
  }
}
