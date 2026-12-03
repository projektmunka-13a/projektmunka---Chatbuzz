// Egy poszt képe vagy videója. Ha a fájl nem tölthető be (pl. rossz fájlnév), nem jelenik meg semmi.
import { useState } from "react";
import { isVideoUrl } from "../utils/media";

export default function MediaView({ url, className = "", style }) {
  const [hasFailed, setHasFailed] = useState(false);

  if (hasFailed) return null;

  if (isVideoUrl(url)) {
    return (
      <video
        src={url}
        controls
        preload="metadata"
        className={`bg-black ${className}`}
        style={style}
        onError={() => setHasFailed(true)}
      />
    );
  }

  return (
    <img
      src={url}
      alt=""
      className={`object-fit-cover ${className}`}
      style={style}
      onError={() => setHasFailed(true)}
    />
  );
}