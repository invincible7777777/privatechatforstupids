import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { Heart, Smile, Flame } from 'lucide-react';

const MessageBubble = ({ message, isOwn, username, onReact }) => {
  const reactions = message.reactions || {};
  const reactionEmojis = { '❤️': Heart, '😘': Smile, '🔥': Flame };

  const handleReact = (emoji) => {
    onReact(message.id, emoji);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className={`flex ${isOwn ? 'justify-end' : 'justify-start'} group`}
      data-testid={`message-bubble-${isOwn ? 'own' : 'partner'}`}
    >
      <div className="max-w-[80%] space-y-1">
        {/* Sender name (only for partner's messages) */}
        {!isOwn && message.sender !== 'system' && (
          <p className="text-xs text-gray-500 ml-3">
            {message.sender === 'potato' ? '🥔' : '🍅'} {message.sender}
          </p>
        )}

        {/* Message bubble */}
        <div
          className={`
            rounded-2xl p-3 shadow-sm relative
            ${isOwn 
              ? 'bg-gradient-to-br from-fuchsia-500 to-pink-500 text-white rounded-br-none' 
              : message.sender === 'system'
              ? 'bg-gradient-to-r from-purple-100 to-pink-100 text-purple-900 text-center'
              : 'bg-white text-slate-900 border border-slate-100 rounded-bl-none'
            }
          `}
        >
          {/* Message content based on type */}
          {message.type === 'photo' && message.media_url && (
            <div className="mb-2">
              <img 
                src={`${process.env.REACT_APP_BACKEND_URL}${message.media_url}`} 
                alt="Shared" 
                className="rounded-lg max-w-full h-auto"
              />
            </div>
          )}

          {message.type === 'sticker' ? (
            <p className="text-6xl text-center py-2">{message.text}</p>
          ) : (
            <p className="text-base leading-relaxed break-words">{message.text}</p>
          )}

          {/* Timestamp */}
          <p className={`text-xs mt-1 ${isOwn ? 'text-pink-100' : 'text-gray-400'}`}>
            {format(new Date(message.timestamp), 'HH:mm')}
          </p>
        </div>

        {/* Reaction buttons (show on hover, hide for system messages) */}
        {message.sender !== 'system' && (
          <div className="flex gap-1 ml-3 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => handleReact('❤️')}
              data-testid="react-heart-btn"
              className="text-xs bg-white border border-gray-200 rounded-full px-2 py-1 hover:bg-pink-50 transition-colors"
            >
              ❤️
            </button>
            <button
              onClick={() => handleReact('😘')}
              data-testid="react-kiss-btn"
              className="text-xs bg-white border border-gray-200 rounded-full px-2 py-1 hover:bg-pink-50 transition-colors"
            >
              😘
            </button>
            <button
              onClick={() => handleReact('🔥')}
              data-testid="react-fire-btn"
              className="text-xs bg-white border border-gray-200 rounded-full px-2 py-1 hover:bg-pink-50 transition-colors"
            >
              🔥
            </button>
          </div>
        )}

        {/* Display reactions */}
        {Object.keys(reactions).length > 0 && (
          <div className="flex gap-1 ml-3 flex-wrap">
            {Object.entries(reactions).map(([emoji, users]) => (
              users.length > 0 && (
                <div
                  key={emoji}
                  className="text-xs bg-white border border-gray-200 rounded-full px-2 py-1 flex items-center gap-1"
                >
                  <span>{emoji}</span>
                  <span className="text-gray-600">{users.length}</span>
                </div>
              )
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default MessageBubble;
