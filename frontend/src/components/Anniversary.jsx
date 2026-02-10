import { motion } from 'framer-motion';
import { differenceInDays } from 'date-fns';
import { Heart, Calendar } from 'lucide-react';

const Anniversary = ({ startDate }) => {
  const start = new Date(startDate);
  const now = new Date();
  const daysTogether = differenceInDays(now, start);

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center py-4 bg-gradient-to-r from-pink-50 to-purple-50 backdrop-blur-sm border-b border-pink-100"
      data-testid="anniversary-counter"
    >
      <div className="flex items-center justify-center gap-2 mb-1">
        <Heart className="w-5 h-5 text-fuchsia-500 fill-fuchsia-500" />
        <Calendar className="w-5 h-5 text-purple-500" />
      </div>
      <p className="text-2xl font-bold gradient-text">
        {daysTogether} Days
      </p>
      <p className="text-sm text-gray-600">
        Together since October 5, 2024 💕
      </p>
    </motion.div>
  );
};

export default Anniversary;
