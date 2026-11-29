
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

    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.SUPABASE_SERVICE_ROLE_KEY
    ) {
      console.error("Missing Supabase environment variables");

      return NextResponse.json(
        { error: "Supabase environment variables are missing" },
        { status: 500 }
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

    if (error) {
      console.error("Supabase group creation error:", error);

      return NextResponse.json(
        { error: "Database error. Check Vercel function logs." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      group: data,
      organizerToken,
    });

  } catch (error) {
    console.error("Group creation failed:", error);

    return NextResponse.json(
      { error: "Unexpected server error" },
      { status: 500 }
    );
  }
}

