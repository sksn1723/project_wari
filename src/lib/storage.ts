import { AppData, PaymentEvent } from "@/types";

const STORAGE_KEY = "warikan_app_data";

function loadData(): AppData {
  if (typeof window === "undefined") return { events: [] };
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return { events: [] };
  try {
    return JSON.parse(raw) as AppData;
  } catch {
    return { events: [] };
  }
}

function saveData(data: AppData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function getEvents(): PaymentEvent[] {
  return loadData().events;
}

export function saveEvent(event: PaymentEvent): void {
  const data = loadData();
  const idx = data.events.findIndex((e) => e.id === event.id);
  if (idx >= 0) {
    data.events[idx] = event;
  } else {
    data.events.unshift(event);
  }
  saveData(data);
}

export function deleteEvent(id: string): void {
  const data = loadData();
  data.events = data.events.filter((e) => e.id !== id);
  saveData(data);
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
