const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useCallback, useEffect, useRef, useState } from "react";

import { getMyTeamsCalendar } from "@/lib/teamsCalendar";

const CONNECTOR_ID = "6b1062be7ddc24305f638e9f";
const EMPTY = { loading: true, connected: false, signedIn: true, events: [], error: null };

// Owns the student's Teams calendar state: connection status, synced events and the
// connect/disconnect actions. Connection status comes from the data call itself.
export function useTeamsCalendar() {
  const [state, setState] = useState(EMPTY);
  const pollRef = useRef(null);

  const refresh = useCallback(async () => {
    try {
      const result = await getMyTeamsCalendar();
      setState({
        loading: false,
        connected: result.connected,
        signedIn: true,
        events: result.events ?? [],
        error: null,
      });
    } catch {
      // A provider or network failure: show it, but never send the student back to reconnect.
      setState((prev) => ({ ...prev, loading: false, error: "We couldn't reach your Microsoft calendar just now." }));
    }
  }, []);

  useEffect(() => {
    db.auth.isAuthenticated().then((authed) => {
      if (!authed) {
        setState({ ...EMPTY, loading: false, signedIn: false });
        return;
      }
      refresh();
    });
    return () => clearInterval(pollRef.current);
  }, [refresh]);

  const connect = useCallback(async () => {
    // Opened on the click itself: after the await below a popup would be blocked.
    const popup = window.open("about:blank", "_blank");
    const url = await db.connectors.connectAppUser(CONNECTOR_ID);
    if (!popup) {
      window.location.href = url;
      return;
    }
    popup.location.href = url;
    clearInterval(pollRef.current);
    pollRef.current = setInterval(() => {
      if (!popup || popup.closed) {
        clearInterval(pollRef.current);
        refresh();
      }
    }, 500);
  }, [refresh]);

  const disconnect = useCallback(async () => {
    await db.connectors.disconnectAppUser(CONNECTOR_ID);
    setState({ loading: false, connected: false, signedIn: true, events: [], error: null });
  }, []);

  return { ...state, refresh, connect, disconnect };
}