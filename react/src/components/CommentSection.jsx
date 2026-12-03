// Egy poszt hozzászólásai: lista és új hozzászólás űrlapja. Megnyitáskor tölti be az adatokat.
import { useState } from "react";
import { api } from "../Api";
import useComments from "../hooks/useComments";
import timeAgo from "../utils/timeAgo";
import Avatar from "./Avatar";

const COMMENT_AVATAR_SIZE = 32;
const TEXT_STYLE = { whiteSpace: "pre-wrap", overflowWrap: "anywhere" };

function Comment({ comment }) {
  return (
    <li className="d-flex gap-2 py-2">
      <Avatar
        username={comment.username}
        userId={comment.userId}
        src={comment.profilePic}
        size={COMMENT_AVATAR_SIZE}
      />
      <div className="bg-body-secondary rounded-3 px-3 py-2">
        <div className="d-flex align-items-baseline gap-2">
          <strong className="small">{comment.username}</strong>
          <span className="small text-body-secondary">{timeAgo(comment.createdAt)}</span>
        </div>
        <span style={TEXT_STYLE}>{comment.content}</span>
      </div>
    </li>
  );
}

// A betöltés állapotai: töltés, hiba, üres lista, egyébként a hozzászólások.
function CommentList({ comments, isLoading, error }) {
  if (isLoading) return <p className="small text-body-secondary mb-0">Betöltés…</p>;
  if (error) return <div className="alert alert-danger py-2 mb-0">{error}</div>;
  if (comments.length === 0) return <p className="small text-body-secondary mb-0">Még nincs hozzászólás.</p>;

  return (
    <ul className="list-unstyled mb-0">
      {comments.map((comment) => (
        <Comment key={comment.id} comment={comment} />
      ))}
    </ul>
  );
}

// Az onSubmit hibát dob, ha a küldés nem sikerült; a hibaüzenet az űrlap alatt jelenik meg.
function CommentForm({ onSubmit }) {
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);
  const canSend = content.trim() !== "" && !isSending;

  async function handleSubmit(event) {
    event.preventDefault();
    if (!canSend) return;

    setError("");
    setIsSending(true);

    try {
      await onSubmit(content.trim());
      setContent("");
    } catch (sendError) {
      setError(sendError.message);
    } finally {
      setIsSending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="d-flex gap-2">
        <input
          className="form-control rounded-pill"
          placeholder="Írj hozzászólást…"
          aria-label="Új hozzászólás szövege"
          value={content}
          onChange={(event) => setContent(event.target.value)}
        />
        <button className="btn btn-primary rounded-pill px-3 fw-bold" disabled={!canSend}>
          Küldés
        </button>
      </div>
      {error && <div className="text-danger small mt-2">{error}</div>}
    </form>
  );
}

export default function CommentSection({ postId, currentUserId, onCommentAdded }) {
  const { data: comments, isLoading, error, reload } = useComments(postId);

  async function addComment(content) {
    await api.createComment(postId, currentUserId, content);
    onCommentAdded();
    reload();
  }

  return (
    <section className="d-grid gap-3 mt-3" aria-label="Hozzászólások">
      <CommentList comments={comments} isLoading={isLoading} error={error} />
      <CommentForm onSubmit={addComment} />
    </section>
  );
}