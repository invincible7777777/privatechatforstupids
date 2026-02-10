import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { toast } from 'sonner';

const choices = [
  { name: 'Rock', emoji: '🪨', value: 'rock' },
  { name: 'Paper', emoji: '📄', value: 'paper' },
  { name: 'Scissors', emoji: '✂️', value: 'scissors' }
];

const RockPaperScissors = ({ username, ws, onClose }) => {
  const [playerChoice, setPlayerChoice] = useState(null);
  const [partnerChoice, setPartnerChoice] = useState(null);
  const [result, setResult] = useState(null);
  const [waiting, setWaiting] = useState(false);

  const determineWinner = useCallback((player, partner) => {
    if (player === partner) {
      setResult('draw');
      saveGameResult(null);
      return;
    }

    const winConditions = {
      rock: 'scissors',
      paper: 'rock',
      scissors: 'paper'
    };

    if (winConditions[player] === partner) {
      setResult('win');
      saveGameResult(username);
    } else {
      setResult('lose');
      const partnerName = username === 'potato' ? 'tomato' : 'potato';
      saveGameResult(partnerName);
    }
  }, [username]);

  const saveGameResult = (winner) => {
    if (!ws || ws.readyState !== WebSocket.OPEN) return;

    ws.send(JSON.stringify({
      type: 'game_result',
      game_type: 'rps',
      players: ['potato', 'tomato'],
      winner: winner,
      state: { playerChoice, partnerChoice, result }
    }));
  };

  useEffect(() => {
    if (!ws) return;

    const handleMessage = (event) => {
      const data = JSON.parse(event.data);
      
      if (data.type === 'game_state' && data.data.game === 'rps') {
        if (data.data.player !== username) {
          setPartnerChoice(data.data.choice);
          
          // If both have chosen, determine winner
          if (playerChoice) {
            determineWinner(playerChoice, data.data.choice);
          }
        }
      }
    };

    ws.addEventListener('message', handleMessage);
    return () => ws.removeEventListener('message', handleMessage);
  }, [ws, playerChoice, username, determineWinner]);

  const handleChoice = (choice) => {
    setPlayerChoice(choice);
    setWaiting(true);
    toast.info('Waiting for partner...');

    // Broadcast choice
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({
        type: 'game_state',
        game: 'rps',
        data: {
          player: username,
          choice: choice
        }
      }));
    }
  };

  const resetGame = () => {
    setPlayerChoice(null);
    setPartnerChoice(null);
    setResult(null);
    setWaiting(false);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        data-testid="rps-modal"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold gradient-text">Rock Paper Scissors</h2>
          <button
            onClick={onClose}
            data-testid="close-rps-btn"
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Game status */}
        {result ? (
          <div className="text-center mb-6">
            <motion.p
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="text-2xl font-bold mb-4"
            >
              {result === 'draw' && "🤝 It's a Draw!"}
              {result === 'win' && "🏆 You Won!"}
              {result === 'lose' && "😢 Partner Won!"}
            </motion.p>
            <div className="flex justify-center gap-4 mb-4">
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-1">You</p>
                <div className="text-5xl">
                  {choices.find(c => c.value === playerChoice)?.emoji}
                </div>
              </div>
              <div className="flex items-center text-3xl">VS</div>
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-1">Partner</p>
                <div className="text-5xl">
                  {choices.find(c => c.value === partnerChoice)?.emoji}
                </div>
              </div>
            </div>
            <button
              onClick={resetGame}
              data-testid="rps-play-again-btn"
              className="w-full py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
            >
              Play Again
            </button>
          </div>
        ) : waiting ? (
          <div className="text-center py-8">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              className="text-6xl mb-4 inline-block"
            >
              ⏳
            </motion.div>
            <p className="text-lg font-semibold text-gray-600">Waiting for partner...</p>
            <p className="text-sm text-gray-500 mt-2">
              You chose: {choices.find(c => c.value === playerChoice)?.emoji}
            </p>
          </div>
        ) : (
          <div>
            <p className="text-center text-gray-600 mb-4">Choose your move:</p>
            <div className="grid grid-cols-3 gap-3">
              {choices.map((choice) => (
                <button
                  key={choice.value}
                  onClick={() => handleChoice(choice.value)}
                  data-testid={`rps-choice-${choice.value}`}
                  className="aspect-square bg-gradient-to-br from-blue-100 to-cyan-100 rounded-2xl hover:scale-105 transition-transform flex flex-col items-center justify-center gap-2 hover:shadow-lg"
                >
                  <span className="text-4xl">{choice.emoji}</span>
                  <span className="text-sm font-semibold text-gray-700">{choice.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default RockPaperScissors;
