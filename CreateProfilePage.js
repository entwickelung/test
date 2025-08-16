// Zweck: Geführte Erfassung der essenziellen Profilinformationen, die für ein aussagekräftiges, authentisches Profil und ein qualitatives Matching notwendig sind. 
// Fokus: Inklusivität, Tiefe, spezifische Wünsche der Zielgruppe (MARKT), Förderung echter Verbindungen.

import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getAuth } from 'firebase/auth'
import { getFirestore, doc, setDoc, serverTimestamp } from 'firebase/firestore'
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage'

// Inklusive Optionen für Gender und Orientierung (LGBTQIA+)
const GENDER_OPTIONS = [
  "Trans-Frau", "Trans-Mann", "Nicht-binär", "Genderfluid",
  "Queer", "Cis-Frau", "Cis-Mann", "Inter*", "Agender",
  "Demigender", "Bigender", "Zweigeschlechtlich", "Genderqueer",
  "Genderflux", "Androgyn", "Pangender", "Ich möchte das selbst beschreiben"
]
const PRONOUN_OPTIONS = [
  "sie/ihr", "er/sein", "they/them"
]
const ORIENTATION_OPTIONS = [
  "Lesbisch", "Schwul", "Bisexuell", "Pansexuell", "Asexuell",
  "Demisexuell", "Queer", "Heterosexuell", "Polyamor", "Graysexuell",
  "Skoliosexuell", "Homosexuell", "Intersexuell", "Trans*", "Nicht-binär", "Alle"
]
const LOOKING_FOR_OPTIONS = [
  "Feste Beziehung", "Freundschaften", "Etwas Lockeres", "Chatten"
]
const PROMPT_QUESTIONS = [
  "Ein unerwarteter Fakt über mich ist...",
  "Mein Lieblingsort ist...",
  "Das macht mich einzigartig...",
  "Wofür kann man dich nachts wecken?",
  "Mein größter Traum ist...",
  "Das Wichtigste in einer Freundschaft ist...",
  "So sieht ein perfekter Tag für mich aus..."
]
const INTEREST_CATEGORIES = {
  Sport: ["Fahrrad", "Klettern", "Yoga", "Schwimmen", "Fußball"],
  Musik: ["Konzert", "Gitarre", "Klavier", "Techno", "Jazz"],
  Kunst: ["Malen", "Fotografie", "Design", "Film", "Museen"],
  Reisen: ["Backpacking", "Städtereisen", "Camping", "Strandurlaub"],
  Gaming: ["PC-Spiele", "Konsole", "Brettspiele", "Pen&Paper"],
  "Essen & Trinken": ["Kochen", "Backen", "Vegan", "Wein", "Kaffee"]
}

const STORAGE_KEY = "profile-creation-progress"

export default function CreateProfilePage() {
  // Step-State
  const [step, setStep] = useState(1)

  // Form-State
  const [name, setName] = useState('')
  const [birthdate, setBirthdate] = useState('')
  const [genderIdentity, setGenderIdentity] = useState('')
  const [customGender, setCustomGender] = useState('')
  const [pronouns, setPronouns] = useState([])
  const [customPronoun, setCustomPronoun] = useState('')
  const [orientation, setOrientation] = useState([])
  const [promptChoices, setPromptChoices] = useState([])
  const [promptAnswers, setPromptAnswers] = useState({})
  const [interestsCategory, setInterestsCategory] = useState('')
  const [interests, setInterests] = useState([])
  const [location, setLocation] = useState({ geo: null, manual: '' })
  const [lookingFor, setLookingFor] = useState([])
  const [photos, setPhotos] = useState([])
  const [photosPreview, setPhotosPreview] = useState([])
  const [photoUploadErrors, setPhotoUploadErrors] = useState({})

  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [progress, setProgress] = useState(step)
  const [offline, setOffline] = useState(!navigator.onLine)

  const navigate = useNavigate()

  useEffect(() => {
    setProgress(step)
    // Telemetrie: Schrittwechsel
    window.dispatchEvent(new CustomEvent('profile_creation_step_view', { detail: { step_number: step } }))
  }, [step])

  useEffect(() => {
    // Offline-Handling
    const handleOffline = () => setOffline(true)
    const handleOnline = () => setOffline(false)
    window.addEventListener('offline', handleOffline)
    window.addEventListener('online', handleOnline)
    return () => {
      window.removeEventListener('offline', handleOffline)
      window.removeEventListener('online', handleOnline)
    }
  }, [])

  // Fortschritt zwischenspeichern (Offline-Support)
  useEffect(() => {
    if (!offline) {
      const saveData = {
        name, birthdate, genderIdentity, customGender, pronouns, customPronoun,
        orientation, promptChoices, promptAnswers, interestsCategory, interests,
        location, lookingFor, photosPreview
      }
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saveData))
    }
  }, [
    name, birthdate, genderIdentity, customGender, pronouns, customPronoun, orientation,
    promptChoices, promptAnswers, interestsCategory, interests, location, lookingFor, photosPreview, offline
  ])

  useEffect(() => {
    // Beim Start: lokalen Fortschritt laden
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const d = JSON.parse(saved)
      setName(d.name || '')
      setBirthdate(d.birthdate || '')
      setGenderIdentity(d.genderIdentity || '')
      setCustomGender(d.customGender || '')
      setPronouns(d.pronouns || [])
      setCustomPronoun(d.customPronoun || '')
      setOrientation(d.orientation || [])
      setPromptChoices(d.promptChoices || [])
      setPromptAnswers(d.promptAnswers || {})
      setInterestsCategory(d.interestsCategory || '')
      setInterests(d.interests || [])
      setLocation(d.location || { geo: null, manual: '' })
      setLookingFor(d.lookingFor || [])
      setPhotosPreview(d.photosPreview || [])
    }
  }, [])

  // Altersvalidierung
  const isOldEnough = () => {
    if (!birthdate) return false
    const min = new Date()
    min.setFullYear(min.getFullYear() - 18)
    return new Date(birthdate) <= min
  }

  // Step-Validierungen
  const canProceed = () => {
    switch (step) {
      case 1:
        return name.trim() && birthdate && isOldEnough()
      case 2:
        return (genderIdentity && (genderIdentity !== "Ich möchte das selbst beschreiben" || customGender.trim())) &&
          orientation.length > 0
      case 3:
        return promptChoices.length === 3 &&
          promptChoices.every(q => (promptAnswers[q] && promptAnswers[q].trim().length > 0))
      case 4:
        return location.geo || location.manual
      case 5:
        return lookingFor.length > 0 && photos.length > 0
      default: return false
    }
  }

  // Schrittwechsel
  const next = () => setStep(s => Math.min(s + 1, 5))
  const back = () => setStep(s => Math.max(s - 1, 1))

  // Pronomen hinzufügen/entfernen
  const addPronoun = (p) => {
    if (p && !pronouns.includes(p)) setPronouns([...pronouns, p])
  }
  const removePronoun = (p) => setPronouns(pronouns.filter(x => x !== p))

  // Orientation
  const toggleOrientation = (o) => {
    setOrientation(orientation.includes(o) ? orientation.filter(x => x !== o) : [...orientation, o])
  }

  // LookingFor
  const toggleLookingFor = (l) => {
    setLookingFor(lookingFor.includes(l) ? lookingFor.filter(x => x !== l) : [...lookingFor, l])
  }

  // Prompts Auswahl
  const togglePromptChoice = (q) => {
    if (promptChoices.includes(q)) {
      setPromptChoices(promptChoices.filter(x => x !== q))
      const { [q]: _, ...rest } = promptAnswers
      setPromptAnswers(rest)
    } else if (promptChoices.length < 3) {
      setPromptChoices([...promptChoices, q])
    }
  }

  // Interessen
  const selectCategory = (cat) => {
    setInterestsCategory(cat)
    setInterests([])
  }
  const toggleInterest = (i) => {
    setInterests(interests.includes(i)
      ? interests.filter(x => x !== i)
      : [...interests, i])
  }

  // Location
  const getGeoLocation = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setLocation({ ...location, geo: pos.coords }),
        () => alert("Standort konnte nicht abgerufen werden.")
      )
    } else {
      alert("Geolokalisierung wird von deinem Browser nicht unterstützt.")
    }
  }

  // Fotos
  const handlePhotoChange = async (e) => {
    const files = Array.from(e.target.files)
    const newPhotos = [...photos]
    const newPreviews = [...photosPreview]
    const errors = { ...photoUploadErrors }
    for (const file of files) {
      if (newPhotos.length >= 6) break
      if (!file.type.startsWith('image/')) {
        errors[file.name] = "Nur Bilddateien erlaubt."
        continue
      }
      newPhotos.push(file)
      const reader = new FileReader()
      reader.onload = (ev) => {
        newPreviews.push(ev.target.result)
        setPhotosPreview([...newPreviews])
      }
      reader.readAsDataURL(file)
    }
    setPhotos([...newPhotos])
    setPhotoUploadErrors(errors)
  }

  const removePhoto = (idx) => {
    setPhotos(photos.filter((_, i) => i !== idx))
    setPhotosPreview(photosPreview.filter((_, i) => i !== idx))
  }

  // Abschluss: Upload & Firestore
  const handleSubmit = async () => {
    setSubmitting(true)
    setSubmitError('')
    try {
      const auth = getAuth()
      const user = auth.currentUser
      if (!user) throw new Error("Nicht angemeldet.")
      // Foto-Uploads
      const storage = getStorage()
      const photoURLs = []
      for (let i = 0; i < photos.length; ++i) {
        const file = photos[i]
        const fileRef = ref(storage, `users/${user.uid}/photos/${Date.now()}_${i}`)
        try {
          await uploadBytes(fileRef, file)
          const url = await getDownloadURL(fileRef)
          photoURLs.push(url)
        } catch (err) {
          setPhotoUploadErrors(errors => ({ ...errors, [file.name]: "Upload fehlgeschlagen, bitte erneut versuchen." }))
          setSubmitting(false)
          return
        }
      }
      // Firestore schreiben
      const db = getFirestore()
      // GeoPoint bauen (optional, wenn Geo verfügbar)
      const geo = (window.firebase && window.firebase.firestore && location.geo)
        ? new window.firebase.firestore.GeoPoint(location.geo.latitude, location.geo.longitude)
        : null
      const docData = {
        name: name.trim(),
        birthdate: new Date(birthdate),
        genderIdentity: genderIdentity === "Ich möchte das selbst beschreiben" ? customGender.trim() : genderIdentity,
        pronouns: pronouns.length > 0 ? pronouns : undefined,
        orientation,
        prompts: promptChoices.map(q => ({
          question: q,
          answer: promptAnswers[q].trim()
        })),
        interests: interests,
        location: geo || location.manual,
        lookingFor,
        photos: photoURLs,
        isVerified: false,
        isFounder: false,
        createdAt: serverTimestamp()
      }
      await setDoc(doc(db, "users", user.uid), docData)
      window.localStorage.removeItem(STORAGE_KEY)
      window.dispatchEvent(new CustomEvent('profile_creation_completed'))
      navigate('/profile/settings')
    } catch (err) {
      setSubmitError(err.message || "Unbekannter Fehler")
    }
    setSubmitting(false)
  }

  // Step-UI
  if (offline) {
    return (
      <div className="profile-create__offline">
        <h2>Du bist offline</h2>
        <p>Die Profilerstellung ist nur online möglich. Dein Fortschritt wurde gespeichert und kann fortgesetzt werden, sobald du wieder online bist.</p>
      </div>
    )
  }

  return (
    <div className="profile-create">
      <div className="progress-bar">
        Schritt {step} von 5
        <progress value={progress} max={5}></progress>
      </div>
      {step === 1 && (
        <div>
          <h2>Dein Name & Alter</h2>
          <label>Profilname
            <input type="text" value={name} onChange={e => setName(e.target.value)} maxLength={32} required />
          </label>
          <label>Geburtsdatum
            <input type="date" value={birthdate} onChange={e => setBirthdate(e.target.value)} required />
          </label>
          <p>Du musst mindestens 18 Jahre alt sein.</p>
          {!isOldEnough() && birthdate && (
            <div style={{ color: 'red' }}>Du bist leider zu jung für diese Plattform.</div>
          )}
        </div>
      )}
      {step === 2 && (
        <div>
          <h2>Deine Identität & Orientierung</h2>
          <label>Gender Identity
            <select value={genderIdentity} onChange={e => setGenderIdentity(e.target.value)} required>
              <option value="">Bitte wählen...</option>
              {GENDER_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          </label>
          {genderIdentity === "Ich möchte das selbst beschreiben" && (
            <input type="text" value={customGender} onChange={e => setCustomGender(e.target.value)} placeholder="Selbstbeschreibung" />
          )}
          <label>Pronomen (optional)</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5em' }}>
            {PRONOUN_OPTIONS.map(p => (
              <label key={p}>
                <input
                  type="checkbox"
                  checked={pronouns.includes(p)}
                  onChange={() => addPronoun(p)}
                /> {p}
              </label>
            ))}
            <input type="text" value={customPronoun}
              placeholder="Eigenes Pronomen"
              onChange={e => setCustomPronoun(e.target.value)}
              onBlur={() => { if (customPronoun) { addPronoun(customPronoun); setCustomPronoun('') } }} />
            {pronouns.length > 0 && (
              <div>
                {pronouns.map(p => (
                  <span key={p} onClick={() => removePronoun(p)} style={{ cursor: 'pointer', marginRight: 4 }}>{p} ❌</span>
                ))}
              </div>
            )}
          </div>
          <label>Wen möchtest du kennenlernen?</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1em' }}>
            {ORIENTATION_OPTIONS.map(o => (
              <label key={o}>
                <input type="checkbox"
                  checked={orientation.includes(o)}
                  onChange={() => toggleOrientation(o)} /> {o}
              </label>
            ))}
          </div>
        </div>
      )}
      {step === 3 && (
        <div>
          <h2>Deine Profil-Fragen</h2>
          <p>Wähle 3 Fragen aus und beantworte sie (max. 200 Zeichen):</p>
          <div>
            {PROMPT_QUESTIONS.map(q => (
              <div key={q} style={{
                border: promptChoices.includes(q) ? '2px solid #d62c86' : '1px solid #ccc',
                borderRadius: 4, padding: 8, marginBottom: 8
              }}>
                <label>
                  <input
                    type="checkbox"
                    checked={promptChoices.includes(q)}
                    onChange={() => togglePromptChoice(q)}
                    disabled={!promptChoices.includes(q) && promptChoices.length >= 3}
                  /> {q}
                </label>
                {promptChoices.includes(q) && (
                  <textarea maxLength={200}
                    placeholder="Deine Antwort..."
                    value={promptAnswers[q] || ''}
                    onChange={e => setPromptAnswers({ ...promptAnswers, [q]: e.target.value })}
                    required />
                )}
              </div>
            ))}
          </div>
        </div>
      )}
      {step === 4 && (
        <div>
          <h2>Interessen & Standort</h2>
          <label>Interessen (optional, aber empfohlen):</label>
          <div>
            <div style={{ marginBottom: 8 }}>
              {Object.keys(INTEREST_CATEGORIES).map(cat => (
                <button key={cat} style={{
                  background: interestsCategory === cat ? '#d62c86' : '#eee',
                  color: interestsCategory === cat ? '#fff' : '#222',
                  marginRight: 8
                }} onClick={() => selectCategory(cat)}>{cat}</button>
              ))}
            </div>
            {interestsCategory && (
              <div>
                {INTEREST_CATEGORIES[interestsCategory].map(i => (
                  <label key={i} style={{ marginRight: 8 }}>
                    <input
                      type="checkbox"
                      checked={interests.includes(i)}
                      onChange={() => toggleInterest(i)}
                    /> {i}
                  </label>
                ))}
              </div>
            )}
          </div>
          <label>Standort</label>
          <div>
            <button type="button" onClick={getGeoLocation}>Standort freigeben</button>
            <span style={{ marginLeft: 8, fontStyle: 'italic' }}>Dein genauer Standort wird zum Schutz deiner Privatsphäre niemals angezeigt.</span>
            <div>
              <input type="text" placeholder="Stadt, PLZ, Region..."
                value={location.manual}
                onChange={e => setLocation({ ...location, manual: e.target.value })} />
            </div>
          </div>
        </div>
      )}
      {step === 5 && (
        <div>
          <h2>Deine Absichten & Fotos</h2>
          <label>Worauf suchst du?</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1em' }}>
            {LOOKING_FOR_OPTIONS.map(l => (
              <label key={l}>
                <input type="checkbox"
                  checked={lookingFor.includes(l)}
                  onChange={() => toggleLookingFor(l)} /> {l}
              </label>
            ))}
          </div>
          <label>Fotos (min. 1, max. 6)</label>
          <input type="file"
            multiple accept="image/*"
            onChange={handlePhotoChange}
            disabled={photos.length >= 6}
          />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
            {photosPreview.map((url, idx) => (
              <div key={idx} style={{ position: 'relative' }}>
                <img src={url} alt={`Foto ${idx + 1}`} width={96} style={{ borderRadius: 4 }} />
                <button type="button" onClick={() => removePhoto(idx)}
                  style={{
                    position: 'absolute', top: 0, right: 0, background: 'rgba(0,0,0,0.6)',
                    color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer'
                  }}>✕</button>
                {photoUploadErrors[photos[idx]?.name] && (
                  <div style={{ color: 'red' }}>{photoUploadErrors[photos[idx].name]}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {submitError && <div style={{ color: 'red', margin: 8 }}>{submitError}</div>}
      <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
        {step > 1 && <button onClick={back} disabled={submitting}>Zurück</button>}
        {step < 5 && <button onClick={next} disabled={!canProceed() || submitting}>Weiter</button>}
        {step === 5 && <button onClick={handleSubmit} disabled={!canProceed() || submitting}>
          {submitting ? "Speichern..." : "Profil erstellen"}
        </button>}
      </div>
    </div>
  )
}