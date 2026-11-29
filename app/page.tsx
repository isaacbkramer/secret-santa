
"use client";

import { useState } from "react";

export default function Home() {
  const [name, setName] = useState("");
  const [budget, setBudget] = useState("£25");
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  async function createGroup() {
    setLoading(true);

    try {
      const res = await fetch("/api/groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, budget }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      localStorage.setItem(
        `organizer-${data.group.id}`,
        data.organizerToken
      );

      setResult(data);
    } catch (e: any) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  }

  const invite = result
    ? `${window.location.origin}/santa/${result.group.id}`
    : "";

  return (
    <main className="min-h-screen bg-[#f8f5ef] text-[#243b32] flex items-center justify-center p-6">
      <div className="bg-white rounded-3xl shadow-xl p-8 max-w-lg w-full">
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">🎅</div>
          <h1 className="text-4xl font-bold">Secret Santa</h1>
          <p className="text-gray-500 mt-2">
            A little magic. A little mystery. A lot of presents.
          </p>
        </div>

        {!result ? (
          <div className="space-y-4">
            <label className="block text-sm font-semibold">
              Group name
              <input
                className="w-full mt-2 p-3 rounded-xl border"
                placeholder="e.g. Christmas 2026"
                value={name}
                onChange={e => setName(e.target.value)}
              />
            </label>

            <label className="block text-sm font-semibold">
              Gift budget
              <input
                className="w-full mt-2 p-3 rounded-xl border"
                value={budget}
                onChange={e => setBudget(e.target.value)}
              />
            </label>

            <button
              onClick={createGroup}
              disabled={!name.trim() || loading}
              className="w-full bg-[#243b32] text-white rounded-xl p-4 font-bold disabled:opacity-50"
            >
              {loading ? "Creating..." : "Create my Secret Santa 🎁"}
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <h2 className="text-xl font-bold text-center">
              Your group is ready! 🎄
            </h2>

            <p className="text-sm text-gray-600">
              Share this invitation with everyone who wants to participate.
            </p>

            <div className="bg-gray-100 rounded-xl p-3 break-all text-sm">
              {invite}
            </div>

            <button
              onClick={() => navigator.clipboard.writeText(invite)}
              className="w-full bg-[#243b32] text-white rounded-xl p-3 font-semibold"
            >
              Copy invitation link
            </button>

            <p className="text-xs text-red-600">
              Save your organizer access in this browser. Do not share your
              organizer credentials.
            </p>

            <a
              href={`/santa/${result.group.id}`}
              className="block text-center underline"
            >
              Open your group
            </a>
          </div>
        )}
      </div>
    </main>
  );
}

