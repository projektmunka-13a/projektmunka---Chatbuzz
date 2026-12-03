// Egy poszt kártyája. A kedvelés és a hozzászólások a szerverrel működnek.
import { useState } from "react";
import { api } from "../Api";
import timeAgo from "../utils/timeAgo";
import Avatar from "./Avatar";
import CommentSection from "./CommentSection";
import Icon from "./Icon";

const IMAGE_MAX_HEIGHT = "30rem";
const ACTION_ICON_SIZE = 22;
const TEXT_STYLE = { whiteSpace: "pre-wrap", overflowWrap: "anywhere" }; // sortörés marad, hosszú szó nem lóg ki

function PostHeader({ post }) {
  return (
    <header className="d-flex align-items-center gap-3 mb-3">
      <Avatar username={post.username} userId={post.userId} src={post.profilePic} />
      <div>
        <strong className="d-block fw-semibold">{post.username}</strong>
        <span className="small text-body-secondary">{timeAgo(post.createdAt)}</span>
      </div>
    </header>
  );
}

function LikeButton({ count, isLiked, disabled, onClick }) {
  const tone = isLiked ? "text-danger" : "text-body-secondary";

  return (
    <button
      className={`btn d-flex align-items-center gap-2 p-1 ${tone}`}
      aria-pressed={isLiked}
      disabled={disabled}
      onClick={onClick}
    >
      <Icon name="heart" size={ACTION_ICON_SIZE} filled={isLiked} />
      <span>{count}</span>
    </button>
  );
}

function CommentButton({ count, isOpen, onClick }) {
  const tone = isOpen ? "text-primary-emphasis" : "text-body-secondary";

  return (
    <button
      className={`btn d-flex align-items-center gap-2 p-1 ${tone}`}
      aria-expanded={isOpen}
      onClick={onClick}
    >
      <Icon name="message" size={ACTION_ICON_SIZE} />
      <span>{count}</span>
    </button>
  );
}

export default function Post({ post, currentUserId }) {
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(post.likeCount);
  const [isUpdatingLike, setIsUpdatingLike] = useState(false);
  const [commentCount, setCommentCount] = useState(post.commentCount);
  const [areCommentsOpen, setAreCommentsOpen] = useState(false);

  // Azonnal módosítja a felületet, és csak hiba esetén áll vissza.
  async function toggleLike() {
    const nextIsLiked = !isLiked;
    setIsUpdatingLike(true);
    setIsLiked(nextIsLiked);
    setLikeCount((count) => count + (nextIsLiked ? 1 : -1));

    try {
      await (nextIsLiked
        ? api.likePost(post.id, currentUserId)
        : api.unlikePost(post.id, currentUserId));
    } catch {
      setIsLiked(!nextIsLiked);
      setLikeCount((count) => count + (nextIsLiked ? -1 : 1));
    } finally {
      setIsUpdatingLike(false);
    }
  }

  return (
    <article className="card rounded-4">
      <div className="card-body">
        <PostHeader post={post} />

        {post.content && (
          <p className="mb-3" style={TEXT_STYLE}>
            {post.content}
          </p>
        )}
        {post.imageUrl && (
          <img
            src={post.imageUrl}
            alt=""
            className="w-100 rounded-3 object-fit-cover mb-3"
            style={{ maxHeight: IMAGE_MAX_HEIGHT }}
          />
        )}

        <footer className="d-flex gap-3 pt-3 border-top">
          <LikeButton count={likeCount} isLiked={isLiked} disabled={isUpdatingLike} onClick={toggleLike} />
          <CommentButton
            count={commentCount}
            isOpen={areCommentsOpen}
            onClick={() => setAreCommentsOpen(!areCommentsOpen)}
          />
        </footer>

        {areCommentsOpen && (
          <CommentSection
            postId={post.id}
            currentUserId={currentUserId}
            onCommentAdded={() => setCommentCount((count) => count + 1)}
          />
        )}
      </div>
    </article>
  );
}