import React, { useState, useEffect, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getStorage, ref, uploadString, getDownloadURL } from 'firebase/storage';

// --- 1. Firebase Konfiguration ---
// HINWEIS: Ersetzen Sie dies durch Ihre tatsächliche Firebase-Konfiguration.
// Idealerweise wird Firebase in einer zentralen Datei initialisiert und hier nur importiert.
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// --- Firebase Initialisierung ---
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const storage = getStorage(app);

// --- Liste der möglichen Gesten ---
const GESTURES = [
  "Halte deine rechte Hand mit drei ausgestreckten Fingern neben dein Gesicht.",
  "Forme mit deiner linken Hand ein Peace-Zeichen (Victory).",
  "Hebe beide Daumen nach oben.",
  "Lege deine rechte Hand auf deine linke Schulter.",
  "Winke mit deiner linken Hand in die Kamera."
];

// --- Hauptkomponente für den Verifizierungs-Flow ---
export default function ManualVerificationFlow({ onVerificationSubmitted }) {
  const [step, setStep] = useState(1); // 1: Erklärung, 2: Vorschau, 3: Abschluss
  const [gesture, setGesture] = useState('');
  const [imageSrc, setImageSrc] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const currentUser = auth.currentUser;

  // Wähle eine zufällige Geste, wenn die Komponente geladen wird
  useEffect(() => {
    const randomIndex = Math.floor(Math.random() * GESTURES.length);
    setGesture(GESTURES[randomIndex]);
  }, []);

  const handleTakePhotoClick = () => {
    // Öffnet den nativen Kamera-Dialog des Geräts
    fileInputRef.current.click();
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageSrc(reader.result);
        setStep(2); // Gehe zum Vorschau-Schritt
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRetake = () => {
    setImageSrc(null);
    setStep(1);
  };

  const handleSubmit = async () => {
    if (!imageSrc || !currentUser) {
      setError("Es ist ein Fehler aufgetreten. Bitte versuchen Sie es erneut.");
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const storageRef = ref(storage, `manual-verification-uploads/${currentUser.uid}/verification.jpg`);
      
      // Lade das Bild als Data URL String hoch
      await uploadString(storageRef, imageSrc, 'data_url');
      
      // Der onFinalize-Trigger in Ihren Cloud Functions übernimmt ab hier.
      // Der Client muss nichts weiter tun.
      
      setStep(3); // Gehe zum Abschluss-Schritt
      if (onVerificationSubmitted) {
        // Optionale Callback-Funktion, um die übergeordnete App zu informieren
        onVerificationSubmitted();
      }

    } catch (err) {
      console.error("Fehler beim Hochladen des Verifizierungsfotos:", err);
      setError("Das Foto konnte nicht hochgeladen werden. Bitte prüfen Sie Ihre Internetverbindung.");
      setIsSubmitting(false);
    }
  };


  const renderContent = () => {
    switch (step) {
      case 1: // Erklärung & Foto aufnehmen
        return (
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-800">Zeig uns, dass du echt bist</h2>
            <p className="text-gray-600 mt-2 mb-6">Für die Sicherheit unserer Community bitten wir dich um ein kurzes Foto mit einer bestimmten Geste.</p>
            <div className="bg-blue-50 border-l-4 border-blue-500 text-blue-800 p-4 rounded-r-lg mb-8">
              <p className="font-semibold">Deine Aufgabe:</p>
              <p>{gesture}</p>
            </div>
            <input
              type="file"
              accept="image/*"
              capture="user" // Dies priorisiert die Frontkamera auf Mobilgeräten
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
            />
            <button onClick={handleTakePhotoClick} className="w-full p-4 bg-blue-600 text-white rounded-lg font-semibold text-lg hover:bg-blue-700 transition-colors">
              Foto für die Prüfung aufnehmen
            </button>
             <p className="text-xs text-gray-500 mt-4">Dein Foto wird von unserem Team geprüft und danach sofort gelöscht.</p>
          </div>
        );

      case 2: // Vorschau & Bestätigung
        return (
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Überprüfe dein Foto</h2>
            {imageSrc && <img src={imageSrc} alt="Vorschau der Verifizierung" className="rounded-lg w-full max-w-xs mx-auto mb-6 shadow-lg" />}
            <p className="text-gray-600 mb-6">Ist die Geste klar zu erkennen?</p>
            <div className="space-y-3">
               <button onClick={handleSubmit} disabled={isSubmitting} className="w-full p-4 bg-green-600 text-white rounded-lg font-semibold text-lg hover:bg-green-700 disabled:bg-gray-400">
                {isSubmitting ? 'Wird hochgeladen...' : 'Ja, Foto einreichen'}
              </button>
              <button onClick={handleRetake} className="w-full p-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">
                Neues Foto aufnehmen
              </button>
            </div>
          </div>
        );

      case 3: // Abschluss
        return (
          <div className="text-center">
            <svg className="mx-auto h-16 w-16 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            <h2 className="text-2xl font-bold text-gray-800 mt-4">Danke! Wir prüfen deine Verifizierung.</h2>
            <p className="text-gray-600 mt-2">
              Dein Foto wird jetzt von unserem Team geprüft. Dies dauert in der Regel nur kurze Zeit.
              Wir benachrichtigen dich per Push-Nachricht, sobald dein Account freigeschaltet ist. Du kannst die App jetzt schließen.
            </p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 font-sans">
      <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-md">
        {error && <p className="text-red-500 text-sm mb-4 text-center p-3 bg-red-50 rounded-lg">{error}</p>}
        {renderContent()}
      </div>
    </div>
  );
}
