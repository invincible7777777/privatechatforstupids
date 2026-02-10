import { useState } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { toast } from 'sonner';
import { Heart } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const LoginPage = ({ onLogin }) => {
  const [loading, setLoading] = useState(false);

  const handleLogin = async (username) => {
    setLoading(true);
    try {
      const response = await axios.post(`${API}/auth/login`, {
        username: username,
        password: '1'
      });

      if (response.data.success) {
        toast.success(`Welcome ${username === 'potato' ? '🥔' : '🍅'}!`);
        onLogin(response.data.username, response.data.token);
      }
    } catch (error) {
      toast.error('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-pink-100 via-purple-100 to-fuchsia-100"></div>
      
      {/* Floating hearts background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-pink-300 opacity-20"
            initial={{ y: '100vh', x: Math.random() * window.innerWidth }}
            animate={{ 
              y: '-100px',
              x: Math.random() * window.innerWidth
            }}
            transition={{
              duration: 10 + Math.random() * 10,
              repeat: Infinity,
              delay: Math.random() * 5
            }}
            style={{
              fontSize: `${20 + Math.random() * 30}px`,
              left: `${Math.random() * 100}%`
            }}
          >
            ❤️
          </motion.div>
        ))}
      </div>

      {/* Login card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="bg-white/90 backdrop-blur-lg rounded-3xl shadow-2xl p-8 border border-white/50">
          {/* Heart icon */}
          <motion.div
            className="flex justify-center mb-6"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Heart className="w-16 h-16 text-fuchsia-500 fill-fuchsia-500" />
          </motion.div>

          {/* Title */}
          <h1 className="text-4xl font-extrabold text-center mb-2 gradient-text">
            Potato & Tomato
          </h1>
          <p className="text-center text-gray-600 mb-8">Our Private Love Space 💕</p>

          {/* Who are you? */}
          <h2 className="text-xl font-semibold text-center mb-6 text-gray-700">
            Who are you?
          </h2>

          {/* User selection buttons */}
          <div className="space-y-4">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleLogin('potato')}
              disabled={loading}
              data-testid="potato-login-btn"
              className="w-full py-4 px-6 bg-gradient-to-r from-yellow-400 to-amber-500 text-white rounded-2xl font-bold text-lg shadow-lg hover:shadow-xl disabled:opacity-50 transition-all flex items-center justify-center gap-3"
            >
              <span className="text-3xl">🥔</span>
              <span>Potato</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleLogin('tomato')}
              disabled={loading}
              data-testid="tomato-login-btn"
              className="w-full py-4 px-6 bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-2xl font-bold text-lg shadow-lg hover:shadow-xl disabled:opacity-50 transition-all flex items-center justify-center gap-3"
            >
              <span className="text-3xl">🍅</span>
              <span>Tomato</span>
            </motion.button>
          </div>

          {/* Footer note */}
          <p className="text-center text-sm text-gray-500 mt-8">
            Made with ❤️ for us
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;
