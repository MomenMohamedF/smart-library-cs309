import { useEffect, useState } from "react";
import { resolveAssetUrl, uploadBookCover } from "../services/api";
import { Icon } from "./LibraryArtwork";

export default function CoverUpload({ token, value, onChange }) {
  const [localPreview, setLocalPreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [uploadNotice, setUploadNotice] = useState("");

  useEffect(() => {
    return () => {
      if (localPreview) URL.revokeObjectURL(localPreview);
    };
  }, [localPreview]);

  const displayedSrc = localPreview || resolveAssetUrl(value);

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError("");
    setUploadNotice("");

    if (!file.type.startsWith("image/")) {
      setUploadError("Please choose an image file (JPG, PNG, WEBP, or GIF).");
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      setUploadError("Image size must be 3 MB or less.");
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setLocalPreview(previewUrl);
    setUploading(true);

    try {
      const res = await uploadBookCover(token, file);
      onChange(res.imageUrl);
      setLocalPreview("");
      setUploadNotice("Cover image uploaded and attached.");
    } catch (err) {
      setUploadError(err.message || "Could not upload cover image.");
    } finally {
      setUploading(false);
    }
  };

  const handleClear = () => {
    setLocalPreview("");
    setUploadError("");
    setUploadNotice("");
    onChange("");
  };

  return (
    <div className="sl-upload-box">
      <div className="sl-upload-preview">
        {displayedSrc ? (
          <img src={displayedSrc} alt="Book cover preview" />
        ) : (
          <div className="sl-upload-placeholder">
            <Icon name="book" className="sl-fallback-icon" />
            <span>No cover image</span>
          </div>
        )}
      </div>

      <div className="sl-upload-controls">
        <label className="sl-upload-btn">
          <Icon name="upload" className="sl-btn-icon" />
          {uploading ? "Uploading..." : "Upload cover image"}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={handleFileSelect}
            disabled={uploading}
            hidden
          />
        </label>

        {value && (
          <button
            type="button"
            className="sl-text-btn sl-text-danger"
            onClick={handleClear}
            disabled={uploading}
          >
            Remove image
          </button>
        )}

        <p className="sl-hint">
          Supports JPG, PNG, WEBP, or GIF up to 3 MB. Preview updates immediately.
        </p>

        {uploadNotice && <p className="sl-hint sl-hint-ok">{uploadNotice}</p>}
        {uploadError && <p className="sl-hint sl-hint-err">{uploadError}</p>}
      </div>
    </div>
  );
}
