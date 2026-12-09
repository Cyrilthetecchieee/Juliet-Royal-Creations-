"use client";

import React, { useEffect, useState } from "react";
import Image, { ImageProps } from "next/image";

interface CatalogImageProps extends Omit<ImageProps, "src"> {
  primarySrc: string;
  fallbackSrc?: string;
}

export default function CatalogImage({
  primarySrc,
  fallbackSrc,
  alt,
  fill,
  className,
  style,
  ...rest
}: CatalogImageProps) {
  const [src, setSrc] = useState(primarySrc);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setSrc(primarySrc);
    setFailed(false);
  }, [primarySrc]);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#E6DFD5] p-4 text-center ${
          fill ? "absolute inset-0 h-full w-full" : ""
        }`}
      >
        <span className="font-cinzel text-sm tracking-[0.18em] text-[#1C1816]/60">
          JULIET
        </span>
        <span className="mt-1 text-[11px] text-[#6E635C]">{alt}</span>
      </div>
    );
  }

  if (src.startsWith("blob:") || src.startsWith("data:")) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        onError={() => setFailed(true)}
        style={style}
        className={`${fill ? "absolute inset-0 h-full w-full" : ""} ${
          className ?? ""
        }`}
      />
    );
  }

  return (
    <Image
      {...rest}
      fill={fill}
      src={src}
      alt={alt}
      style={style}
      className={className}
      onError={() => {
        if (fallbackSrc && src !== fallbackSrc) {
          setSrc(fallbackSrc);
        } else {
          setFailed(true);
        }
      }}
    />
  );
}
