// Site Settings page: edit global branding, hero text, founder info, mission, contact details, and image URLs.
import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { adminApi, assetUrl } from "../api.js";

export default function SiteSettings() {
  const [form, setForm] = useState(null);
  const [aboutText, setAboutText] = useState("");
  const [media, setMedia] = useState([]);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([adminApi.getInstitute(), adminApi.listMedia()])
      .then(([inst, files]) => {
        setForm({
          name: inst.name,
          tagline: inst.tagline,
          hero_headline: inst.hero_headline,
          hero_subtitle: inst.hero_subtitle,
          founded_year: inst.founded_year,
          founded_label: inst.founded_label,
          founder: inst.founder,
          founder_role: inst.founder_role,
          city: inst.city,
          state: inst.state,
          country: inst.country,
          mission: inst.mission,
          logo_url: inst.logo_url || "",
          hero_image_url: inst.hero_image_url || "",
          facebook_url: inst.facebook_url || "",
          intro_video_url: inst.intro_video_url || "",
          prospectus_url: inst.prospectus_url || "",
          prospectus_video_url: inst.prospectus_video_url || "",
          phone: inst.phone || "",
          email: inst.email || "",
          address: inst.address || "",
          timings: inst.timings || "",
        });
        setAboutText((inst.about_paragraphs || []).join("\n\n"));
        setMedia(files);
      })
      .catch((err) => setError(err.message));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === "founded_year" ? Number(value) : value,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setNotice("");
    setError("");
    try {
      const paragraphs = aboutText
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean);
      await adminApi.updateInstitute({
        ...form,
        about_paragraphs: paragraphs,
      });
      setNotice("Site settings saved! Refresh the main website to see your updates live.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (!form) {
    return <div className="card">{error ? error : "Loading site settings…"}</div>;
  }

  return (
    <div>
      <div className="page-top">
        <div>
          <h1>Site Settings & Branding</h1>
          <p>Edit global text, hero section, founder details, contact info, logo, and links.</p>
        </div>
      </div>

      {notice && <div className="alert alert-success">{notice}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
        <div className="card">
          <h3 style={{ marginBottom: "1rem" }}>Brand & Hero Banner</h3>
          <div className="form-grid">
            <div className="field">
              <label>Institute Name</label>
              <input name="name" className="input" value={form.name} onChange={handleChange} required />
            </div>
            <div className="field">
              <label>Tagline</label>
              <input name="tagline" className="input" value={form.tagline} onChange={handleChange} required />
            </div>
            <div className="field full">
              <label>Hero Headline</label>
              <input name="hero_headline" className="input" value={form.hero_headline} onChange={handleChange} required />
            </div>
            <div className="field full">
              <label>Hero Subtitle</label>
              <textarea name="hero_subtitle" className="textarea" value={form.hero_subtitle} onChange={handleChange} required />
            </div>

            <div className="field">
              <label>Official Logo Image URL</label>
              <div className="media-picker-row">
                {form.logo_url && <img src={assetUrl(form.logo_url)} alt="Logo" className="preview-thumb" style={{ objectFit: "contain" }} />}
                <input
                  type="text"
                  name="logo_url"
                  className="input"
                  value={form.logo_url}
                  onChange={handleChange}
                  placeholder="/uploads/wintech-logo.jpg"
                />
              </div>
              <small>
                Upload photos in Photos & Media and copy their URL
                {media.length > 0 ? ` (${media.map((m) => m.url).join(", ")})` : ""}.
              </small>
            </div>

            <div className="field">
              <label>Hero Event Photo URL</label>
              <div className="media-picker-row">
                {form.hero_image_url && <img src={assetUrl(form.hero_image_url)} alt="Hero" className="preview-thumb" />}
                <input
                  type="text"
                  name="hero_image_url"
                  className="input"
                  value={form.hero_image_url}
                  onChange={handleChange}
                  placeholder="/uploads/wintech-stage-event.jpg"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: "1rem" }}>Founder, Mission & About Story</h3>
          <div className="form-grid">
            <div className="field">
              <label>Founder Name</label>
              <input name="founder" className="input" value={form.founder} onChange={handleChange} required />
            </div>
            <div className="field">
              <label>Founder Role</label>
              <input name="founder_role" className="input" value={form.founder_role} onChange={handleChange} required />
            </div>
            <div className="field">
              <label>Founded Year</label>
              <input name="founded_year" type="number" className="input" value={form.founded_year} onChange={handleChange} required />
            </div>
            <div className="field">
              <label>Founded Label</label>
              <input name="founded_label" className="input" value={form.founded_label} onChange={handleChange} required />
            </div>
            <div className="field full">
              <label>Mission Quote</label>
              <input name="mission" className="input" value={form.mission} onChange={handleChange} required />
            </div>
            <div className="field full">
              <label>About Paragraphs (separate paragraphs with a blank line)</label>
              <textarea
                className="textarea"
                style={{ minHeight: "145px" }}
                value={aboutText}
                onChange={(e) => setAboutText(e.target.value)}
                required
              />
            </div>
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: "1rem" }}>Contact Details & Location</h3>
          <div className="form-grid">
            <div className="field">
              <label>Phone Number</label>
              <input name="phone" className="input" value={form.phone} onChange={handleChange} placeholder="+91 ..." />
            </div>
            <div className="field">
              <label>Email Address</label>
              <input name="email" className="input" value={form.email} onChange={handleChange} placeholder="info@..." />
            </div>
            <div className="field">
              <label>Batch Timings</label>
              <input name="timings" className="input" value={form.timings} onChange={handleChange} placeholder="Mon–Sat, 9 AM – 6 PM" />
            </div>
            <div className="field">
              <label>City</label>
              <input name="city" className="input" value={form.city} onChange={handleChange} required />
            </div>
            <div className="field">
              <label>State</label>
              <input name="state" className="input" value={form.state} onChange={handleChange} required />
            </div>
            <div className="field">
              <label>Country</label>
              <input name="country" className="input" value={form.country} onChange={handleChange} required />
            </div>
            <div className="field full">
              <label>Full Street Address</label>
              <input name="address" className="input" value={form.address} onChange={handleChange} />
            </div>
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: "1rem" }}>External Links & Prospectus</h3>
          <div className="form-grid">
            <div className="field full">
              <label>Facebook Page URL</label>
              <input name="facebook_url" className="input" value={form.facebook_url} onChange={handleChange} />
            </div>
            <div className="field full">
              <label>Intro Video URL</label>
              <input name="intro_video_url" className="input" value={form.intro_video_url} onChange={handleChange} />
            </div>
            <div className="field full">
              <label>Prospectus Download URL</label>
              <input name="prospectus_url" className="input" value={form.prospectus_url} onChange={handleChange} />
            </div>
            <div className="field full">
              <label>Prospectus Video URL</label>
              <input name="prospectus_video_url" className="input" value={form.prospectus_video_url} onChange={handleChange} />
            </div>
          </div>
        </div>

        <div>
          <button type="submit" className="btn btn-accent" disabled={saving}>
            <Save size={16} /> {saving ? "Saving…" : "Save All Settings"}
          </button>
        </div>
      </form>
    </div>
  );
}
