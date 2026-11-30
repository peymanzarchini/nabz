"use client";

import { useState } from "react";
import Image from "next/image";

interface ListingGalleryProps {
  images: string[];
  title: string;
  activeIndex?: number;
  onImageSelect?: (index: number, imageUrl: string) => void;
}

const ListingGallery = ({
  images,
  title,
  activeIndex: controlledIndex,
  onImageSelect,
}: ListingGalleryProps) => {
  const [internalIndex, setInternalIndex] = useState(0);
  const allImages = images && images.length > 0 ? images : ["/placeholder.png"];

  const activeIndex = controlledIndex !== undefined ? controlledIndex : internalIndex;
  const safeIndex = activeIndex < allImages.length ? activeIndex : 0;

  const handleSelect = (index: number) => {
    setInternalIndex(index);
    onImageSelect?.(index, allImages[index]);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="relative w-full aspect-4/3 bg-white dark:bg-zinc-800 rounded-2xl overflow-hidden border border-zinc-100 dark:border-zinc-800">
        <Image
          src={allImages[safeIndex]}
          alt={title}
          fill
          loading="eager"
          className="object-contain"
          unoptimized
          priority
        />
      </div>

      {allImages.length > 1 && (
        <div className="grid grid-cols-5 gap-3">
          {allImages.map((img, index) => (
            <button
              key={index}
              type="button"
              onClick={() => handleSelect(index)}
              className={`relative aspect-square bg-zinc-50 dark:bg-zinc-800 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                safeIndex === index
                  ? "border-primary ring-2 ring-primary/20"
                  : "border-transparent hover:border-zinc-300 dark:hover:border-zinc-600"
              }`}
            >
              <Image
                src={img}
                alt={`${title} - تصویر ${index + 1}`}
                fill
                className="object-cover"
                unoptimized
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ListingGallery;
