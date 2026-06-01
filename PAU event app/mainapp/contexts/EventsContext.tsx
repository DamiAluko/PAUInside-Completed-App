import React, { createContext, useContext } from "react";
import { useEvents } from "@/hooks/useEvents";

type EventsContextType = ReturnType<typeof useEvents>;

const EventsContext = createContext<EventsContextType | null>(null);

export function EventsProvider({ children }: { children: React.ReactNode }) {
  const events = useEvents();
  return (
    <EventsContext.Provider value={events}>{children}</EventsContext.Provider>
  );
}

export function useEventsContext(): EventsContextType {
  const ctx = useContext(EventsContext);
  if (!ctx)
    throw new Error("useEventsContext must be used within an EventsProvider");
  return ctx;
}
