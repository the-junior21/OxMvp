"use client";

import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faImage } from "@fortawesome/free-solid-svg-icons";

// Use inside <Ratio aspectRatio="16x9"> so cards and the preview keep the same shape.
export default function OfferImage({ src, alt }: { src?: string; alt: string }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div className="d-flex flex-column align-items-center justify-content-center bg-light text-muted small text-center px-3">
        <FontAwesomeIcon icon={faImage} size="2x" className="mb-2" />
        {src ? "Couldn't load this image" : "No image"}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} style={{ objectFit: "cover" }} onError={() => setFailed(true)} />
  );
}