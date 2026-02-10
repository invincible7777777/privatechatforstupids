import { motion } from 'framer-motion';
import { X } from 'lucide-react';

const stickers = [
  '💕', '💖', '💗', '💘', '💙', '💚', '💛', '🧡', '💜', '💝',
  '❤️', '💔', '❣️', '💓', '💞', '💟', '♥️', '💋', '😘', '😍',
  '😋', '🥰', '😊', '☺️', '😁', '😄', '😂', '🤣', '😉', '😇',
  '👋', '🤝', '🙏', '👏', '👍', '👎', '✌️', '✊', '👊', '🤜',
  '🌹', '🌷', '🌸', '🌺', '🌻', '🌼', '🌿', '☘️', '🍀', '🍁',
  '🎁', '🎈', '🎉', '🎊', '🎎', '🎏', '🎀', '🎪', '✨', '🎆',
  '🌟', '⭐', '💫', '✨', '🔥', '💥', '💦', '💨', '☁️', '⛅',
  '🌈', '☀️', '🌙', '🌚', '🌝', '🌞', '🌜', '🌛', '🌍', '🌎'
];

const StickerPicker = ({ onStickerSelect, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-white rounded-3xl p-6 max-w-md w-full max-h-[80vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        data-testid="sticker-picker-modal"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold gradient-text">Choose Sticker</h2>
          <button
            onClick={onClose}
            data-testid="close-sticker-modal-btn"
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sticker grid */}
        <div className="grid grid-cols-6 gap-2">
          {stickers.map((sticker, index) => (
            <button
              key={index}
              onClick={() => onStickerSelect(sticker)}
              data-testid={`sticker-${index}`}
              className="aspect-square bg-gradient-to-br from-pink-50 to-purple-50 rounded-xl text-3xl hover:scale-110 hover:shadow-lg transition-all flex items-center justify-center"
            >
              {sticker}
            </button>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default StickerPicker;
