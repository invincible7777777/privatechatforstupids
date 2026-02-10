import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Send, Smile } from 'lucide-react';
import data from '@emoji-mart/data';
import Picker from '@emoji-mart/react';

const MessageInput = ({ onSendMessage, onTyping }) => {
  const [message, setMessage] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const typingTimeout = useRef(null);

  const handleChange = (e) => {
    setMessage(e.target.value);

    // Notify typing
    onTyping(true);

    // Clear previous timeout
    if (typingTimeout.current) {
      clearTimeout(typingTimeout.current);
    }

    // Stop typing after 1 second of inactivity
    typingTimeout.current = setTimeout(() => {
      onTyping(false);
    }, 1000);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (message.trim()) {
      onSendMessage(message.trim());
      setMessage('');
      onTyping(false);
      
      if (typingTimeout.current) {
        clearTimeout(typingTimeout.current);
      }
    }
  };

  const handleEmojiSelect = (emoji) => {
    setMessage(prev => prev + emoji.native);
    setShowEmojiPicker(false);
  };

  return (
    <div className="sticky bottom-0 z-50">
      {/* Emoji picker */}
      {showEmojiPicker && (
        <div className="absolute bottom-full left-0 right-0 flex justify-center pb-2">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
          >
            <Picker 
              data={data} 
              onEmojiSelect={handleEmojiSelect}
              theme="light"
              previewPosition="none"
            />
          </motion.div>
        </div>
      )}

      {/* Input form */}
      <form 
        onSubmit={handleSubmit}
        className="flex items-center gap-2 p-4 bg-white/95 backdrop-blur-lg border-t border-pink-100"
      >
        {/* Emoji button */}
        <button
          type="button"
          onClick={() => setShowEmojiPicker(!showEmojiPicker)}
          data-testid="emoji-picker-btn"
          className="p-2 hover:bg-gray-100 rounded-full transition-colors flex-shrink-0"
        >
          <Smile className="w-6 h-6 text-gray-600" />
        </button>

        {/* Text input */}
        <input
          type="text"
          value={message}
          onChange={handleChange}
          placeholder="Type a message..."
          data-testid="message-input"
          className="flex-1 px-4 py-3 bg-gray-100 rounded-full focus:outline-none focus:ring-2 focus:ring-fuchsia-400 transition-all"
        />

        {/* Send button */}
        <button
          type="submit"
          disabled={!message.trim()}
          data-testid="send-message-btn"
          className="p-3 bg-gradient-to-r from-fuchsia-500 to-pink-500 text-white rounded-full hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all flex-shrink-0"
        >
          <Send className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
};

export default MessageInput;
