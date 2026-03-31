"use client";

import { useEffect, useState, useCallback } from "react";
import { PaymentEvent } from "@/types";
import { getEvents, saveEvent, deleteEvent } from "@/lib/storage";
import { calculatePayment } from "@/lib/calculate";
import EventForm from "./EventForm";
import EventCard from "./EventCard";

export default function WarikanApp() {
  const [events, setEvents] = useState<PaymentEvent[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState<PaymentEvent | null>(null);

  const reload = useCallback(() => {
    setEvents(getEvents());
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  function handleSave(event: PaymentEvent) {
    saveEvent(event);
    reload();
    setShowForm(false);
    setEditingEvent(null);
  }

  function handleDelete(id: string) {
    if (!confirm("この支払いを削除しますか？")) return;
    deleteEvent(id);
    reload();
  }

  function handleEdit(event: PaymentEvent) {
    setEditingEvent(event);
    setShowForm(false);
  }

  function handleTogglePaid(eventId: string, memberId: string) {
    const event = events.find((e) => e.id === eventId);
    if (!event) return;

    const updatedMembers = event.members.map((m) =>
      m.id === memberId ? { ...m, paid: !m.paid } : m
    );
    const updatedResults = calculatePayment(
      event.totalAmount,
      updatedMembers,
      event.calcMode,
      event.remainderMemberId,
      event.roundUnit
    );
    const updated: PaymentEvent = {
      ...event,
      members: updatedMembers,
      results: updatedResults,
    };
    saveEvent(updated);
    reload();
  }

  const isFormOpen = showForm || editingEvent !== null;

  return (
    <div className="space-y-4">
      {/* 新規登録エリア */}
      {isFormOpen ? (
        <EventForm
          onSave={handleSave}
          onCancel={() => {
            setShowForm(false);
            setEditingEvent(null);
          }}
          initial={editingEvent ?? undefined}
        />
      ) : (
        <button
          onClick={() => setShowForm(true)}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 py-4 text-base font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 active:bg-indigo-800"
        >
          <svg
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>
          支払いを登録
        </button>
      )}

      {/* イベント一覧 */}
      {events.length === 0 && !isFormOpen && (
        <div className="rounded-2xl bg-white px-6 py-10 text-center shadow-sm ring-1 ring-gray-100">
          <p className="text-lg font-medium text-gray-400">
            まだ支払いが登録されていません
          </p>
          <p className="mt-1 text-sm text-gray-300">
            上のボタンから支払いを登録してみましょう
          </p>
        </div>
      )}

      {events.map((event) => (
        <EventCard
          key={event.id}
          event={event}
          onTogglePaid={handleTogglePaid}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      ))}
    </div>
  );
}
