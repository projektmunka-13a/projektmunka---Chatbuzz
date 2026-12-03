// Keresés: felhasználók keresése névrészlet alapján.
// A lista a backendből jön (Users/GetAll), a szűrést a frontend végzi.
import { useState } from "react";
import AppLayout from "../components/AppLayout";
import Avatar from "../components/Avatar";
import useUsers from "../hooks/useUsers";
import { SECTION } from "../sections";
import { normalizeText } from "../utils/text";

const RESULT_AVATAR_SIZE = 48;

function SearchResult({ user }) {
  return (
    <li className="d-flex align-items-center gap-3 py-3">
      <Avatar username={user.username} userId={user.id} src={user.profilePic} size={RESULT_AVATAR_SIZE} />
      <div style={{ minWidth: 0 }}>
        <strong className="d-block text-truncate">{user.username}</strong>
        {user.bio && <span className="d-block small text-body-secondary text-truncate">{user.bio}</span>}
      </div>
    </li>
  );
}

// A lehetséges állapotok: töltés, hiba, még nincs keresőszó, nincs találat, egyébként a találatok.
function SearchResults({ results, hasQuery, isLoading, error }) {
  if (isLoading) return <p className="text-body-secondary text-center mb-0">Betöltés…</p>;
  if (error) return <div className="alert alert-danger mb-0">{error}</div>;
  if (!hasQuery) return <p className="text-body-secondary text-center mb-0">Kezdj el gépelni egy felhasználónevet.</p>;
  if (results.length === 0) return <p className="text-body-secondary text-center mb-0">Nincs találat.</p>;

  return (
    <section className="card rounded-4">
      <ul className="list-unstyled mb-0 px-3">
        {results.map((user) => (
          <SearchResult key={user.id} user={user} />
        ))}
      </ul>
    </section>
  );
}

export default function Search({ onNavigate, onLogout }) {
  const { data: users, isLoading, error } = useUsers();
  const [query, setQuery] = useState("");

  const normalizedQuery = normalizeText(query.trim());
  const hasQuery = normalizedQuery !== "";
  const results = users.filter(
    (user) => !user.isBanned && normalizeText(user.username).includes(normalizedQuery),
  );

  return (
    <AppLayout activeSection={SECTION.SEARCH} onNavigate={onNavigate} onLogout={onLogout}>
      <h1 className="h4 fw-bold mb-3">Keresés</h1>
      <div className="d-grid gap-3">
        <input
          type="search"
          className="form-control form-control-lg rounded-pill px-4"
          placeholder="Keresés a felhasználók között…"
          aria-label="Felhasználó keresése"
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <SearchResults results={results} hasQuery={hasQuery} isLoading={isLoading} error={error} />
      </div>
    </AppLayout>
  );
}