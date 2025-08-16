import React, { useState } from "react";
import { auth, db } from "../firebase";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// SVG-Icon Komponente für bessere Lesbarkeit und Wiederverwendbarkeit
const ConnectionIcon = () => (
  <svg 
    className="w-24 h-24 text-white/70 animate-fade-in" 
    viewBox="0 0 24 24" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg" 
    aria-hidden="true"
  >
    <path d="M16.998 8.50005C18.884 8.50005 20.448 10.064 20.448 11.95C20.448 13.836 18.884 15.4 16.998 15.4C15.112 15.4 13.548 13.836 13.548 11.95C13.548 10.064 15.112 8.50005 16.998 8.50005Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M7.00195 8.5C8.88795 8.5 10.452 10.064 10.452 11.95C10.452 13.836 8.88795 15.4 7.00195 15.4C5.11595 15.4 3.55195 13.836 3.55195 11.95C3.55195 10.064 5.11595 8.5 7.00195 8.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M10.452 11.95H13.548" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

function LandingPage() {
  // Auth-Formular State
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { currentUser } = useAuth();

  // Wenn schon eingeloggt, weiterleiten
  if (currentUser) {
    navigate("/profile/settings");
    return null;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isRegister) {
        // Registrierung
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        await updateProfile(user, { displayName });
        await setDoc(doc(db, "users", user.uid), {
          uid: user.uid,
          email: user.email,
          displayName,
          bio: "",
          photoURL: "",
          createdAt: Date.now()
        });
        navigate("/profile/settings");
      } else {
        // Login
        await signInWithEmailAndPassword(auth, email, password);
        navigate("/profile/settings");
      }
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }

  return (
    <div 
      className="bg-[#A2C2E1] min-h-screen flex flex-col items-center justify-center p-6 text-center overflow-hidden" 
      style={{ fontFamily: 'Inter, Arial, sans-serif' }}
    >
      {/* Container für den Hauptinhalt, zentriert */}
      <main className="flex flex-col items-center justify-center flex-grow">
        <div className="mb-8">
          <ConnectionIcon />
        </div>

        <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-slate-900 mb-4 animate-fade-in-up" style={{ animationDelay: '200ms' }}>
          Sichere Connections, echte Menschen.
        </h1>

        <p 
          className="max-w-xl text-base md:text-lg text-slate-800/90 mb-8 leading-relaxed animate-fade-in-up" 
          style={{ animationDelay: '400ms' }}
        >
          Genug von Fake-Profilen und Unsicherheit? Wir sagen Schluss damit. Unsere KI-gestützte Verifizierung schafft eine sichere Umgebung, in der du nur authentische und echte Verbindungen findest.
        </p>

        {/* Auth-Formular */}
        <form onSubmit={handleSubmit} style={{ width: "100%", maxWidth: 400 }}>
          {isRegister && (
            <input
              type="text"
              placeholder="Anzeigename"
              value={displayName}
              onChange={e => setDisplayName(e.target.value)}
              required
              className="w-full mb-2 p-3 rounded"
            />
          )}
          <input
            type="email"
            placeholder="E-Mail"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            className="w-full mb-2 p-3 rounded"
          />
          <input
            type="password"
            placeholder="Passwort"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            className="w-full mb-4 p-3 rounded"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white font-bold py-3 px-8 rounded-full shadow-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-blue-300 animate-fade-in-up"
            style={{ animationDelay: '600ms' }}
          >
            {loading ? "Bitte warten..." : isRegister ? "Registrieren" : "Login"}
          </button>
        </form>

        <button
          onClick={() => setIsRegister(r => !r)}
          className="w-full mt-3 bg-none text-blue-800 hover:underline animate-fade-in-up"
          style={{ animationDelay: '700ms' }}
        >
          {isRegister ? "Schon Mitglied? Einloggen" : "Noch kein Konto? Registrieren"}
        </button>
        {error && <div style={{ color: "red", marginTop: 16 }}>{error}</div>}
      </main>

      {/* CSS für Animationen */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 1s ease-out forwards;
        }
        .animate-fade-in-up {
          opacity: 0;
          animation: fadeInUp 0.8s ease-out forwards;
        }
      `}</style>
    </div>
  );
}

export default LandingPage;