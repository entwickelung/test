import React, { useState, useRef, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { db, storage, auth } from "../firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { updateProfile, signOut } from "firebase/auth";

// Crowdfunding-Integration & Founder-Badge
import CrowdfundingBanner from "../components/CrowdfundingBanner";
import FounderBadge from "../components/FounderBadge";
import FounderVerifyModal from "../components/FounderVerifyModal";

// Vordefinierte Optionen
const ORIENTATION_OPTIONS = [
  "Gay",
  "Lesbisch",
  "Bisexuell",
  "Pansexuell",
  "Asexuell",
  "Queer",
  "Heterosexuell",
  "Andere",
];
const LOOKING_FOR_OPTIONS = [
  "Feste Beziehung",
  "Freundschaft",
  "Etwas Lockeres",
  "Dates",
  "Netzwerken",
];
const INTERESTS_TAGS = [
  "Sport",
  "Reisen",
  "Musik",
  "Kunst",
  "Kochen",
  "Technik",
  "Natur",
  "Literatur",
  "Gaming",
  "Tiere",
  "Fotografie",
  "Kultur",
  "Fitness",
  "Essen",
  "Politik",
  "Mode",
  "Tanzen",
  "Spiritualität",
];

export default function BaseProfileRegistrationPage() {
  const { currentUser, profile, setProfile } = useAuth();

  // Local states for profile editing
  const [displayName, setDisplayName] = useState(profile?.displayName || "");
  const [bio, setBio] = useState(profile?.bio || "");
  const [orientation, setOrientation] = useState(profile?.orientation || "");
  const [lookingFor, setLookingFor] = useState(profile?.lookingFor || "");
  const [interests, setInterests] = useState(profile?.interests || []);
  const [birthdate, setBirthdate] = useState(profile?.birthdate ? profile.birthdate.substring(0,10) : "");
  const [location, setLocation] = useState(profile?.location || "");
  const [photoURL, setPhotoURL] = useState(profile?.photoURL || "");
  const [photos, setPhotos] = useState(profile?.photos || []);
  const [photoUploadErrors, setPhotoUploadErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const fileInput = useRef();

  // Load profile data if available
  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || "");
      setBio(profile.bio || "");
      setOrientation(profile.orientation || "");
      setLookingFor(profile.lookingFor || "");
      setInterests(profile.interests || []);
      setBirthdate(profile.birthdate ? profile.birthdate.substring(0,10) : "");
      setLocation(profile.location || "");
      setPhotoURL(profile.photoURL || "");
      setPhotos(profile.photos || []);
    }
  }, [profile]);

  if (!currentUser) {
    return <div>Bitte einloggen...</div>;
  }

  const toggleInterest = (tag) => {
    setInterests(
      interests.includes(tag)
        ? interests.filter((x) => x !== tag)
        : [...interests, tag]
    );
  };

  const handlePhotoChange = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setLoading(true);
    setError("");
    const newPhotos = [...photos];
    const errors = { ...photoUploadErrors };
    for (const file of files) {
      if (newPhotos.length >= 6) break;
      if (!file.type.startsWith("image/")) {
        errors[file.name] = "Nur Bilddateien erlaubt.";
        continue;
      }
      try {
        const fileRef = ref(storage, `users/${currentUser.uid}/photos/${Date.now()}_${file.name}`);
        await uploadBytes(fileRef, file);
        const url = await getDownloadURL(fileRef);
        newPhotos.push(url);
      } catch (err) {
        errors[file.name] = "Upload fehlgeschlagen, bitte erneut versuchen.";
      }
    }
    setPhotos(newPhotos);
    setPhotoUploadErrors(errors);
    setLoading(false);
  };

  const removePhoto = (idx) => {
    setPhotos(photos.filter((_, i) => i !== idx));
  };

  async function handleSave(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      // Profilbild: Das erste Bild als Hauptbild nehmen, falls vorhanden
      let uploadedPhotoURL = photoURL;
      if (photos.length > 0 && photos[0] !== photoURL) {
        uploadedPhotoURL = photos[0];
        setPhotoURL(uploadedPhotoURL);
      }

      // Firestore-Profil aktualisieren
      const profileData = {
        ...profile,
        displayName,
        bio,
        orientation,
        lookingFor,
        interests,
        birthdate,
        location,
        photoURL: uploadedPhotoURL,
        photos,
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, "users", currentUser.uid), profileData, { merge: true });
      setProfile(profileData);

      // Firebase-Auth-Profil anpassen
      await updateProfile(currentUser, { displayName, photoURL: uploadedPhotoURL });
    } catch (err) {
      setError("Fehler beim Speichern: " + err.message);
    }
    setLoading(false);
  }

  async function handleLogout() {
    await signOut(auth);
  }

  return (
    <div style={{ maxWidth: 540, margin: "48px auto" }}>
      {/* Crowdfunding-Banner */}
      <CrowdfundingBanner />
      {/* FounderBadge und Verifizierungsbutton, nur bei eingeloggt */}
      {currentUser && (
        <div className="mb-4 flex items-center gap-2">
          {profile?.isFounder && <FounderBadge />}
          <button
            type="button"
            className="ml-2 px-3 py-2 rounded bg-pink-600 text-white font-bold hover:bg-pink-700"
            onClick={() => {
              setShowVerifyModal(true);
              if (window.gtag) window.gtag("event", "verify_donation_button_clicked");
            }}
          >
            Spende verifizieren
          </button>
          <FounderVerifyModal
            open={showVerifyModal}
            onClose={() => setShowVerifyModal(false)}
            userId={currentUser.uid}
          />
        </div>
      )}

      <h2>Profil bearbeiten</h2>
      <form onSubmit={handleSave}>
        <div style={{ marginBottom: 12 }}>
          <label>Profilbild / Profilfotos (max. 6):</label><br />
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
            {photos.map((url, idx) => (
              <div key={idx} style={{ position: "relative" }}>
                <img
                  src={url || "/default-avatar.png"}
                  alt={`Foto ${idx + 1}`}
                  width={100}
                  height={100}
                  style={{ borderRadius: "8px", objectFit: "cover", marginBottom: 4 }}
                />
                <button
                  type="button"
                  onClick={() => removePhoto(idx)}
                  style={{
                    position: "absolute",
                    top: 0,
                    right: 0,
                    background: "rgba(0,0,0,0.6)",
                    color: "#fff",
                    border: "none",
                    borderRadius: 4,
                    cursor: "pointer",
                  }}
                >
                  ✕
                </button>
                {photoUploadErrors[photos[idx]?.name] && (
                  <div style={{ color: "red" }}>
                    {photoUploadErrors[photos[idx].name]}
                  </div>
                )}
              </div>
            ))}
            {photos.length < 6 && (
              <input
                type="file"
                accept="image/*"
                multiple
                ref={fileInput}
                onChange={handlePhotoChange}
                style={{ marginTop: 8 }}
              />
            )}
          </div>
        </div>
        <input
          type="text"
          value={displayName}
          onChange={e => setDisplayName(e.target.value)}
          placeholder="Anzeigename"
          required
          style={{ width: "100%", marginBottom: 8 }}
        />
        <textarea
          value={bio}
          onChange={e => setBio(e.target.value)}
          placeholder="Über mich..."
          style={{ width: "100%", minHeight: 60, marginBottom: 8 }}
        />
        <div style={{ marginBottom: 8 }}>
          <label>Geburtsdatum:</label><br />
          <input
            type="date"
            value={birthdate}
            onChange={e => setBirthdate(e.target.value)}
            required
          />
        </div>
        <div style={{ marginBottom: 8 }}>
          <label>Standort:</label><br />
          <input
            type="text"
            value={location}
            onChange={e => setLocation(e.target.value)}
            placeholder="Stadt, PLZ, Region..."
          />
        </div>
        <div style={{ marginBottom: 8 }}>
          <label>Interessen (wähle mehrere):</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 8 }}>
            {INTERESTS_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                style={{
                  background: interests.includes(tag) ? "#d62c86" : "#eee",
                  color: interests.includes(tag) ? "#fff" : "#222",
                  border: "none",
                  borderRadius: 4,
                  padding: "4px 10px",
                  cursor: "pointer",
                }}
                onClick={() => toggleInterest(tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
        <div style={{ marginBottom: 8 }}>
          <label>Orientierung:</label><br />
          <select
            value={orientation}
            onChange={e => setOrientation(e.target.value)}
            required
          >
            <option value="">Bitte wählen...</option>
            {ORIENTATION_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
        <div style={{ marginBottom: 8 }}>
          <label>Was suchst du?</label><br />
          <select
            value={lookingFor}
            onChange={e => setLookingFor(e.target.value)}
            required
          >
            <option value="">Bitte wählen...</option>
            {LOOKING_FOR_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" disabled={loading} style={{ width: "100%", marginBottom: 8 }}>
          {loading ? "Speichern..." : "Speichern"}
        </button>
      </form>
      <button onClick={handleLogout} style={{ width: "100%", background: "#eee", color: "#d62c86" }}>
        Logout
      </button>
      {error && <div style={{ color: "red", marginTop: 16 }}>{error}</div>}
    </div>
  );
}