import React, { useState, useEffect } from 'react';
// Annahme: Sie haben eine zentrale Firebase-Konfigurationsdatei.
// import { auth, db } from '../api/firebase';
// import { collection, query, orderBy, onSnapshot, doc, updateDoc } from 'firebase/firestore';

// --- Placeholder für Analytics & Firebase ---
const analytics = {
  logEvent: (eventName, params) => console.log(`Analytics Event: ${eventName}`, params)
};
const db = {}; // Ihre echte Firestore-Instanz
const auth = { currentUser: { uid: 'real-user-123' } }; // Ihr echter Auth-Service
// --- Ende der Mocks ---

// --- SVG Icons für verschiedene Benachrichtigungstypen ---
const MatchIcon = () => <svg className="w-6 h-6 text-pink-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path></svg>;
const SuperlikeIcon = () => <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.196-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.783-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"></path></svg>;
const MessageIcon = () => <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>;

const NOTIFICATION_ICONS = {
  'new_match': <MatchIcon />,
  'super_like': <SuperlikeIcon />,
  'new_message': <MessageIcon />
};

function NotificationInboxPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) return;
    
    // In einer echten App:
    // const notificationsRef = collection(db, 'users', auth.currentUser.uid, 'notifications');
    // const q = query(notificationsRef, orderBy('createdAt', 'desc'));
    
    // const unsubscribe = onSnapshot(q, (snapshot) => {
    //   const fetchedNotifications = snapshot.docs.map(doc => ({
    //     id: doc.id,
    //     ...doc.data()
    //   }));
    //   setNotifications(fetchedNotifications);
    //   setLoading(false);
    // }, (error) => {
    //   console.error("Fehler beim Laden der Benachrichtigungen:", error);
    //   setLoading(false);
    // });

    // return () => unsubscribe();
    setLoading(false); // Für die Demonstration
  }, []);

  const handleNotificationClick = async (notification) => {
    if (!notification.read) {
      analytics.logEvent('notification_read', { notification_id: notification.id });
      // In einer echten App:
      // const notificationRef = doc(db, 'users', auth.currentUser.uid, 'notifications', notification.id);
      // await updateDoc(notificationRef, { read: true });
    }
    // Hier würde die Navigation zum entsprechenden Screen stattfinden, z.B. zum Chat
    // navigate(notification.link);
  };

  if (loading) {
    return <div className="p-8 text-center">Lade Benachrichtigungen...</div>;
  }

  return (
    <div className="p-4 md:p-8 bg-gray-50 min-h-screen font-sans">
      <h1 className="text-3xl font-bold mb-6">Benachrichtigungen</h1>
      {notifications.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-600">Hier ist noch nichts passiert.</p>
          <p className="text-sm text-gray-400 mt-2">Matches, Super-Likes und neue Nachrichten werden hier angezeigt.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map(noti => (
            <div 
              key={noti.id} 
              onClick={() => handleNotificationClick(noti)} 
              className={`flex items-start p-4 bg-white rounded-lg shadow-sm cursor-pointer transition-all duration-300 hover:shadow-md ${!noti.read ? 'border-l-4 border-blue-500' : ''}`}
            >
              <div className="flex-shrink-0 mr-4">
                {NOTIFICATION_ICONS[noti.type] || <MessageIcon />}
              </div>
              <div className="flex-grow">
                <p className={`text-gray-800 ${!noti.read ? 'font-semibold' : ''}`}>{noti.body}</p>
                <span className="text-xs text-gray-400 mt-1 block">
                  {/* Das Timestamp-Objekt müsste hier formatiert werden */}
                  {/* {new Date(noti.createdAt.seconds * 1000).toLocaleString()} */}
                </span>
              </div>
              {!noti.read && (
                <div className="w-2.5 h-2.5 bg-blue-500 rounded-full flex-shrink-0 ml-4 mt-1" title="Ungelesen"></div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default NotificationInboxPage;