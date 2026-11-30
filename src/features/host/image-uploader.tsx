"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { upload } from "@vercel/blob/client";
import { ImagePlus, Loader2, Star, X } from "lucide-react";
import { IMAGE_TYPES, MAX_IMAGE_BYTES, MAX_IMAGES } from "@/lib/images";

type Props = {
  initialImages: string[];
  error?: string;
  onUploadingChange: (uploading: boolean) => void;
};

function safeFileName(name: string) {
  const dot = name.lastIndexOf(".");
  const base = (dot > 0 ? name.slice(0, dot) : name)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  const extension = dot > 0 ? name.slice(dot + 1).toLowerCase() : "jpg";
  return `listings/${base || "zdjecie"}.${extension}`;
}

export function ImageUploader({ initialImages, error, onUploadingChange }: Props) {
  const [images, setImages] = useState(initialImages);
  const [uploading, setUploading] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const slotsLeft = MAX_IMAGES - images.length - uploading;

  useEffect(() => {
    onUploadingChange(uploading > 0);
  }, [uploading, onUploadingChange]);

  async function handleFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setUploadError(null);

    const files = [...fileList];
    const valid = files.filter((file) => IMAGE_TYPES.includes(file.type) && file.size <= MAX_IMAGE_BYTES);
    const accepted = valid.slice(0, Math.max(0, slotsLeft));

    if (valid.length < files.length) {
      setUploadError("Część plików pominięto: dozwolone są JPG, PNG i WebP do 5 MB.");
    } else if (accepted.length < valid.length) {
      setUploadError(`Możesz dodać maksymalnie ${MAX_IMAGES} zdjęć.`);
    }
    if (accepted.length === 0) return;

    setUploading((count) => count + accepted.length);

    const results = await Promise.allSettled(
      accepted.map((file) =>
        upload(safeFileName(file.name), file, {
          access: "public",
          handleUploadUrl: "/api/blob/upload",
        }),
      ),
    );

    const urls = results.flatMap((result) => (result.status === "fulfilled" ? [result.value.url] : []));
    if (urls.length < accepted.length) {
      setUploadError("Nie udało się przesłać części zdjęć. Spróbuj ponownie.");
    }

    setImages((current) => [...current, ...urls].slice(0, MAX_IMAGES));
    setUploading((count) => count - accepted.length);
    if (inputRef.current) inputRef.current.value = "";
  }

  function remove(url: string) {
    setImages((current) => current.filter((item) => item !== url));
  }

  function makeMain(url: string) {
    setImages((current) => [url, ...current.filter((item) => item !== url)]);
  }

  const message = uploadError ?? error;

  return (
    <div className="flex flex-col gap-3.5">
      {images.map((url) => (
        <input key={url} type="hidden" name="images" value={url} />
      ))}

      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void handleFiles(e.dataTransfer.files);
        }}
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed px-6 py-10 text-center transition-colors ${
          dragging ? "border-primary bg-secondary" : "border-field bg-card hover:border-primary"
        } ${slotsLeft <= 0 ? "pointer-events-none opacity-60" : ""}`}
      >
        <ImagePlus className="size-7 text-primary" aria-hidden="true" />
        <span className="font-bold">Przeciągnij zdjęcia lub wybierz z dysku</span>
        <span className="text-sm text-muted-foreground">
          JPG, PNG lub WebP do 5 MB · {images.length}/{MAX_IMAGES}
        </span>
        <input
          ref={inputRef}
          type="file"
          accept={IMAGE_TYPES.join(",")}
          multiple
          disabled={slotsLeft <= 0}
          onChange={(e) => void handleFiles(e.target.files)}
          className="sr-only"
        />
      </label>

      {message && (
        <p role="alert" className="text-[13px] font-semibold text-destructive">
          {message}
        </p>
      )}

      {(images.length > 0 || uploading > 0) && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {images.map((url, index) => (
            <li key={url} className="group relative aspect-4/3 overflow-hidden rounded-xl bg-subtle">
              <Image src={url} alt={`Zdjęcie ${index + 1}`} fill sizes="200px" className="object-cover" />
              {index === 0 ? (
                <span className="absolute top-2 left-2 rounded-full bg-card/95 px-2 py-0.5 text-xs font-bold">
                  Główne
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => makeMain(url)}
                  className="absolute top-2 left-2 flex items-center gap-1 rounded-full bg-card/95 px-2 py-0.5 text-xs font-bold opacity-100 transition-opacity hover:text-primary sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                >
                  <Star className="size-3" aria-hidden="true" />
                  Ustaw jako główne
                </button>
              )}
              <button
                type="button"
                onClick={() => remove(url)}
                aria-label={`Usuń zdjęcie ${index + 1}`}
                className="absolute top-2 right-2 flex size-7 items-center justify-center rounded-full bg-card/95 hover:text-destructive"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </li>
          ))}
          {Array.from({ length: uploading }, (_, i) => (
            <li
              key={`uploading-${i}`}
              className="flex aspect-4/3 items-center justify-center rounded-xl bg-subtle text-muted-foreground"
            >
              <Loader2 className="size-5 motion-safe:animate-spin" aria-label="Przesyłanie" />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
