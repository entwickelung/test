import React, { useState, useEffect } from 'react';
// Annahme: Ihre Firebase-Instanzen werden über einen Context oder Props bereitgestellt.
// import { auth, db } from '../api/firebase';
// import { collection, getDocs, query, orderBy, doc, setDoc, onSnapshot } from 'firebase/firestore';

// --- Placeholder für Analytics & Firebase-Instanzen ---
const analytics = {
  logEvent: (eventName, params) => console.log(`Analytics Event: ${eventName}`, params)
};
const db = {};
const auth = { currentUser: { uid: 'real-user-123' } };
// --- Ende der Mocks ---

function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!auth.currentUser) return;

    const fetchData = async () => {
      try {
        // In einer echten App:
        // 1. Alle globalen Ankündigungen abrufen
        // const announcementsRef = collection(db, 'announcements');
        // const q = query(announcementsRef, orderBy('createdAt', 'desc'));
        // const announcementsSnapshot = await getDocs(q);
        // const globalAnnouncements = announcementsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        // 2. Den Gelesen-Status des Nutzers abrufen (und in Echtzeit lauschen)
        // const userAnnouncementsRef = collection(db, 'users', auth.currentUser.uid, 'userAnnouncements');
        // onSnapshot(userAnnouncementsRef, (snapshot) => {
        //   const userReadStatuses = {};
        //   snapshot.forEach(doc => {
        //     userReadStatuses[doc.id] = doc.data().read;
        //   });

        //   // 3. Daten zusammenführen
        //   const mergedAnnouncements = globalAnnouncements.map(ann => ({
        //     ...ann,
        //     read: userReadStatuses[ann.id] || false,
        //   }));
          
        //   setAnnouncements(mergedAnnouncements);
        //   setLoading(false);
        // });

        // Simulierter Fetch für die Demonstration
        await new Promise(resolve => setTimeout(resolve, 1000));
        setAnnouncements([]); // Startet mit einer leeren Liste
        setLoading(false);

      } catch (err) {
        console.error("Fehler beim Laden der Ankündigungen:", err);
        setError("Die Neuigkeiten konnten nicht geladen werden.");
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleMarkAsRead = async (announcementId) => {
    const announcement = announcements.find(a => a.id === announcementId);
    // Nur markieren, wenn es ungelesen ist, um unnötige Schreibvorgänge zu vermeiden
    if (announcement && !announcement.read) {
      try {
        // In einer echten App:
        // const userAnnouncementRef = doc(db, 'users', auth.currentUser.uid, 'userAnnouncements', announcementId);
        // await setDoc(userAnnouncementRef, { read: true }, { merge: true });
        analytics.logEvent('broadcast_in_app_message_read', { announcement_id: announcementId });
      } catch (error) {
        console.error("Fehler beim Markieren als gelesen:", error);
      }
    }
  };

  if (loading) {
    return <div className="p-8 text-center">Lade Neuigkeiten...</div>;
  }

  if (error) {
    return <div className="p-8 text-center text-red-600">{error}</div>;
  }

  return (
    <div className="p-4 md:p-8 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold mb-6">Neuigkeiten</h1>
      {announcements.length === 0 ? (
        <p className="text-gray-600">Hier gibt es im Moment nichts Neues.</p>
      ) : (
        <div className="space-y-4">
          {announcements.map(ann => (
            <div 
              key={ann.id} 
              onClick={() => handleMarkAsRead(ann.id)} 
              className="bg-white p-5 rounded-lg shadow-sm cursor-pointer border-l-4 transition-all"
              style={{ borderColor: ann.read ? 'transparent' : '#3b82f6' }} // Blauer Rand für ungelesene Nachrichten
            >
              <div className="flex justify-between items-start">
                <h2 className="font-bold text-lg mb-1">{ann.title}</h2>
                {!ann.read && <div className="w-2.5 h-2.5 bg-blue-500 rounded-full flex-shrink-0 mt-1.5 ml-2" title="Ungelesen"></div>}
              </div>
              <p className="text-gray-700 text-sm mb-2">{ann.body}</p>
              <div className="text-xs text-gray-400">
                {/* Das Timestamp-Objekt müsste hier formatiert werden */}
                {/* {new Date(ann.createdAt.seconds * 1000).toLocaleDateString()} */}
              </div>
              {ann.targetLink && (
                <a href={ann.targetLink} className="text-blue-600 text-sm font-semibold mt-2 inline-block hover:underline">
                  Mehr erfahren
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AnnouncementsPage;