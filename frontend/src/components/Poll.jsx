import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, BarChart3 } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Poll = ({ username, ws, onClose }) => {
  const [mode, setMode] = useState('list'); // 'list', 'create', 'view'
  const [polls, setPolls] = useState([]);
  const [selectedPoll, setSelectedPoll] = useState(null);
  const [newPollQuestion, setNewPollQuestion] = useState('');
  const [newPollOptions, setNewPollOptions] = useState(['', '']);

  useEffect(() => {
    loadPolls();
  }, []);

  useEffect(() => {
    if (!ws) return;

    const handleMessage = (event) => {
      const data = JSON.parse(event.data);
      
      if (data.type === 'new_poll') {
        setPolls(prev => [data.data, ...prev]);
      } else if (data.type === 'poll_update') {
        setPolls(prev => prev.map(poll => 
          poll.id === data.data.poll_id
            ? { ...poll, votes: data.data.votes }
            : poll
        ));
        
        if (selectedPoll?.id === data.data.poll_id) {
          setSelectedPoll(prev => ({ ...prev, votes: data.data.votes }));
        }
      }
    };

    ws.addEventListener('message', handleMessage);
    return () => ws.removeEventListener('message', handleMessage);
  }, [ws, selectedPoll]);

  const loadPolls = async () => {
    try {
      const response = await axios.get(`${API}/polls`);
      setPolls(response.data);
    } catch (error) {
      console.error('Failed to load polls:', error);
    }
  };

  const handleCreatePoll = () => {
    if (!newPollQuestion.trim()) {
      toast.error('Please enter a question');
      return;
    }

    const validOptions = newPollOptions.filter(opt => opt.trim());
    if (validOptions.length < 2) {
      toast.error('Please enter at least 2 options');
      return;
    }

    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({
        type: 'poll_create',
        question: newPollQuestion,
        options: validOptions
      }));

      toast.success('Poll created!');
      setNewPollQuestion('');
      setNewPollOptions(['', '']);
      setMode('list');
    }
  };

  const handleVote = async (pollId, option) => {
    try {
      await axios.post(`${API}/polls/${pollId}/vote?option=${encodeURIComponent(option)}&username=${username}`);
      toast.success('Vote recorded!');
    } catch (error) {
      toast.error('Failed to vote');
    }
  };

  const addOption = () => {
    setNewPollOptions([...newPollOptions, '']);
  };

  const updateOption = (index, value) => {
    const updated = [...newPollOptions];
    updated[index] = value;
    setNewPollOptions(updated);
  };

  const removeOption = (index) => {
    if (newPollOptions.length > 2) {
      setNewPollOptions(newPollOptions.filter((_, i) => i !== index));
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-white rounded-3xl p-6 max-w-md w-full max-h-[80vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        data-testid="poll-modal"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold gradient-text flex items-center gap-2">
            <BarChart3 className="w-6 h-6" />
            Polls
          </h2>
          <button
            onClick={onClose}
            data-testid="close-poll-btn"
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* List mode */}
        {mode === 'list' && (
          <div className="space-y-4">
            <button
              onClick={() => setMode('create')}
              data-testid="create-poll-btn"
              className="w-full py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
            >
              + Create New Poll
            </button>

            {polls.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No polls yet. Create one!</p>
            ) : (
              <div className="space-y-3">
                {polls.map((poll) => (
                  <button
                    key={poll.id}
                    onClick={() => {
                      setSelectedPoll(poll);
                      setMode('view');
                    }}
                    data-testid={`poll-item-${poll.id}`}
                    className="w-full p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl text-left hover:shadow-md transition-all"
                  >
                    <p className="font-semibold text-gray-800 mb-1">{poll.question}</p>
                    <p className="text-sm text-gray-500">
                      {Object.keys(poll.votes || {}).length} vote(s)
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Create mode */}
        {mode === 'create' && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Question
              </label>
              <input
                type="text"
                value={newPollQuestion}
                onChange={(e) => setNewPollQuestion(e.target.value)}
                placeholder="What's your favorite...?"
                data-testid="poll-question-input"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Options
              </label>
              {newPollOptions.map((option, index) => (
                <div key={index} className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={option}
                    onChange={(e) => updateOption(index, e.target.value)}
                    placeholder={`Option ${index + 1}`}
                    data-testid={`poll-option-input-${index}`}
                    className="flex-1 px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                  {newPollOptions.length > 2 && (
                    <button
                      onClick={() => removeOption(index)}
                      className="px-3 py-2 bg-red-100 text-red-600 rounded-xl hover:bg-red-200 transition-colors"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
              <button
                onClick={addOption}
                data-testid="add-poll-option-btn"
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                + Add Option
              </button>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setMode('list')}
                className="flex-1 py-3 bg-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreatePoll}
                data-testid="submit-poll-btn"
                className="flex-1 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
              >
                Create
              </button>
            </div>
          </div>
        )}

        {/* View mode */}
        {mode === 'view' && selectedPoll && (
          <div className="space-y-4">
            <button
              onClick={() => {
                setMode('list');
                setSelectedPoll(null);
              }}
              className="text-sm text-gray-600 hover:text-gray-800"
            >
              ← Back to polls
            </button>

            <h3 className="text-xl font-bold text-gray-800 mb-4">{selectedPoll.question}</h3>

            <div className="space-y-2">
              {selectedPoll.options.map((option, index) => {
                const votes = Object.values(selectedPoll.votes || {}).filter(v => v === option).length;
                const totalVotes = Object.keys(selectedPoll.votes || {}).length;
                const percentage = totalVotes > 0 ? (votes / totalVotes * 100).toFixed(0) : 0;
                const hasVoted = selectedPoll.votes?.[username] === option;

                return (
                  <button
                    key={index}
                    onClick={() => handleVote(selectedPoll.id, option)}
                    disabled={selectedPoll.votes?.[username]}
                    data-testid={`poll-option-${index}`}
                    className={`w-full p-4 rounded-xl text-left relative overflow-hidden transition-all ${
                      hasVoted
                        ? 'bg-gradient-to-r from-fuchsia-100 to-pink-100 border-2 border-fuchsia-400'
                        : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                    } disabled:cursor-not-allowed`}
                  >
                    <div
                      className="absolute inset-0 bg-gradient-to-r from-purple-200/30 to-pink-200/30 transition-all"
                      style={{ width: `${percentage}%` }}
                    />
                    <div className="relative flex items-center justify-between">
                      <span className="font-medium text-gray-800">{option}</span>
                      <span className="text-sm font-semibold text-gray-600">
                        {votes} ({percentage}%)
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <p className="text-sm text-gray-500 text-center">
              Total votes: {Object.keys(selectedPoll.votes || {}).length}
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default Poll;
