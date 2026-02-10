import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { toast } from 'sonner';
import { LogOut, Gamepad2, BarChart3, Image as ImageIcon, Sticker, Heart } from 'lucide-react';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';
import TypingIndicator from './TypingIndicator';
import Anniversary from './Anniversary';
import TicTacToe from './TicTacToe';
import RockPaperScissors from './RockPaperScissors';
import Poll from './Poll';
import PhotoShare from './PhotoShare';
import StickerPicker from './StickerPicker';
import confetti from 'canvas-confetti';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;
const WS_URL = BACKEND_URL.replace('https://', 'wss://').replace('http://', 'ws://');

const ChatWindow = ({ username, token, onLogout }) => {
  const [messages, setMessages] = useState([]);
  const [ws, setWs] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [showGameMenu, setShowGameMenu] = useState(false);
  const [activeGame, setActiveGame] = useState(null);
  const [showPollModal, setShowPollModal] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [showStickerModal, setShowStickerModal] = useState(false);
  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);

  const partnerName = username === 'potato' ? 'tomato' : 'potato';

  // Scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load message history
  useEffect(() => {
    const loadMessages = async () => {
      try {
        const response = await axios.get(`${API}/messages`);
        setMessages(response.data);
      } catch (error) {
        console.error('Failed to load messages:', error);
      }
    };
    loadMessages();
  }, []);

  // WebSocket connection
  useEffect(() => {
    const websocket = new WebSocket(`${WS_URL}/api/ws?username=${username}`);

    websocket.onopen = () => {
      console.log('WebSocket connected');
      setWs(websocket);
    };

    websocket.onmessage = (event) => {
      const data = JSON.parse(event.data);

      if (data.type === 'message') {
        setMessages(prev => [...prev, data.data]);
        
        // Show confetti on partner's message
        if (data.data.sender !== username) {
          triggerHeartAnimation();
        }
      } else if (data.type === 'typing') {
        if (data.data.username !== username) {
          setPartnerTyping(data.data.isTyping);
        }
      } else if (data.type === 'reaction') {
        // Update message reactions
        setMessages(prev => prev.map(msg => 
          msg.id === data.data.message_id 
            ? { ...msg, reactions: data.data.reactions }
            : msg
        ));
      } else if (data.type === 'game_result') {
        toast.success(`Game finished! Winner: ${data.data.winner || 'Draw'}`);
      } else if (data.type === 'new_poll') {
        toast.info('New poll created!');
      } else if (data.type === 'user_connected') {
        toast.success(`${data.data.username} joined! 💕`);
      } else if (data.type === 'user_disconnected') {
        toast.error(`${data.data.username} left`);
      }
    };

    websocket.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    websocket.onclose = () => {
      console.log('WebSocket disconnected');
    };

    return () => {
      websocket.close();
    };
  }, [username]);

  // Heart animation on new message
  const triggerHeartAnimation = () => {
    // Confetti effect
    confetti({
      particleCount: 30,
      spread: 60,
      origin: { y: 0.8 },
      colors: ['#d946ef', '#ec4899', '#f472b6', '#8b5cf6']
    });

    // Floating heart
    const heart = document.createElement('div');
    heart.className = 'floating-heart';
    heart.textContent = '❤️';
    heart.style.left = `${Math.random() * window.innerWidth}px`;
    heart.style.bottom = '20px';
    document.body.appendChild(heart);

    setTimeout(() => {
      heart.remove();
    }, 2000);
  };

  // Send message
  const sendMessage = (text, type = 'text', mediaUrl = null) => {
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      toast.error('Not connected to server');
      return;
    }

    ws.send(JSON.stringify({
      type: 'message',
      text: text,
      message_type: type,
      media_url: mediaUrl
    }));

    triggerHeartAnimation();
  };

  // Typing indicator
  const handleTyping = (typing) => {
    if (!ws || ws.readyState !== WebSocket.OPEN) return;

    ws.send(JSON.stringify({
      type: 'typing',
      isTyping: typing
    }));
  };

  // React to message
  const handleReaction = async (messageId, emoji) => {
    try {
      await axios.post(`${API}/messages/${messageId}/react?emoji=${emoji}&username=${username}`);
    } catch (error) {
      console.error('Failed to react:', error);
    }
  };

  // Photo share handler
  const handlePhotoShared = (photoUrl) => {
    sendMessage(`Shared a photo 📸`, 'photo', photoUrl);
    setShowPhotoModal(false);
  };

  // Sticker handler
  const handleStickerSent = (stickerEmoji) => {
    sendMessage(stickerEmoji, 'sticker');
    setShowStickerModal(false);
  };

  return (
    <div className="min-h-screen flex flex-col max-w-md mx-auto bg-pink-50 relative overflow-hidden shadow-2xl">
      {/* Background texture overlay */}
      <div 
        className="fixed inset-0 opacity-5 pointer-events-none z-0"
        style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1726987269659-e601f4022903?crop=entropy&cs=srgb&fm=jpg&q=85)',
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      />

      {/* Header with Anniversary */}
      <div className="sticky top-0 z-40 bg-white/90 backdrop-blur-lg border-b border-pink-100 shadow-sm">
        <Anniversary startDate="2024-10-05" />
        
        {/* Top actions bar */}
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{username === 'potato' ? '🥔' : '🍅'}</span>
            <div>
              <p className="font-semibold text-gray-800">{username}</p>
              <p className="text-xs text-gray-500">Chatting with {partnerName}</p>
            </div>
          </div>

          <button
            onClick={onLogout}
            data-testid="logout-btn"
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <LogOut className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Chat messages */}
      <div 
        ref={chatContainerRef}
        className="flex-1 overflow-y-auto p-4 space-y-3 relative z-10"
        data-testid="chat-messages-container"
      >
        <AnimatePresence>
          {messages.map((message, index) => (
            <MessageBubble
              key={message.id || index}
              message={message}
              isOwn={message.sender === username}
              username={username}
              onReact={handleReaction}
            />
          ))}
        </AnimatePresence>

        {partnerTyping && <TypingIndicator username={partnerName} />}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Quick actions bar */}
      <div className="px-4 py-2 bg-white/80 backdrop-blur-sm border-t border-pink-100 flex gap-2 overflow-x-auto z-30">
        <button
          onClick={() => setShowGameMenu(!showGameMenu)}
          data-testid="games-btn"
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full text-sm font-medium hover:shadow-lg transition-all whitespace-nowrap"
        >
          <Gamepad2 className="w-4 h-4" />
          Games
        </button>
        
        <button
          onClick={() => setShowPollModal(true)}
          data-testid="poll-btn"
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-full text-sm font-medium hover:shadow-lg transition-all whitespace-nowrap"
        >
          <BarChart3 className="w-4 h-4" />
          Poll
        </button>

        <button
          onClick={() => setShowPhotoModal(true)}
          data-testid="photo-btn"
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-full text-sm font-medium hover:shadow-lg transition-all whitespace-nowrap"
        >
          <ImageIcon className="w-4 h-4" />
          Photo
        </button>

        <button
          onClick={() => setShowStickerModal(true)}
          data-testid="sticker-btn"
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-full text-sm font-medium hover:shadow-lg transition-all whitespace-nowrap"
        >
          <Sticker className="w-4 h-4" />
          Sticker
        </button>
      </div>

      {/* Message input */}
      <MessageInput 
        onSendMessage={sendMessage} 
        onTyping={handleTyping}
      />

      {/* Game menu modal */}
      {showGameMenu && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowGameMenu(false)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-white rounded-3xl p-6 max-w-sm w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-2xl font-bold text-center mb-6 gradient-text">Choose a Game</h2>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => {
                  setActiveGame('tictactoe');
                  setShowGameMenu(false);
                }}
                data-testid="tictactoe-game-btn"
                className="aspect-square rounded-2xl bg-gradient-to-br from-purple-400 to-pink-400 flex flex-col items-center justify-center gap-2 hover:scale-105 transition-transform text-white font-semibold shadow-lg"
              >
                <span className="text-4xl">⭕</span>
                <span>Tic Tac Toe</span>
              </button>

              <button
                onClick={() => {
                  setActiveGame('rps');
                  setShowGameMenu(false);
                }}
                data-testid="rps-game-btn"
                className="aspect-square rounded-2xl bg-gradient-to-br from-blue-400 to-cyan-400 flex flex-col items-center justify-center gap-2 hover:scale-105 transition-transform text-white font-semibold shadow-lg"
              >
                <span className="text-4xl">✊</span>
                <span>Rock Paper Scissors</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Active game modal */}
      {activeGame === 'tictactoe' && (
        <TicTacToe
          username={username}
          ws={ws}
          onClose={() => setActiveGame(null)}
        />
      )}

      {activeGame === 'rps' && (
        <RockPaperScissors
          username={username}
          ws={ws}
          onClose={() => setActiveGame(null)}
        />
      )}

      {/* Poll modal */}
      {showPollModal && (
        <Poll
          username={username}
          ws={ws}
          onClose={() => setShowPollModal(false)}
        />
      )}

      {/* Photo modal */}
      {showPhotoModal && (
        <PhotoShare
          username={username}
          onPhotoShared={handlePhotoShared}
          onClose={() => setShowPhotoModal(false)}
        />
      )}

      {/* Sticker modal */}
      {showStickerModal && (
        <StickerPicker
          onStickerSelect={handleStickerSent}
          onClose={() => setShowStickerModal(false)}
        />
      )}
    </div>
  );
};

export default ChatWindow;
