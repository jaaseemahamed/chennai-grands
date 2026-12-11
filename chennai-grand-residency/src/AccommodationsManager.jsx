import React, { useEffect, useState } from "react";
import { ImagePlus, Plus, Save, Trash2 } from "lucide-react";
import { getPropertyCatalog, savePropertyCatalog, uploadListingImage } from "./firebase";
import { PROPERTY_CATALOGS, PROPERTY_NAMES } from "./propertyCatalog";

const createListing = (kind) => ({
  id: crypto.randomUUID(),
  isNew: true,
  kind,
  title: `New ${kind === "cottage" ? "Cottage" : "Room"}`,
  description: "",
  image: "",
  price: 0,
  maxRooms: 1,
});

export default function AccommodationsManager() {
  const [catalogs, setCatalogs] = useState(PROPERTY_CATALOGS);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all(
      Object.keys(PROPERTY_CATALOGS).map(async (propertyId) => [
        propertyId,
        await getPropertyCatalog(propertyId, PROPERTY_CATALOGS[propertyId]),
      ]),
    ).then((entries) => {
      if (active) setCatalogs(Object.fromEntries(entries));
    }).catch((loadError) => {
      console.error("Could not load accommodation listings:", loadError);
      if (active) setError("Could not load saved listings. Check Firestore access and try again.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const updateEditing = (field, value) => {
    setEditing((current) => ({ ...current, [field]: value }));
  };

  const saveCatalog = async (propertyId, items) => {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await savePropertyCatalog(propertyId, items);
      setCatalogs((current) => ({ ...current, [propertyId]: items }));
      setEditing(null);
      setNotice("Listing changes saved.");
    } catch (saveError) {
      console.error("Could not save accommodation listings:", saveError);
      setError("Could not save changes. Check Firestore rules and try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveListing = async (event) => {
    event.preventDefault();
    if (!editing.title.trim() || !editing.description.trim() || !editing.image.trim()) {
      setError("Add a name, description, and image before saving.");
      return;
    }
    if (!Number.isFinite(Number(editing.price)) || Number(editing.price) < 0 ||
        !Number.isInteger(Number(editing.maxRooms)) || Number(editing.maxRooms) < 1) {
      setError("Enter a valid nightly price and at least one available unit.");
      return;
    }

    const items = catalogs[editing.propertyId];
    const listing = {
      id: editing.id,
      kind: editing.kind,
      title: editing.title.trim(),
      description: editing.description.trim(),
      image: editing.image.trim(),
      price: Number(editing.price),
      maxRooms: Number(editing.maxRooms),
      ...(editing.videoUrl ? { videoUrl: editing.videoUrl } : {}),
    };
    const nextItems = items.some((item) => item.id === editing.id)
      ? items.map((item) => item.id === editing.id ? listing : item)
      : [...items, listing];
    await saveCatalog(editing.propertyId, nextItems);
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const image = await uploadListingImage(editing.propertyId, file);
      updateEditing("image", image);
    } catch (uploadError) {
      console.error("Could not upload listing image:", uploadError);
      setError(uploadError.message || "Image upload failed. Check Firebase Storage rules.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const addListing = (kind) => {
    setEditing({ ...createListing(kind), propertyId: "hill" });
    setError("");
    setNotice("");
  };

  const removeListing = async (propertyId, listingId) => {
    const listing = catalogs[propertyId].find((item) => item.id === listingId);
    if (!window.confirm(`Remove "${listing?.title || "this listing"}" from the public website?`)) return;
    const nextItems = catalogs[propertyId].filter((item) => item.id !== listingId);
    await saveCatalog(propertyId, nextItems);
  };

  return (
    <section className="accommodations-manager">
      <div className="accommodations-heading">
        <div>
          <h2>Rooms &amp; Cottages</h2>
          <p>Update public listing details, nightly prices, availability, and photos.</p>
        </div>
        <div className="accommodations-actions">
          <button type="button" className="accommodation-add-btn" onClick={() => addListing("room")}>
            <Plus size={16} /> Add room
          </button>
          <button type="button" className="accommodation-add-btn" onClick={() => addListing("cottage")}>
            <Plus size={16} /> Add cottage
          </button>
        </div>
      </div>

      {error && <div className="accommodation-message accommodation-error" role="alert">{error}</div>}
      {notice && <div className="accommodation-message accommodation-success" role="status">{notice}</div>}
      {loading ? <p className="accommodation-empty">Loading listings…</p> : (
        <div className="accommodation-properties">
          {Object.keys(PROPERTY_CATALOGS).map((propertyId) => (
            <section className="accommodation-property" key={propertyId}>
              <h3>{PROPERTY_NAMES[propertyId]}</h3>
              <div className="accommodation-list">
                {catalogs[propertyId].map((item) => (
                  <article className="accommodation-item" key={item.id}>
                    <img src={item.image} alt="" />
                    <div className="accommodation-item-info">
                      <strong>{item.title}</strong>
                      <span>{item.kind === "cottage" ? "Cottage" : "Room"} · ₹{Number(item.price).toLocaleString("en-IN")} / night · {item.maxRooms} available</span>
                    </div>
                    <button type="button" className="accommodation-edit-btn" onClick={() => {
                      setEditing({ ...item, propertyId, isNew: false });
                      setError("");
                      setNotice("");
                    }}>Edit</button>
                    <button type="button" className="accommodation-delete-btn" aria-label={`Delete ${item.title}`} onClick={() => removeListing(propertyId, item.id)} disabled={saving}>
                      <Trash2 size={16} />
                    </button>
                  </article>
                ))}
                {catalogs[propertyId].length === 0 && <p className="accommodation-empty">No listings yet.</p>}
              </div>
            </section>
          ))}
        </div>
      )}

      {editing && (
        <form className="accommodation-form" onSubmit={handleSaveListing}>
          <div className="accommodation-form-heading">
            <h3>{editing.id && catalogs[editing.propertyId].some((item) => item.id === editing.id) ? "Edit listing" : "Add cottage"}</h3>
            <button type="button" className="accommodation-edit-btn" onClick={() => setEditing(null)}>Close</button>
          </div>
          <label>
            Property
            <select value={editing.propertyId} disabled={!editing.isNew} onChange={(event) => updateEditing("propertyId", event.target.value)}>
              {Object.keys(PROPERTY_CATALOGS).map((propertyId) => <option key={propertyId} value={propertyId}>{PROPERTY_NAMES[propertyId]}</option>)}
            </select>
          </label>
          <label>
            Listing type
            <select value={editing.kind} onChange={(event) => updateEditing("kind", event.target.value)}>
              <option value="room">Room</option>
              <option value="cottage">Cottage</option>
            </select>
          </label>
          <label>
            Name
            <input value={editing.title} onChange={(event) => updateEditing("title", event.target.value)} maxLength={80} required />
          </label>
          <label>
            Description
            <textarea value={editing.description} onChange={(event) => updateEditing("description", event.target.value)} rows={3} maxLength={500} required />
          </label>
          <div className="accommodation-form-row">
            <label>
              Price per night (₹)
              <input type="number" min="0" step="1" value={editing.price} onChange={(event) => updateEditing("price", event.target.value)} required />
            </label>
            <label>
              Available units
              <input type="number" min="1" step="1" value={editing.maxRooms} onChange={(event) => updateEditing("maxRooms", event.target.value)} required />
            </label>
          </div>
          <label>
            Photo
            <input type="file" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
          </label>
          <div className="accommodation-image-preview">
            {editing.image ? <img src={editing.image} alt="Listing preview" /> : <span><ImagePlus size={22} /> Upload an image to preview it</span>}
            {uploading && <span>Uploading image…</span>}
          </div>
          <button className="accommodation-save-btn" type="submit" disabled={saving || uploading}>
            <Save size={16} /> {saving ? "Saving…" : "Save listing"}
          </button>
        </form>
      )}

      <style>{`
        .accommodations-manager { margin: 0 0 32px; padding: 28px; background: rgba(30,41,59,.4); border: 1px solid rgba(255,255,255,.08); border-radius: 20px; }
        .accommodations-heading, .accommodation-form-heading { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
        .accommodations-actions { display: flex; gap: 12px; flex-wrap: wrap; }
        .accommodations-heading h2 { margin: 0 0 6px; font-size: 20px; color: #fff; }
        .accommodations-heading p { margin: 0; color: #94a3b8; font-size: 13px; }
        .accommodation-add-btn, .accommodation-edit-btn, .accommodation-delete-btn, .accommodation-save-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; border: 1px solid rgba(255,255,255,.14); border-radius: 10px; padding: 10px 14px; color: #e2e8f0; background: rgba(255,255,255,.06); font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; }
        .accommodation-add-btn, .accommodation-save-btn { background: #d4af37; color: #111827; border-color: #d4af37; }
        .accommodation-delete-btn { color: #f87171; padding: 9px; }
        .accommodation-edit-btn:hover, .accommodation-delete-btn:hover { background: rgba(255,255,255,.12); }
        .accommodation-properties { display: grid; grid-template-columns: repeat(auto-fit,minmax(280px,1fr)); gap: 20px; margin-top: 24px; }
        .accommodation-property h3 { margin: 0 0 12px; color: #e2e8f0; font-size: 15px; }
        .accommodation-list { display: grid; gap: 8px; }
        .accommodation-item { display: flex; align-items: center; gap: 10px; padding: 10px; background: rgba(15,23,42,.65); border: 1px solid rgba(255,255,255,.06); border-radius: 12px; min-width: 0; }
        .accommodation-item > img { width: 52px; height: 48px; object-fit: cover; border-radius: 8px; background: #334155; }
        .accommodation-item-info { flex: 1; min-width: 0; }
        .accommodation-item-info strong, .accommodation-item-info span { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .accommodation-item-info strong { color: #f8fafc; font-size: 13px; }
        .accommodation-item-info span { margin-top: 4px; color: #94a3b8; font-size: 11px; }
        .accommodation-message { margin-top: 18px; padding: 12px 16px; border-radius: 10px; font-size: 13px; }
        .accommodation-error { color: #fecaca; background: rgba(239,68,68,.12); }
        .accommodation-success { color: #bbf7d0; background: rgba(34,197,94,.12); }
        .accommodation-empty { color: #94a3b8; font-size: 13px; }
        .accommodation-form { display: grid; gap: 14px; max-width: 720px; margin-top: 24px; padding: 22px; background: rgba(15,23,42,.7); border: 1px solid rgba(255,255,255,.1); border-radius: 16px; }
        .accommodation-form-heading h3 { margin: 0; color: #fff; }
        .accommodation-form label { display: grid; gap: 7px; color: #cbd5e1; font-size: 12px; font-weight: 600; }
        .accommodation-form input, .accommodation-form select, .accommodation-form textarea { width: 100%; padding: 11px 12px; color: #f8fafc; background: #1e293b; border: 1px solid rgba(255,255,255,.14); border-radius: 9px; font: inherit; font-size: 13px; }
        .accommodation-form input[type=file] { padding: 8px; }
        .accommodation-form input[type=file]::file-selector-button { margin-right: 10px; padding: 6px 10px; border: 0; border-radius: 6px; cursor: pointer; }
        .accommodation-form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
        .accommodation-image-preview { min-height: 120px; display: flex; align-items: center; justify-content: center; gap: 10px; overflow: hidden; color: #94a3b8; background: #0f172a; border-radius: 10px; font-size: 12px; }
        .accommodation-image-preview img { width: 100%; max-height: 240px; object-fit: contain; }
        .accommodation-save-btn { justify-self: start; }
        .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0; }
        @media (max-width: 620px) { .accommodations-manager { padding: 18px; } .accommodation-form-row { grid-template-columns: 1fr; } }
      `}</style>
    </section>
  );
}
