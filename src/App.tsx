import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { appConfig, appHref, apps } from "./appConfig";
import { supabase } from "./lib/supabase";

type AppRecord = {
  id: string;
  created_at: string;
  nazev: string;
  obsah: string | null;
};

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState<AppRecord[]>([]);
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [pageError, setPageError] = useState("");
  const [authError, setAuthError] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    void supabase.auth.getSession().then(({ data, error }) => {
      if (error) setPageError(error.message);
      setSession(data.session);
      setLoading(false);
    });

    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setAuthError("");
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!supabase || !session) {
      setRecords([]);
      return;
    }

    let cancelled = false;
    setRecordsLoading(true);
    setPageError("");
    void supabase
      .from(appConfig.table)
      .select("id, created_at, nazev, obsah")
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) setPageError(error.message);
        else setRecords((data ?? []) as AppRecord[]);
        setRecordsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [session]);

  async function handleSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setSubmitting(true);
    setAuthError("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setAuthError(error.message);
    setSubmitting(false);
  }

  async function handleSignOut() {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) setPageError(error.message);
  }

  if (loading) {
    return <main className="centered"><p>Ověřuji přihlášení…</p></main>;
  }

  if (!supabase) {
    return (
      <main className="centered">
        <section className="panel">
          <p className="eyebrow">Supabase není nakonfigurované</p>
          <h1>Chybí nastavení připojení</h1>
          <p>Doplňte VITE_SUPABASE_URL a VITE_SUPABASE_ANON_KEY do prostředí aplikace.</p>
        </section>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="centered">
        <section className="panel login-panel">
          <p className="eyebrow">ROZCESTNÍK · {appConfig.title}</p>
          <h1>Přihlášení</h1>
          <p className="muted">Přihlaste se účtem pro školní aplikace.</p>
          <form onSubmit={handleSignIn}>
            <label htmlFor="email">E-mail</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
            <label htmlFor="password">Heslo</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            {authError && <p className="error" role="alert">{authError}</p>}
            <button type="submit" disabled={submitting}>
              {submitting ? "Přihlašuji…" : "Přihlásit se"}
            </button>
          </form>
        </section>
      </main>
    );
  }

  return (
    <>
      <header className="topbar">
        <a className="brand" href={appHref(appConfig.repository, appConfig.localPort)}>
          {appConfig.title}
        </a>
        <nav aria-label="Rozcestník">
          {apps
            .filter((app) => app.repository !== appConfig.repository)
            .map((app) => (
              <a key={app.repository} href={appHref(app.repository, app.localPort)}>
                {app.title}
              </a>
            ))}
        </nav>
        <div className="user-menu">
          <span>{session.user.email}</span>
          <button className="secondary-button" onClick={handleSignOut}>Odhlásit se</button>
        </div>
      </header>
      <main className="content">
        <p className="eyebrow">PŘIHLÁŠENO</p>
        <h1>{appConfig.title}</h1>
        <p className="muted">Zkušební data načítaná z tabulky <code>{appConfig.table}</code>.</p>
        {pageError && <p className="error" role="alert">{pageError}</p>}
        {recordsLoading ? (
          <p>Načítám data…</p>
        ) : records.length === 0 ? (
          <section className="panel"><p>Zatím tu nejsou žádná data.</p></section>
        ) : (
          <div className="records">
            {records.map((record) => (
              <article className="panel record" key={record.id}>
                <h2>{record.nazev}</h2>
                <p>{record.obsah}</p>
                <time dateTime={record.created_at}>
                  {new Date(record.created_at).toLocaleString("cs-CZ")}
                </time>
              </article>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
