import React, { useState } from "react";
import {
  getAuth,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  getAdditionalUserInfo
} from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase";

// Email- und Passwort-Validierung
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
function validatePassword(pw) {
  // Mind. 8 Zeichen, 1 Großbuchstabe, 1 Kleinbuchstabe, 1 Zahl
  return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(pw);
}

const GOOGLE_ICON = (
  <svg width="20" height="20" viewBox="0 0 48 48">
    <g>
      <path fill="#4285F4" d="M24 9.5c3.54 0 6.18 1.53 7.6 2.81l5.6-5.6C33.73 3.97 29.3 2 24 2 14.82 2 6.91 7.81 3.64 16.09l6.89 5.35C12.29 14.31 17.67 9.5 24 9.5z"/>
      <path fill="#34A853" d="M46.09 24.5c0-1.64-.14-3.21-.41-4.72H24v9.1h12.43c-.54 2.82-2.18 5.21-4.68 6.82l7.16 5.57c4.19-3.86 6.56-9.56 6.56-16.77z"/>
      <path fill="#FBBC05" d="M10.53 28.7a14.83 14.83 0 0 1 0-9.4l-6.89-5.35A24.03 24.03 0 0 0 2 24c0 3.76.9 7.31 2.49 10.45l7.27-5.75z"/>
      <path fill="#EA4335" d="M24 46c6.48 0 11.93-2.13 15.9-5.79l-7.16-5.57c-2.02 1.36-4.6 2.17-7.74 2.17-6.07 0-11.22-4.1-13.08-9.64l-7.27 5.75C6.91 40.19 14.82 46 24 46z"/>
    </g>
  </svg>
);

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailValid, setEmailValid] = useState(false);
  const [passwordValid, setPasswordValid] = useState(false);
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState(false);
  const [error, setError] = useState("");
  const [offline, setOffline] = useState(!navigator.onLine);

  const navigate = useNavigate();

  // Offline-Status überwachen
  React.useEffect(() => {
    function handleStatus() {
      setOffline(!navigator.onLine);
    }
    window.addEventListener("online", handleStatus);
    window.addEventListener("offline", handleStatus);
    return () => {
      window.removeEventListener("online", handleStatus);
      window.removeEventListener("offline", handleStatus);
    };
  }, []);

  // Social-Login (nur Google)
  async function handleGoogleLogin() {
    setError("");
    setSocialLoading(true);

    const provider = new GoogleAuthProvider();
    try {
      let result;
      try {
        result = await signInWithPopup(auth, provider);
      } catch (popupErr) {
        if (popupErr.code === "auth/popup-blocked") {
          setError("Bitte erlaube Pop-ups für die Anmeldung.");
        } else if (
          popupErr.code === "auth/cancelled-popup-request" ||
          popupErr.code === "auth/popup-closed-by-user"
        ) {
          setError("Anmeldung wurde abgebrochen.");
          setSocialLoading(false);
          return;
        } else {
          throw popupErr;
        }
      }
      const isNew = getAdditionalUserInfo(result)?.isNewUser;
      if (isNew) {
        navigate("/profile/settings");
      } else {
        navigate("/matching");
      }
    } catch (err) {
      if (err.code === "auth/account-exists-with-different-credential") {
        setError(
          "Mit dieser E-Mail existiert bereits ein Konto mit einem anderen Anbieter. Bitte mit dem ursprünglichen Anbieter anmelden."
        );
      } else {
        setError(err.message || "Social-Login fehlgeschlagen.");
      }
    }
    setSocialLoading(false);
  }

  // E-Mail/Passwort-Registrierung
  async function handleRegister(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const auth = getAuth();
      await createUserWithEmailAndPassword(auth, email, password);
      navigate("/profile/settings");
    } catch (err) {
      if (err.code === "auth/email-already-in-use") {
        setError("Diese E-Mail ist bereits vergeben.");
      } else if (err.code === "auth/weak-password") {
        setError("Das Passwort ist zu schwach.");
      } else {
        setError(err.message || "Registrierung fehlgeschlagen.");
      }
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F5F8FC] py-8 px-4">
      <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-md">
        <h1 className="text-2xl font-bold mb-6 text-center">Werde Teil der Community.</h1>
        {/* Social-Login-Button */}
        <button
          type="button"
          disabled={offline || socialLoading}
          onClick={handleGoogleLogin}
          className={`flex items-center justify-center gap-2 border rounded-lg px-4 py-3 font-medium text-base bg-white hover:bg-gray-50 transition mb-4 ${offline ? "opacity-60 cursor-not-allowed" : ""}`}
          aria-label="Mit Google fortfahren"
        >
          {GOOGLE_ICON}
          {socialLoading ? "Mit Google wird geladen..." : "Mit Google fortfahren"}
        </button>
        {/* Visueller Trenner */}
        <div className="flex items-center my-6">
          <hr className="flex-grow border-gray-300" />
          <span className="mx-3 text-gray-400">oder</span>
          <hr className="flex-grow border-gray-300" />
        </div>
        {/* E-Mail-Registrierung */}
        <form onSubmit={handleRegister} autoComplete="off" className="flex flex-col gap-4">
          <input
            type="email"
            placeholder="E-Mail-Adresse"
            value={email}
            disabled={offline}
            onChange={e => {
              setEmail(e.target.value);
              setEmailValid(validateEmail(e.target.value));
            }}
            className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200"
            required
            autoComplete="username"
          />
          <input
            type="password"
            placeholder="Passwort"
            value={password}
            disabled={offline}
            onChange={e => {
              setPassword(e.target.value);
              setPasswordValid(validatePassword(e.target.value));
            }}
            className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200"
            required
            autoComplete="new-password"
          />
          <div className="text-xs text-gray-400 -mt-2">
            Dein Passwort wird sicher gehasht und verschlüsselt gespeichert.
          </div>
          <button
            type="submit"
            disabled={
              offline ||
              !emailValid ||
              !passwordValid ||
              loading
            }
            className="mt-2 bg-blue-600 text-white rounded-full px-5 py-3 font-bold transition hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "Registriere..." : "Mit E-Mail registrieren"}
          </button>
        </form>
        {/* Fehlerhinweise */}
        {error && (
          <div className="mt-4 text-red-600 text-sm text-center">{error}</div>
        )}
        {offline && (
          <div className="mt-4 text-gray-500 text-xs text-center">
            Du bist offline. Social Logins sind nicht verfügbar, Registrierung ist im Offline-Modus nicht möglich.
          </div>
        )}
      </div>
    </div>
  );
}