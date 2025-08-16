import React, { useState, useEffect, useRef } from 'react';
// Annahme: Sie haben eine zentrale Firebase-Konfigurationsdatei.
// import { auth, db } from '../api/firebase';
// import { collection, doc, getDoc, writeBatch, serverTimestamp } from 'firebase/firestore';

// --- Placeholder für Analytics & Firebase ---
const analytics = {
  logEvent: (eventName, params) => console.log(`Analytics Event: ${eventName}`, params)
};
const db = {}; // Ihre echte Firestore-Instanz
const auth = { currentUser: { uid: 'real-user-123' } }; // Ihr echter Auth-Service
// --- Ende der Mocks ---

// --- Sub-Komponenten ---
const MatchAnimation = ({ user, onContinue }) => (
    <div className="absolute inset-0 bg-black bg-opacity-75 flex flex-col items-center justify-center z-50 p-4 animate-fade-in">
        <h2 className="text-5xl font-bold text-white mb-4">It's a Match!</h2>
        <p className="text-xl text-white mb-6 text-center">Du und {user.name} habt euch geliked.</p>
        <img src={user.photoUrl} alt={user.name} className="w-24 h-24 rounded-full border-4 border-white object-cover"/>
        <button onClick={onContinue} className="mt-8 px-6 py-2 bg-white text-slate-900 font-bold rounded-full">Weiterswipen</button>
    </div>
);

function MatchingPage() {
  const [dailyMatches, setDailyMatches] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showMatch, setShowMatch] = useState(null);
  const [superlikeBalance, setSuperlikeBalance] = useState({ count: 1 });
  const [loading, setLoading] = useState(true);
  const [lastSwipe, setLastSwipe] = useState(null); // Für die Undo-Funktion

  useEffect(() => {
    const fetchData = async () => {
      if (!auth.currentUser) return;
      setLoading(true);
      // In einer echten App:
      // try {
      //   const userDocRef = doc(db, 'users', auth.currentUser.uid);
      //   const userDoc = await getDoc(userDocRef);
      //   if (userDoc.exists()) {
      //     setSuperlikeBalance(userDoc.data().superlikeBalance || { count: 1 });
      //   }
      //   const matchesRef = collection(db, 'users', auth.currentUser.uid, 'dailyMatches');
      //   const snapshot = await getDocs(matchesRef);
      //   const matches = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      //   setDailyMatches(matches);
      // } catch (error) {
      //   console.error("Fehler beim Laden der Daten:", error);
      // } finally {
      //   setLoading(false);
      // }
      setLoading(false); // Für die Demonstration
    };
    fetchData();
  }, []);

  const handleSwipe = (direction, targetUserId) => {
    const decision = direction === 'right' ? 'like' : 'dislike';
    setLastSwipe({ index: currentIndex, decision }); // Speichert den letzten Swipe für Undo
    
    // Hier würde die Interaktion in Firestore gespeichert werden.
    analytics.logEvent('daily_match_interacted', { decision, target_user_id: targetUserId });
    
    const currentUser = dailyMatches[currentIndex];
    if (decision === 'like' && currentUser?.likesYou) {
      setShowMatch(currentUser);
    } else {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const handleSuperlike = async (targetUserId) => {
    if (superlikeBalance.count <= 0) return;
    setLastSwipe({ index: currentIndex, decision: 'superlike' });
    analytics.logEvent('superlike_sent', { target_user_id: targetUserId });
    
    const newBalance = superlikeBalance.count - 1;
    setSuperlikeBalance(prev => ({ ...prev, count: newBalance }));
    if (newBalance === 0) {
      analytics.logEvent('superlike_balance_depleted');
    }
    // Firestore-Transaktion ausführen...
    setCurrentIndex(prev => prev + 1);
  };

  const handleUndo = () => {
    if (!lastSwipe) return;
    // Hier könnte die Logik implementiert werden, um die letzte Interaktion in Firestore rückgängig zu machen.
    setShowMatch(null);
    setCurrentIndex(lastSwipe.index);
    setLastSwipe(null); // Undo kann nur einmal verwendet werden
  };

  const renderContent = () => {
    if (loading) {
      return <div className="text-center text-gray-600">Lade...</div>;
    }
    if (currentIndex >= dailyMatches.length) {
      return (
        <div className="text-center p-8">
          <h2 className="text-2xl font-bold mb-2">Das war's für heute!</h2>
          <p className="text-gray-600">Komm morgen wieder für neue Vorschläge.</p>
        </div>
      );
    }

    const user = dailyMatches[currentIndex];
    const canSuperlike = superlikeBalance.count > 0;
    const canUndo = lastSwipe !== null;

    return (
      <div className="w-full h-[75vh] max-w-sm mx-auto flex flex-col">
        {/* Kartenstapel (vereinfacht) */}
        <div className="relative flex-grow">
          {dailyMatches.slice(currentIndex, currentIndex + 2).reverse().map((user, index) => (
            <div key={user.id} className="absolute w-full h-full">
              {/* Hier würde eine Swipe-Bibliothek wie 'react-tinder-card' integriert */}
              <div className="w-full h-full bg-gray-200 rounded-2xl shadow-lg overflow-hidden">
                <img src={user.photoUrl} alt={user.name} className="w-full h-full object-cover" />
                <div className="absolute bottom-0 left-0 w-full h-1/3 bg-gradient-to-t from-black/70 to-transparent p-4 flex flex-col justify-end">
                  <h3 className="text-3xl font-bold text-white">{user.name}, {user.age}</h3>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {/* Interaktions-Buttons */}
        <div className="flex justify-center items-center space-x-2 mt-6">
          <button onClick={handleUndo} disabled={!canUndo} className="action-btn-small bg-white text-yellow-500" aria-label="Letzte Aktion zurücknehmen">⟲</button>
          <button onClick={() => handleSwipe('left', user.id)} className="action-btn bg-white text-red-500" aria-label="Ablehnen">X</button>
          <button onClick={() => handleSuperlike(user.id)} disabled={!canSuperlike} className="action-btn bg-blue-500 text-white disabled:bg-gray-300 relative" title={canSuperlike ? 'Super-Like senden' : 'Du erhältst morgen wieder einen neuen Super-Like.'} aria-label="Super-Like senden">
            ★
            {canSuperlike && <span className="absolute -top-1 -right-1 bg-white text-blue-500 text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">{superlikeBalance.count}</span>}
          </button>
          <button onClick={() => handleSwipe('right', user.id)} className="action-btn bg-green-500 text-white" aria-label="Liken">♥</button>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4 font-sans">
      {showMatch && <MatchAnimation user={showMatch} onContinue={() => setCurrentIndex(prev => prev + 1)} />}
      {renderContent()}
      <style>{`
        .action-btn { @apply w-16 h-16 rounded-full flex items-center justify-center text-3xl font-bold shadow-lg transition transform hover:scale-110 disabled:transform-none disabled:cursor-not-allowed; }
        .action-btn-small { @apply w-12 h-12 rounded-full flex items-center justify-center text-2xl font-bold bg-white shadow-lg transition transform hover:scale-110 disabled:opacity-50 disabled:transform-none disabled:cursor-not-allowed; }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .animate-fade-in { animation: fadeIn 0.5s ease-in-out; }
      `}</style>
    </div>
  );
}

export default MatchingPage;
