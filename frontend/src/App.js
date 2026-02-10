import { useState, useEffect } from 'react';
import '@/App.css';
import LoginPage from './components/LoginPage';
import ChatWindow from './components/ChatWindow';
import { Toaster } from './components/ui/sonner';

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  useEffect(() => {
    // Check for saved session
    const savedUser = localStorage.getItem('chat_user');
    const savedToken = localStorage.getItem('chat_token');
    
    if (savedUser && savedToken) {
      setUser(savedUser);
      setToken(savedToken);
    }
  }, []);

  const handleLogin = (username, authToken) => {
    setUser(username);
    setToken(authToken);
    localStorage.setItem('chat_user', username);
    localStorage.setItem('chat_token', authToken);
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('chat_user');
    localStorage.removeItem('chat_token');
  };

  return (
    <div className="App">
      <Toaster position="top-center" richColors />
      {!user ? (
        <LoginPage onLogin={handleLogin} />
      ) : (
        <ChatWindow username={user} token={token} onLogout={handleLogout} />
      )}
    </div>
  );
}

export default App;
