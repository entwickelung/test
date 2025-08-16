import React, { useState, useEffect, useCallback } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from 'firebase/auth';
import { getFirestore, collection, getDocs, doc, updateDoc, query, orderBy, limit, startAfter, writeBatch } from 'firebase/firestore';
import { getFunctions, httpsCallable } from 'firebase/functions';

// --- 1. Firebase Konfiguration ---
// HINWEIS: Ersetzen Sie dies durch Ihre tatsächliche Firebase-Konfiguration.
const firebaseConfig = {
  apiKey: "AIzaSyAadsBtVceNajJk8u2ztH8LkFyrqIzE2lY",
  authDomain: "gay-hearts-app.firebaseapp.com",
  projectId: "gay-hearts-app",
  storageBucket: "gay-hearts-app.firebasestorage.app",
  messagingSenderId: "181179650896",
  appId: "1:181179650896:web:4fc4f1f2682f20cf009255"
};

// --- Firebase Initialisierung ---
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const functions = getFunctions(app);

// --- 2. Vordefinierte Admin-E-Mail ---
const ADMIN_EMAIL = "admin@gayhearts.app";

// --- Login-Komponente ---
function LoginScreen() {
    // ... (Code für Login-Screen, identisch zur vorherigen Version)
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        if (email.toLowerCase() !== ADMIN_EMAIL) {
            setError("Zugriff verweigert. Nur für Administratoren.");
            return;
        }
        setLoading(true);
        try {
            await signInWithEmailAndPassword(auth, email, password);
        } catch (err) {
            setError("Login fehlgeschlagen. Überprüfen Sie E-Mail und Passwort.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-gray-100 min-h-screen flex items-center justify-center font-sans">
            <div className="w-full max-w-md bg-white rounded-lg shadow-md p-8">
                <h1 className="text-3xl font-bold text-center text-gray-800 mb-2">Admin-Dashboard</h1>
                <p className="text-center text-gray-500 mb-8">GayHearts</p>
                <form onSubmit={handleLogin}>
                    <div className="mb-4">
                        <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="email">Admin E-Mail</label>
                        <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="shadow appearance-none border rounded w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500" required />
                    </div>
                    <div className="mb-6">
                        <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="password">Passwort</label>
                        <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="shadow appearance-none border rounded w-full py-3 px-4 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500" required />
                    </div>
                    {error && <p className="text-red-500 text-xs italic mb-4">{error}</p>}
                    <button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg focus:outline-none focus:shadow-outline w-full disabled:bg-gray-400">{loading ? 'Anmelden...' : 'Anmelden'}</button>
                </form>
            </div>
        </div>
    );
}


// --- Haupt-Dashboard-Komponente ---
function Dashboard({ adminUser }) {
  const [activeView, setActiveView] = useState('moderation');
  const handleLogout = async () => { await signOut(auth); };

  const renderActiveView = () => {
    switch (activeView) {
      case 'moderation': return <ModerationView />;
      case 'broadcasts': return <BroadcastsView />;
      case 'crowdfunding': return <CrowdfundingView />;
      case 'feedback': return <FeedbackView />;
      default: return <ModerationView />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 font-sans">
      <div className="w-64 bg-white shadow-md flex flex-col">
        <div className="p-6 border-b"><h1 className="text-2xl font-bold text-blue-600">GayHearts Admin</h1><p className="text-sm text-gray-500 truncate">{adminUser.email}</p></div>
        <nav className="flex-1 px-4 py-4">
          <NavItem label="Moderation & Nutzer" active={activeView === 'moderation'} onClick={() => setActiveView('moderation')} />
          <NavItem label="Broadcasts" active={activeView === 'broadcasts'} onClick={() => setActiveView('broadcasts')} />
          <NavItem label="Crowdfunding" active={activeView === 'crowdfunding'} onClick={() => setActiveView('crowdfunding')} />
          <NavItem label="Nutzer-Feedback" active={activeView === 'feedback'} onClick={() => setActiveView('feedback')} />
        </nav>
        <div className="p-4 border-t"><button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 text-gray-600 hover:bg-gray-100 p-3 rounded-lg"><span>Abmelden</span></button></div>
      </div>
      <main className="flex-1 p-8 overflow-y-auto">{renderActiveView()}</main>
    </div>
  );
}

const NavItem = ({ label, active, onClick }) => (
  <button onClick={onClick} className={`w-full flex items-center gap-3 px-4 py-3 mb-2 rounded-lg text-left transition-colors ${active ? 'bg-blue-500 text-white shadow' : 'text-gray-600 hover:bg-gray-100'}`}><span className="font-medium">{label}</span></button>
);


// --- Ansichten für die einzelnen Sektionen ---

function ModerationView() {
    const [reports, setReports] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const reportsQuery = query(collection(db, "reports"), orderBy("createdAt", "desc"), limit(50));
            const reportsSnapshot = await getDocs(reportsQuery);
            const reportsList = reportsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setReports(reportsList);

            const usersQuery = query(collection(db, "users"), limit(50));
            const usersSnapshot = await getDocs(usersQuery);
            const usersList = usersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setUsers(usersList);
        } catch (err) {
            setError("Fehler beim Laden der Moderationsdaten.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleSuspendUser = async (userId, currentStatus) => {
        const isSuspended = currentStatus === 'suspended';
        if (window.confirm(`Möchten Sie den Nutzer wirklich ${isSuspended ? 'entsperren' : 'sperren'}?`)) {
            try {
                await updateDoc(doc(db, "users", userId), { status: isSuspended ? 'active' : 'suspended' });
                fetchData(); // Daten neu laden
            } catch (err) {
                alert("Aktion fehlgeschlagen.");
            }
        }
    };
    
    if (loading) return <div className="text-center p-10">Lade Moderationsdaten...</div>;
    if (error) return <div className="text-center p-10 text-red-500">{error}</div>;

    return (
        <div>
            <h2 className="text-3xl font-bold mb-6 text-gray-800">Moderation & Nutzer-Verwaltung</h2>
            <div className="bg-white p-6 rounded-lg shadow-md mb-8">
                <h3 className="text-xl font-semibold mb-4">Offene Meldungen</h3>
                {/* Tabelle für Reports */}
                <table className="w-full text-left">
                    <thead><tr className="border-b"><th className="p-2">Datum</th><th className="p-2">Gemeldeter</th><th className="p-2">Grund</th><th className="p-2">Status</th></tr></thead>
                    <tbody>
                        {reports.map(report => (
                            <tr key={report.id} className="border-b hover:bg-gray-50">
                                <td className="p-2">{report.createdAt?.toDate().toLocaleDateString() || 'N/A'}</td>
                                <td className="p-2">{report.reportedUserId}</td>
                                <td className="p-2">{report.reason}</td>
                                <td className="p-2"><span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-800">{report.status}</span></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-xl font-semibold mb-4">Nutzerliste</h3>
                {/* Tabelle für Nutzer */}
                <table className="w-full text-left">
                     <thead><tr className="border-b"><th className="p-2">Name</th><th className="p-2">User ID</th><th className="p-2">Status</th><th className="p-2">Aktion</th></tr></thead>
                     <tbody>
                        {users.map(user => (
                            <tr key={user.id} className="border-b hover:bg-gray-50">
                                <td className="p-2">{user.name || 'N/A'}</td>
                                <td className="p-2">{user.id}</td>
                                <td className="p-2"><span className={`px-2 py-1 text-xs rounded-full ${user.status === 'suspended' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>{user.status || 'active'}</span></td>
                                <td className="p-2">
                                    <button onClick={() => handleSuspendUser(user.id, user.status)} className={`px-3 py-1 text-sm rounded ${user.status === 'suspended' ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'}`}>
                                        {user.status === 'suspended' ? 'Entsperren' : 'Sperren'}
                                    </button>
                                </td>
                            </tr>
                        ))}
                     </tbody>
                </table>
            </div>
        </div>
    );
}

function BroadcastsView() {
    // ... (Code für Broadcasts, identisch zur vorherigen Version)
    const [title, setTitle] = useState('');
    const [message, setMessage] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [feedback, setFeedback] = useState('');

    const handleSend = async () => {
        if (!title || !message) {
            setFeedback('Titel und Nachricht dürfen nicht leer sein.');
            return;
        }
        setIsSending(true);
        setFeedback('Sende Nachricht...');
        try {
            const sendBroadcast = httpsCallable(functions, 'sendBroadcast');
            const result = await sendBroadcast({ title, body: message });
            setFeedback(`Nachricht erfolgreich gesendet! (${result.data.message})`);
            setTitle('');
            setMessage('');
        } catch (error) {
            setFeedback('Fehler beim Senden der Nachricht.');
            console.error("Broadcast Error:", error);
        } finally {
            setIsSending(false);
            setTimeout(() => setFeedback(''), 5000);
        }
    };

    return (
        <div>
            <h2 className="text-3xl font-bold mb-6 text-gray-800">Broadcast-System</h2>
            <div className="bg-white p-8 rounded-lg shadow-md max-w-2xl">
                <div className="mb-4">
                    <label className="block text-gray-700 font-bold mb-2" htmlFor="broadcast-title">Titel</label>
                    <input id="broadcast-title" type="text" value={title} onChange={e => setTitle(e.target.value)} className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div className="mb-6">
                    <label className="block text-gray-700 font-bold mb-2" htmlFor="broadcast-message">Nachricht</label>
                    <textarea id="broadcast-message" rows="5" value={message} onChange={e => setMessage(e.target.value)} className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"></textarea>
                </div>
                <button onClick={handleSend} disabled={isSending} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg w-full disabled:bg-gray-400">{isSending ? 'Senden...' : 'Broadcast senden'}</button>
                {feedback && <p className="text-center mt-4 text-green-600">{feedback}</p>}
            </div>
        </div>
    );
}

function CrowdfundingView() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchUsers = useCallback(async () => {
        setLoading(true);
        try {
            const usersQuery = query(collection(db, "users"), orderBy("isFounder", "desc"));
            const usersSnapshot = await getDocs(usersQuery);
            setUsers(usersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        } catch (err) { console.error(err); }
        setLoading(false);
    }, []);

    useEffect(() => { fetchUsers(); }, [fetchUsers]);

    const handleToggleFounder = async (userId, currentStatus) => {
        try {
            await updateDoc(doc(db, "users", userId), { isFounder: !currentStatus });
            fetchUsers();
        } catch (err) { alert("Aktion fehlgeschlagen."); }
    };

    if (loading) return <div>Lade Spender-Status...</div>;

    return (
        <div>
            <h2 className="text-3xl font-bold mb-6 text-gray-800">Crowdfunding-Verwaltung</h2>
            <div className="bg-white p-6 rounded-lg shadow-md">
                <table className="w-full text-left">
                    <thead><tr className="border-b"><th className="p-2">Name</th><th className="p-2">Founder-Status</th><th className="p-2">Aktion</th></tr></thead>
                    <tbody>
                        {users.map(user => (
                            <tr key={user.id} className="border-b hover:bg-gray-50">
                                <td className="p-2">{user.name || 'N/A'}</td>
                                <td className="p-2"><span className={`px-2 py-1 text-xs rounded-full ${user.isFounder ? 'bg-yellow-200 text-yellow-800' : 'bg-gray-200 text-gray-800'}`}>{user.isFounder ? 'Founder' : 'Kein Founder'}</span></td>
                                <td className="p-2"><button onClick={() => handleToggleFounder(user.id, user.isFounder)} className="px-3 py-1 text-sm rounded bg-gray-300 hover:bg-gray-400">{user.isFounder ? 'Badge entfernen' : 'Badge vergeben'}</button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

function FeedbackView() {
    const [feedbacks, setFeedbacks] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchFeedbacks = async () => {
            setLoading(true);
            try {
                const feedbackQuery = query(collection(db, "alpha_feedback"), orderBy("createdAt", "desc"));
                const feedbackSnapshot = await getDocs(feedbackQuery);
                setFeedbacks(feedbackSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
            } catch (err) { console.error(err); }
            setLoading(false);
        };
        fetchFeedbacks();
    }, []);

    if (loading) return <div>Lade Feedback...</div>;

    return (
        <div>
            <h2 className="text-3xl font-bold mb-6 text-gray-800">Nutzer-Feedback</h2>
            <div className="space-y-4">
                {feedbacks.map(fb => (
                    <div key={fb.id} className="bg-white p-4 rounded-lg shadow">
                        <div className="flex justify-between items-center mb-2">
                            <p className="text-sm text-gray-500">von: {fb.userId}</p>
                            <p className="font-bold text-yellow-500">{fb.overallRating} ★</p>
                        </div>
                        <p><strong>Was gefiel?</strong> {fb.bestFeature || '-'}</p>
                        <p><strong>Was verbessern?</strong> {fb.improvementArea || '-'}</p>
                        <p><strong>Wichtigste Änderung?</strong> {fb.mostImportantChange || '-'}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}


// --- Haupt-App-Komponente ---
export default function App() {
  const [adminUser, setAdminUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user && user.email === ADMIN_EMAIL) {
        setAdminUser(user);
      } else {
        setAdminUser(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><p>Lade Admin-Panel...</p></div>;

  return adminUser ? <Dashboard adminUser={adminUser} /> : <LoginScreen />;
}
