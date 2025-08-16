import React, { useState, useEffect, useRef } from 'react';
// Annahme: Sie haben eine zentrale Firebase-Konfigurationsdatei.
// import { auth, db } from '../api/firebase';
// import { collection, query, orderBy, onSnapshot, addDoc, updateDoc, doc, serverTimestamp, arrayUnion } from 'firebase/firestore';

// --- Placeholder für Analytics & Firebase ---
const analytics = {
  logEvent: (eventName, params) => console.log(`Analytics Event: ${eventName}`, params)
};
const db = {}; // Ihre echte Firestore-Instanz
const auth = { currentUser: { uid: 'user-A' } }; // Ihr echter Auth-Service
const GIPHY_API_KEY = 'IHREN_GIPHY_API_KEY_HIER_EINFUEGEN'; // WICHTIG: Ersetzen Sie dies!
// --- Ende der Mocks ---

// --- Sub-Komponente: GIF-Picker ---
const GifPicker = ({ onSelectGif, onClose }) => {
  const [gifs, setGifs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchGifs = async () => {
      if (!GIPHY_API_KEY || GIPHY_API_KEY === 'IHREN_GIPHY_API_KEY_HIER_EINFUEGEN') {
        setError('Giphy API Key nicht konfiguriert.');
        setLoading(false);
        return;
      }
      setLoading(true);
      setError('');
      const endpoint = searchTerm
        ? `https://api.giphy.com/v1/gifs/search?api_key=${GIPHY_API_KEY}&q=${encodeURIComponent(searchTerm)}&limit=24`
        : `https://api.giphy.com/v1/gifs/trending?api_key=${GIPHY_API_KEY}&limit=24`;
      
      try {
        const response = await fetch(endpoint);
        if (!response.ok) throw new Error('Giphy API request failed');
        const data = await response.json();
        setGifs(data.data);
      } catch (err) {
        console.error("Fehler beim Laden der GIFs:", err);
        setError('GIFs konnten nicht geladen werden.');
      } finally {
        setLoading(false);
      }
    };
    
    const debounce = setTimeout(() => fetchGifs(), 300);
    return () => clearTimeout(debounce);
  }, [searchTerm]);

  return (
    <div className="absolute bottom-0 left-0 w-full h-2/3 bg-white border-t rounded-t-2xl shadow-lg p-4 flex flex-col z-20">
      <div className="flex justify-between items-center mb-4">
        <input
          type="text"
          placeholder="GIFs suchen..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-3 py-2 bg-gray-100 rounded-lg focus:outline-none"
        />
        <button onClick={onClose} className="ml-4 text-sm font-semibold text-gray-600">Schließen</button>
      </div>
      {loading && <p className="text-center">Laden...</p>}
      {error && <p className="text-center text-red-600">{error}</p>}
      {!loading && !error && (
        <div className="flex-grow overflow-y-auto grid grid-cols-3 gap-2">
          {gifs.map(gif => (
            <img
              key={gif.id}
              src={gif.images.fixed_width.url}
              alt={gif.title}
              onClick={() => onSelectGif(gif.images.original.url)}
              className="w-full h-24 object-cover rounded-md cursor-pointer bg-gray-200"
            />
          ))}
        </div>
      )}
    </div>
  );
};

// --- Haupt-Chat-Komponente ---
function ChatPage({ chatId = 'chat-123', partner = { id: 'user-B', name: 'Alex', photoUrl: 'https://placehold.co/100x100/A2C2E1/333?text=A' } }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [showGifPicker, setShowGifPicker] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    analytics.logEvent('chat_viewed', { chat_id: chatId });
    // In einer echten App:
    // const messagesRef = collection(db, 'chats', chatId, 'messages');
    // const q = query(messagesRef, orderBy('timestamp'));
    // const unsubscribe = onSnapshot(q, (snapshot) => {
    //   const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    //   setMessages(msgs);
    // });
    // return () => unsubscribe();
  }, [chatId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (gifUrl = null) => {
    if (!auth.currentUser || (!newMessage.trim() && !gifUrl)) return;

    const content = gifUrl ? { gifUrl } : { text: newMessage.trim() };
    // In einer echten App:
    // const messagesRef = collection(db, 'chats', chatId, 'messages');
    // await addDoc(messagesRef, {
    //   senderId: auth.currentUser.uid,
    //   timestamp: serverTimestamp(),
    //   content,
    //   reactions: {}
    // });
    analytics.logEvent(gifUrl ? 'gif_sent' : 'message_sent', { chat_id: chatId });
    setNewMessage('');
    setShowGifPicker(false);
  };

  const handleReaction = async (messageId, emoji) => {
    // In einer echten App:
    // const messageRef = doc(db, 'chats', chatId, 'messages', messageId);
    // await updateDoc(messageRef, {
    //   [`reactions.${emoji}`]: arrayUnion(auth.currentUser.uid)
    // });
    analytics.logEvent('message_reacted', { emoji, chat_id: chatId });
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100 font-sans">
      <header className="flex items-center p-3 border-b bg-white shadow-sm flex-shrink-0">
        <img src={partner.photoUrl} alt={partner.name} className="w-10 h-10 rounded-full mr-3" />
        <h2 className="font-bold text-lg">{partner.name}</h2>
        {/* Hier würde das Menü (Melden, Match auflösen) implementiert */}
      </header>

      <main className="flex-grow p-4 overflow-y-auto">
        {messages.map(msg => {
          const isOwnMessage = msg.senderId === auth.currentUser.uid;
          return (
            <div key={msg.id} className={`flex flex-col ${isOwnMessage ? 'items-end' : 'items-start'} mb-2`}>
              <div className={`max-w-xs px-4 py-2 rounded-2xl ${isOwnMessage ? 'bg-blue-500 text-white rounded-br-lg' : 'bg-white rounded-bl-lg'}`}>
                {msg.content.text && <p>{msg.content.text}</p>}
                {msg.content.gifUrl && <img src={msg.content.gifUrl} alt="GIF" className="rounded-md mt-1 max-w-full h-auto" />}
              </div>
              {/* Hier würden die Reaktionen gerendert */}
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </main>

      <footer className="p-3 border-t bg-white flex-shrink-0">
        <div className="flex items-center">
          <button onClick={() => setShowGifPicker(true)} className="mr-2 p-2 text-gray-500 hover:bg-gray-100 rounded-full" aria-label="GIFs suchen">GIF</button>
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Nachricht schreiben..."
            className="flex-grow px-4 py-2 bg-gray-100 rounded-full focus:outline-none"
          />
          <button onClick={() => sendMessage()} className="ml-2 px-4 py-2 bg-blue-500 text-white font-semibold rounded-full" aria-label="Senden">Senden</button>
        </div>
      </footer>
      
      {showGifPicker && <GifPicker onSelectGif={sendMessage} onClose={() => setShowGifPicker(false)} />}
    </div>
  );
}

export default ChatPage;
