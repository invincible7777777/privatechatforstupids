import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { toast } from 'sonner';

const TicTacToe = ({ username, ws, onClose }) => {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true);
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState(null);
  const playerSymbol = username === 'potato' ? 'X' : 'O';

  useEffect(() => {
    if (!ws) return;

    const handleMessage = (event) => {
      const data = JSON.parse(event.data);
      
      if (data.type === 'game_state' && data.data.game === 'tictactoe') {
        setBoard(data.data.board);
        setIsXNext(data.data.isXNext);
        checkWinner(data.data.board);
      }
    };

    ws.addEventListener('message', handleMessage);
    return () => ws.removeEventListener('message', handleMessage);
  }, [ws, checkWinner]);

  const checkWinner = useCallback((squares) => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
      [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
      [0, 4, 8], [2, 4, 6] // diagonals
    ];

    for (let line of lines) {
      const [a, b, c] = line;
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        setGameOver(true);
        setWinner(squares[a]);
        saveGameResult(squares[a]);
        return;
      }
    }

    if (squares.every(square => square !== null)) {
      setGameOver(true);
      setWinner('draw');
      saveGameResult(null);
    }
  }, []);

  const saveGameResult = (winnerSymbol) => {
    if (!ws || ws.readyState !== WebSocket.OPEN) return;

    const winnerName = winnerSymbol === 'X' ? 'potato' : winnerSymbol === 'O' ? 'tomato' : null;

    ws.send(JSON.stringify({
      type: 'game_result',
      game_type: 'tictactoe',
      players: ['potato', 'tomato'],
      winner: winnerName,
      state: { board, winner: winnerSymbol }
    }));
  };

  const handleClick = (index) => {
    if (board[index] || gameOver) return;
    
    const currentSymbol = isXNext ? 'X' : 'O';
    if (currentSymbol !== playerSymbol) {
      toast.error('Not your turn!');
      return;
    }

    const newBoard = [...board];
    newBoard[index] = currentSymbol;
    setBoard(newBoard);
    setIsXNext(!isXNext);
    checkWinner(newBoard);

    // Broadcast move
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({
        type: 'game_state',
        game: 'tictactoe',
        data: {
          board: newBoard,
          isXNext: !isXNext
        }
      }));
    }
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setIsXNext(true);
    setGameOver(false);
    setWinner(null);

    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({
        type: 'game_state',
        game: 'tictactoe',
        data: {
          board: Array(9).fill(null),
          isXNext: true
        }
      }));
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        data-testid="tictactoe-modal"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold gradient-text">Tic Tac Toe</h2>
          <button
            onClick={onClose}
            data-testid="close-game-btn"
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Game status */}
        <div className="text-center mb-4">
          {gameOver ? (
            <p className="text-lg font-semibold text-purple-600">
              {winner === 'draw' ? "It's a Draw! 🤝" : `${winner === playerSymbol ? 'You' : 'Partner'} Won! 🏆`}
            </p>
          ) : (
            <p className="text-base text-gray-600">
              {isXNext ? '🥔 Potato' : '🍅 Tomato'}'s turn ({isXNext ? 'X' : 'O'})
            </p>
          )}
          <p className="text-sm text-gray-500 mt-1">
            You are: {playerSymbol}
          </p>
        </div>

        {/* Game board */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          {board.map((cell, index) => (
            <button
              key={index}
              onClick={() => handleClick(index)}
              data-testid={`tictactoe-cell-${index}`}
              className="aspect-square bg-gradient-to-br from-pink-100 to-purple-100 rounded-xl text-4xl font-bold hover:shadow-lg transition-all disabled:cursor-not-allowed flex items-center justify-center"
              disabled={cell !== null || gameOver}
            >
              {cell && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className={cell === 'X' ? 'text-fuchsia-600' : 'text-purple-600'}
                >
                  {cell}
                </motion.span>
              )}
            </button>
          ))}
        </div>

        {/* Reset button */}
        {gameOver && (
          <button
            onClick={resetGame}
            data-testid="reset-game-btn"
            className="w-full py-3 bg-gradient-to-r from-fuchsia-500 to-pink-500 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
          >
            Play Again
          </button>
        )}
      </motion.div>
    </div>
  );
};

export default TicTacToe;
