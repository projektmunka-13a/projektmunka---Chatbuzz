// A hírfolyam: középen posztok, jobb oldalt ajánlott felhasználók.
// A menüt az AppLayout adja. Minden adat a backendből jön.
import { useState } from "react";
import { api } from "../Api";
import AppLayout from "../components/AppLayout";
import Avatar from "../components/Avatar";
import Post from "../components/Post";
import usePosts from "../hooks/usePosts";
import useUsers from "../hooks/useUsers";
import { SECTION } from "../sections";

const PROFILE_AVATAR_SIZE = 48;
const SUGGESTION_AVATAR_SIZE = 36;
const SUGGESTION_COUNT = 4;

// ---------- Új poszt ----------

// Az onPublish hibát dob, ha a közzététel nem sikerült; a hibaüzenet az űrlap alatt jelenik meg.
function Composer({ user, onPublish }) {
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [isPublishing, setIsPublishing] = useState(false);
  const canPublish = content.trim() !== "" && !isPublishing;

  async function handleSubmit(event) {
    event.preventDefault();
    if (!canPublish) return;

    setError("");
    setIsPublishing(true);

    try {
      await onPublish(content.trim());
      setContent("");
    } catch (publishError) {
      setError(publishError.message);
    } finally {
      setIsPublishing(false);
    }
  }

  return (
    <form className="card rounded-4" onSubmit={handleSubmit}>
      <div className="card-body d-flex gap-3">
        <Avatar username={user.username} userId={user.id} src={user.profilePic} />
        <div className="flex-grow-1">
          <textarea
            className="form-control rounded-3"
            placeholder="Mi jár a fejedben?"
            aria-label="Új poszt szövege"
            rows={2}
            value={content}
            onChange={(event) => setContent(event.target.value)}
          />
          {error && <div className="text-danger small mt-2">{error}</div>}
          <div className="text-end mt-2">
            <button className="btn btn-primary rounded-pill px-4 fw-bold" disabled={!canPublish}>
              {isPublishing ? "Egy pillanat…" : "Közzététel"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}

// ---------- Posztlista ----------

// A betöltés állapotai: töltés, hiba, üres lista, egyébként a posztok.
function PostList({ posts, isLoading, error, currentUserId }) {
  if (isLoading) return <p className="text-body-secondary text-center mb-0">Betöltés…</p>;
  if (error) return <div className="alert alert-danger mb-0">{error}</div>;
  if (posts.length === 0) return <p className="text-body-secondary text-center mb-0">Még nincs poszt.</p>;

  return posts.map((post) => <Post key={post.id} post={post} currentUserId={currentUserId} />);
}

// ---------- Jobb oldal ----------

function ProfileSummary({ user }) {
  return (
    <div className="d-flex align-items-center gap-3 px-1">
      <Avatar username={user.username} userId={user.id} src={user.profilePic} size={PROFILE_AVATAR_SIZE} />
      <strong>{user.username}</strong>
    </div>
  );
}

function SuggestedUser({ user, isFollowed, onToggleFollow }) {
  const buttonTone = isFollowed ? "btn-outline-secondary" : "btn-outline-primary";

  return (
    <li className="d-flex align-items-center gap-3 py-2">
      <Avatar
        username={user.username}
        userId={user.id}
        src={user.profilePic}
        size={SUGGESTION_AVATAR_SIZE}
      />
      <span className="flex-grow-1 fw-semibold text-truncate">{user.username}</span>
      <button className={`btn btn-sm rounded-pill fw-bold ${buttonTone}`} onClick={onToggleFollow}>
        {isFollowed ? "Követed" : "Követés"}
      </button>
    </li>
  );
}

// A követés egyelőre csak a felületen él: a backendben nincs hozzá végpont.
// Betöltés, hiba vagy üres lista esetén a doboz egyszerűen nem jelenik meg.
function SuggestedUsers({ currentUserId }) {
  const { data: users } = useUsers();
  const [followedIds, setFollowedIds] = useState(new Set());

  const suggestions = users
    .filter((user) => user.id !== currentUserId && !user.isBanned)
    .slice(0, SUGGESTION_COUNT);

  function toggleFollow(userId) {
    setFollowedIds((current) => {
      const next = new Set(current);
      if (next.has(userId)) {
        next.delete(userId);
      } else {
        next.add(userId);
      }
      return next;
    });
  }

  if (suggestions.length === 0) return null;

  return (
    <section className="card rounded-4">
      <div className="card-body">
        <h2 className="h6 text-body-secondary mb-3">Ajánlott felhasználók</h2>
        <ul className="list-unstyled mb-0">
          {suggestions.map((user) => (
            <SuggestedUser
              key={user.id}
              user={user}
              isFollowed={followedIds.has(user.id)}
              onToggleFollow={() => toggleFollow(user.id)}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}

// ---------- Oldal ----------

export default function Feed({ user, onNavigate, onLogout }) {
  const { data: posts, isLoading, error, reload } = usePosts();

  // Közzététel után újratöltjük a listát, így a szerver adatait látjuk (azonosító, időpont).
  async function publishPost(content) {
    await api.createPost(user.id, content);
    reload();
  }

  const sideContent = (
    <div className="sticky-top d-grid gap-3 py-4 ps-3">
      <ProfileSummary user={user} />
      <SuggestedUsers currentUserId={user.id} />
    </div>
  );

  return (
    <AppLayout
      activeSection={SECTION.HOME}
      onNavigate={onNavigate}
      onLogout={onLogout}
      sideContent={sideContent}
    >
      <h1 className="h4 fw-bold mb-3">Főoldal</h1>
      <div className="d-grid gap-3">
        <Composer user={user} onPublish={publishPost} />
        <PostList posts={posts} isLoading={isLoading} error={error} currentUserId={user.id} />
      </div>
    </AppLayout>
  );
}