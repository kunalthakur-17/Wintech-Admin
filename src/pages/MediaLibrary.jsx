// Photos & Media page: upload real images, toggle gallery visibility, set Logo/Hero, and view where each photo is used.
import { useEffect, useRef, useState } from "react";
import { Copy, Eye, EyeOff, Image as ImageIcon, Star, Trash2, Upload } from "lucide-react";
import { adminApi, assetUrl } from "../api.js";

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function MediaLibrary() {
  const [files, setFiles] = useState([]);
  const [institute, setInstitute] = useState(null);
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [addToGallery, setAddToGallery] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  const load = () => {
    Promise.all([adminApi.listMedia(), adminApi.getInstitute()])
      .then(([media, inst]) => {
        setFiles(media);
        setInstitute(inst);
      })
      .catch((err) => setError(err.message));
  };

  useEffect(() => {
    load();
  }, []);

  const handleUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setNotice("");
    setUploading(true);

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const result = await adminApi.uploadMedia({
          filename: file.name,
          data_base64: String(reader.result),
          title: title.trim() || undefined,
          caption: caption.trim() || undefined,
          add_to_gallery: addToGallery,
        });
        setNotice(
          addToGallery
            ? `Uploaded ${result.filename} — it is now live on the website (Home & Celebrations Photo Gallery).`
            : `Uploaded ${result.filename} to the library. Click "Show in Gallery" or assign it in Site Settings/Courses.`
        );
        setTitle("");
        setCaption("");
        load();
      } catch (err) {
        setError(err.message);
      } finally {
        setUploading(false);
        if (inputRef.current) inputRef.current.value = "";
      }
    };
    reader.onerror = () => {
      setError("Could not read selected file.");
      setUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const toggleGallery = async (file) => {
    setError("");
    setNotice("");
    try {
      if (file.gallery_id) {
        await adminApi.removeFromGallery(file.gallery_id);
        setNotice(`Removed ${file.filename} from the website Photo Gallery.`);
      } else {
        const prettyTitle = file.filename
          .replace(/\.[^.]+$/, "")
          .replace(/[-_]+/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase());
        await adminApi.addToGallery({
          title: prettyTitle,
          caption: "Wintech India Photo Gallery",
          image_url: file.url,
          sort_order: 0,
        });
        setNotice(`Added ${file.filename} — now visible on the website (Home & Celebrations).`);
      }
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const setAsSiteImage = async (field, url, label) => {
    if (!institute) return;
    setError("");
    setNotice("");
    try {
      const updated = {
        name: institute.name,
        tagline: institute.tagline,
        hero_headline: institute.hero_headline,
        hero_subtitle: institute.hero_subtitle,
        founded_year: institute.founded_year,
        founded_label: institute.founded_label,
        founder: institute.founder,
        founder_role: institute.founder_role,
        city: institute.city,
        state: institute.state,
        country: institute.country,
        mission: institute.mission,
        about_paragraphs: institute.about_paragraphs,
        logo_url: institute.logo_url,
        hero_image_url: institute.hero_image_url,
        facebook_url: institute.facebook_url,
        intro_video_url: institute.intro_video_url,
        prospectus_url: institute.prospectus_url,
        prospectus_video_url: institute.prospectus_video_url,
        phone: institute.phone,
        email: institute.email,
        address: institute.address,
        timings: institute.timings,
        [field]: url,
      };
      await adminApi.updateInstitute(updated);
      setNotice(`Updated website ${label}! Refresh http://127.0.0.1:5173 to see it live.`);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCopy = async (url) => {
    await navigator.clipboard.writeText(url);
    setNotice(`Copied ${url}`);
  };

  const handleDelete = async (filename) => {
    if (
      !window.confirm(
        `Delete "${filename}"? It will also be removed from the website Photo Gallery.`
      )
    ) {
      return;
    }
    try {
      await adminApi.deleteMedia(filename);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <div className="page-top">
        <div>
          <h1>Photos & Media Library</h1>
          <p>
            Every photo with a <strong>Website Gallery</strong> badge appears automatically on the
            main website&apos;s <strong>Home</strong> and <strong>Celebrations</strong> pages.
          </p>
        </div>
      </div>

      {notice && <div className="alert alert-success">{notice}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="card" style={{ marginBottom: "1.5rem" }}>
        <h3 style={{ marginBottom: "0.85rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <Upload size={18} /> Upload a New Photo
        </h3>
        <div className="form-grid" style={{ marginBottom: "1rem" }}>
          <div className="field">
            <label>Photo Title (optional)</label>
            <input
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Annual Function 2026"
            />
          </div>
          <div className="field">
            <label>Caption (optional)</label>
            <input
              className="input"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="e.g., Students celebrating on stage"
            />
          </div>
        </div>
        <div className="row-actions" style={{ alignItems: "center", justifyContent: "space-between" }}>
          <label
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              fontSize: "0.9rem",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            <input
              type="checkbox"
              checked={addToGallery}
              onChange={(e) => setAddToGallery(e.target.checked)}
              style={{ accentColor: "var(--teal)", width: "16px", height: "16px" }}
            />
            Show immediately in Website Photo Gallery (Home & Celebrations)
          </label>

          <div>
            <input
              ref={inputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.gif"
              onChange={handleUpload}
              style={{ display: "none" }}
              id="media-upload-input"
            />
            <button
              type="button"
              className="btn btn-accent"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
            >
              <Upload size={16} /> {uploading ? "Uploading…" : "Choose Photo & Upload"}
            </button>
          </div>
        </div>
      </div>

      <div className="media-grid">
        {files.map((file) => {
          const inGallery = Boolean(file.gallery_id);
          return (
            <div key={file.filename} className="media-card">
              <div className="media-thumb">
                <img
                  src={assetUrl(file.url)}
                  alt={file.filename}
                  style={
                    file.filename.includes("logo")
                      ? { objectFit: "contain", padding: "0.75rem" }
                      : undefined
                  }
                />
              </div>
              <div className="media-body">
                <strong style={{ display: "block", wordBreak: "break-word" }}>
                  {file.filename}
                </strong>
                <div className="cell-sub" style={{ marginBottom: "0.55rem" }}>
                  {formatSize(file.size_bytes)}
                </div>

                <div style={{ marginBottom: "0.65rem" }}>
                  <div
                    style={{
                      fontSize: "0.71rem",
                      fontWeight: 700,
                      color: "var(--text-light)",
                      textTransform: "uppercase",
                      marginBottom: "0.3rem",
                    }}
                  >
                    Shown on website:
                  </div>
                  {file.used_in && file.used_in.length > 0 ? (
                    <div className="row-actions" style={{ gap: "0.3rem" }}>
                      {file.used_in.map((place) => (
                        <span
                          key={place}
                          className={`badge ${
                            place === "Website Gallery" ? "badge-success" : "badge-teal"
                          }`}
                        >
                          {place}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="badge badge-archived">Library only (hidden)</span>
                  )}
                </div>

                <div className="row-actions" style={{ gap: "0.35rem" }}>
                  <button
                    type="button"
                    className={`btn btn-sm ${inGallery ? "btn-outline" : "btn-primary"}`}
                    onClick={() => toggleGallery(file)}
                  >
                    {inGallery ? <EyeOff size={12} /> : <Eye size={12} />}
                    {inGallery ? "Hide Gallery" : "Show in Gallery"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setAsSiteImage("hero_image_url", file.url, "Hero Photo")}
                    title="Set as Homepage Hero Photo"
                  >
                    <ImageIcon size={12} /> Hero
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setAsSiteImage("logo_url", file.url, "Logo")}
                    title="Set as Official Logo"
                  >
                    <Star size={12} /> Logo
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => handleCopy(file.url)}
                    title="Copy URL"
                  >
                    <Copy size={12} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(file.filename)}
                    title="Delete photo"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
