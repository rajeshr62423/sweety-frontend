import React, { useState } from "react";

const ProfileAvatar = ({ name = "User", imageUrl = "", size = "md" }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const initial = (String(name).trim()[0] || "U").toUpperCase();
  const showImage = Boolean(imageUrl) && !imgFailed;

  return (
    <span
      className={`profile-avatar profile-avatar-${size}`.trim()}
      aria-hidden="true"
    >
      {showImage ? (
        <img
          src={imageUrl}
          alt={name}
          onError={() => setImgFailed(true)}
        />
      ) : (
        <span>{initial}</span>
      )}
    </span>
  );
};

export default ProfileAvatar;
