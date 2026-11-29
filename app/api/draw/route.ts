
import { NextResponse } from "next/server";
import { randomInt, timingSafeEqual } from "crypto";
import { supabase } from "@/lib/supabase";

function secureEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

export async function POST(req: Request) {
  try {
    const { groupId, organizerToken } = await req.json();

    const { data: group } = await supabase
      .from("groups")
      .select("*")
      .eq("id", groupId)
      .single();

    if (
      !group ||
      typeof organizerToken !== "string" ||
      !secureEqual(group.organizer_token, organizerToken)
    ) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    if (group.drawn) {
      return NextResponse.json(
        { error: "Draw has already happened" },
        { status: 400 }
      );
    }

    const { data: people, error } = await supabase
      .from("participants")
      .select("id")
      .eq("group_id", groupId);

    if (error) throw error;

    if (!people || people.length < 3) {
      return NextResponse.json(
        { error: "You need at least 3 participants" },
        { status: 400 }
      );
    }

    let receivers: typeof people;

    do {
      receivers = shuffle(people);
    } while (
      receivers.some((person, i) => person.id === people[i].id)
    );

    const rows = people.map((person, i) => ({
      group_id: groupId,
      giver_id: person.id,
      receiver_id: receivers[i].id,
    }));

    const { error: insertError } = await supabase
      .from("assignments")
      .insert(rows);

    if (insertError) throw insertError;

    const { data: updated, error: updateError } = await supabase
      .from("groups")
      .update({ drawn: true })
      .eq("id", groupId)
      .eq("drawn", false)
      .select("id");

    if (updateError || !updated?.length) {
      await supabase.from("assignments").delete().eq("group_id", groupId);
      throw updateError || new Error("Could not finalize draw");
    }

    return NextResponse.json({
      success: true,
      participantCount: people.length,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not complete draw" },
      { status: 500 }
    );
  }
}
