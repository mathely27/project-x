import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import "./PlayerProfile.css";

export default function PlayerProfile({ userId, username }) {
  const [profile, setProfile] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      const { data, error } = await supabase
        .from("clutch_profiles")
        .select("name, bio, gender")
        .eq("id", userId)
        .maybeSingle();

      if (!active) return;
      if (error) {
        setLoadError(true);
        return;
      }
      setProfile(data ?? { name: username || "", bio: "", gender: "" });
    }

    void loadProfile();
    return () => {
      active = false;
    };
  }, [userId, username]);

  async function saveProfile(event) {
    event.preventDefault();
    if (saving) return;

    const name = profile.name.trim();
    if (!name) {
      setMessage("Enter your name.");
      return;
    }

    setSaving(true);
    setMessage("");
    const { error } = await supabase.from("clutch_profiles").upsert({
      id: userId,
      name,
      bio: profile.bio.trim(),
      gender: profile.gender.trim(),
    });
    setMessage(error ? "Could not save your profile. Try again." : "Profile saved.");
    setSaving(false);
  }

  function updateField(event) {
    const { name, value } = event.target;
    setProfile((current) => ({ ...current, [name]: value }));
    setMessage("");
  }

  return (
    <section className="player-profile">
      <h1>My profile</h1>
      {loadError && <p role="alert">Could not load your profile. Reopen it to retry.</p>}
      {!profile && !loadError && <p role="status">Loading profile…</p>}
      {profile && (
        <form onSubmit={saveProfile}>
          <fieldset disabled={saving}>
            <label>
              Name
              <input name="name" value={profile.name} onChange={updateField} maxLength={80} required />
            </label>
            <label>
              Bio
              <textarea name="bio" value={profile.bio} onChange={updateField} maxLength={300} rows={4} />
            </label>
            <label>
              Gender
              <input name="gender" value={profile.gender} onChange={updateField} maxLength={40} />
            </label>
            <button type="submit">{saving ? "Saving…" : "Save profile"}</button>
          </fieldset>
          {message && <p role="status">{message}</p>}
        </form>
      )}
    </section>
  );
}
