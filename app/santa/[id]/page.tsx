
"use client";

import { useState } from "react";
import { useParams } from "next/navigation";

export default function SantaPage() {
  const { id } = useParams<{ id: string }>();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [wishlist, setWishlist] = useState("");
  const [participant, setParticipant] = useState<any>(null);
  const [assignment, setAssignment] = useState<any>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function join() {
    setLoading(true);
    try {
      const res = await fetch("/api/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groupId: id, name, email }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setParticipant(data.participant);
      localStorage.setItem(
        `participant-${id}`,
        JSON.stringify({
          id: data.participant.id,
          token: data.accessToken,
        })
      );
    } catch (e: any) {
      setMessage(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function reveal() {
    const saved = JSON.parse(
      localStorage.getItem(`participant-${id}`) || "null"
    );

    if (!saved) {
      setMessage("Please join the group first.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/assignment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          participantId: saved.id,
          accessToken: saved.token,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setAssignment(data);
    } catch (e: any) {
      setMessage(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function saveWishlist() {
    const saved = JSON.parse(
      localStorage.getItem(`participant-${id}`) || "null"
    );

    if (!saved) return;

    const res = await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        participantId: saved.id,
        accessToken: saved.token,
        wishlist,
      }),
    });

    const data = await res.json();
    setMessage(res.ok ? "Wishlist saved!" : data.error);
  }

  return (
    <main className="min-h-screen bg-[#f8f5ef] flex items-center justify-center p-6 text-[#243b32]">
      <div className="bg-white rounded-3xl shadow-xl p-8 max-w-lg w-full">
        <div className="text-center mb-8">
          <div className="text-6xl">🎁</div>
          <h1 className="text-3xl font-bold mt-3">
            You're invited!
          </h1>
          <p className="text-gray-500 mt-2">
            Join the Christmas gift exchange.
          </p>
        </div>

        {!participant && !assignment && (
          <div className="space-y-4">
            <input
              className="w-full border p-3 rounded-xl"
              placeholder="Your name"
              value={name}
              onChange={e => setName(e.target.value)}
            />
            <input
              className="w-full border p-3 rounded-xl"
              placeholder="Your email"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
            <button
              onClick={join}
              disabled={loading || !name.trim() || !email.trim()}
              className="w-full bg-[#243b32] text-white p-4 rounded-xl font-bold"
            >
              {loading ? "Joining..." : "Join the group"}
            </button>
          </div>
        )}

        {participant && !assignment && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-center">
              Welcome, {participant.name}! 🎄
            </h2>

            <textarea
              className="w-full border rounded-xl p-3"
              placeholder="Your wishlist (optional)"
              rows={4}
              value={wishlist}
              onChange={e => setWishlist(e.target.value)}
            />

            <button
              onClick={saveWishlist}
              className="w-full border border-[#243b32] p-3 rounded-xl"
            >
              Save wishlist
            </button>

            <button
              onClick={reveal}
              disabled={loading}
              className="w-full bg-[#243b32] text-white p-4 rounded-xl font-bold"
            >
              {loading ? "Checking..." : "Reveal my Secret Santa 🎅"}
            </button>
          </div>
        )}

        {assignment && (
          <div className="text-center space-y-4">
            <p className="text-gray-500">Your mission is to buy a gift for...</p>
            <div className="text-4xl">🎄</div>
            <h2 className="text-4xl font-bold">
              {assignment.recipient.name}
            </h2>
            <p className="text-gray-500">
              Keep it secret. Don't tell anyone!
            </p>
            {assignment.group.budget && (
              <p>Gift budget: {assignment.group.budget}</p>
            )}
            {assignment.recipient.wishlist && (
              <div className="bg-gray-100 rounded-xl p-4 text-left">
                <strong>Wishlist</strong>
                <p>{assignment.recipient.wishlist}</p>
              </div>
            )}
          </div>
        )}

        {message && (
          <p className="mt-4 text-center text-sm text-red-600">
            {message}
          </p>
        )}
      </div>
    </main>
  );
}
