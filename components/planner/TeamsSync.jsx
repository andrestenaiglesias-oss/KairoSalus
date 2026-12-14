const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { ExternalLink, Link2, Loader2, Unlink } from "lucide-react";

export default function TeamsSync({ connected, loading, signedIn, error, onConnect, onDisconnect }) {
  return (
    <section className="surface p-6 sm:p-7">
      <div className="flex items-center justify-between gap-3">
        <p className="eyebrow">Microsoft Teams</p>
        <span
          className={
            connected
              ? "rounded-full bg-secondary px-2.5 py-1 text-[10.5px] font-medium text-foreground"
              : "rounded-full bg-muted px-2.5 py-1 text-[10.5px] text-muted-foreground"
          }
        >
          {loading ? "Checking…" : connected ? "Connected" : "Not connected"}
        </span>
      </div>

      <h2 className="display-md mt-3">Your class calendar</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {connected
          ? "Your Microsoft 365 calendar — the one Teams shows — is synced. Class times, deadlines and meetings appear in this plan."
          : "Link your own school Microsoft account and your class meetings and deadlines land in this plan automatically. Only you can see your calendar."}
      </p>

      {error ? <p className="mt-3 text-xs text-destructive">{error}</p> : null}

      <div className="mt-5 flex flex-wrap items-center gap-2">
        {signedIn ? (
          connected ? (
            <button
              type="button"
              onClick={onDisconnect}
              className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-xs font-medium transition-colors hover:bg-secondary"
            >
              <Unlink className="h-3.5 w-3.5" strokeWidth={1.8} />
              Disconnect
            </button>
          ) : (
            <button
              type="button"
              onClick={onConnect}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-medium text-primary-foreground transition-transform hover:-translate-y-0.5 disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.8} />
              ) : (
                <Link2 className="h-3.5 w-3.5" strokeWidth={1.8} />
              )}
              Connect Microsoft account
            </button>
          )
        ) : (
          <button
            type="button"
            onClick={() => db.auth.redirectToLogin()}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-medium text-primary-foreground"
          >
            Sign in to connect
          </button>
        )}

        <a
          href="https://teams.microsoft.com"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-xs font-medium transition-colors hover:bg-secondary"
        >
          Open Teams
          <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.8} />
        </a>
      </div>
    </section>
  );
}