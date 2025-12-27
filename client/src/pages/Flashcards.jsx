import React, { useState } from 'react';
import { useStorage } from '../context/StorageContext';
import { Plus, Layers, Trash2, ChevronLeft, Edit2 } from 'lucide-react';
import { motion } from 'framer-motion';

const Flashcards = () => {
  const { flashcardDecks, addDeck, updateDeck, deleteDeck, incrementCardsReviewed } = useStorage();
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Creation State
  const [title, setTitle] = useState('');
  const [cards, setCards] = useState([
    { id: 1, front: '', back: '' }
  ]);

  // Study State
  const [studyDeck, setStudyDeck] = useState(null);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // --- Creation Logic ---
  const handleStartEdit = (deck, e) => {
    e.stopPropagation();
    setEditingId(deck.id);
    setTitle(deck.title);
    setCards(deck.cards.map(c => ({ ...c })));
    setIsCreating(true);
  };

  const handleAddCard = () => {
    setCards([...cards, { id: Date.now(), front: '', back: '' }]);
  };

  const handleCardChange = (index, field, value) => {
    const newCards = [...cards];
    newCards[index][field] = value;
    setCards(newCards);
  };

  const handleRemoveCard = (index) => {
    if (cards.length > 1) {
      setCards(cards.filter((_, i) => i !== index));
    }
  };

  const handleSaveDeck = () => {
    if (!title.trim()) return alert("Please enter a title");
    if (cards.some(c => !c.front.trim() || !c.back.trim())) {
      return alert("Please fill out all cards");
    }

    if (editingId) {
        updateDeck(editingId, { title, cards });
    } else {
        addDeck({ title, cards });
    }

    handleCancel();
  };

  const handleCancel = () => {
    setIsCreating(false);
    setEditingId(null);
    setTitle('');
    setCards([{ id: 1, front: '', back: '' }]);
  };

  // --- Study Logic ---
  const startStudying = (deck) => {
    setStudyDeck(deck);
    setCurrentCardIndex(0);
    setIsFlipped(false);
    setIsCreating(false); // Close creation if open
  };

  const nextCard = () => {
    incrementCardsReviewed(1);
    setIsFlipped(false);
    if (currentCardIndex < studyDeck.cards.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1);
    } else {
      // Completed loop, maybe shuffle or just loop back
      setCurrentCardIndex(0); // Simple loop for now
    }
  };

  const prevCard = () => {
    setIsFlipped(false);
    if (currentCardIndex > 0) {
      setCurrentCardIndex(currentCardIndex - 1);
    }
  };

  if (studyDeck) {
    const currentCard = studyDeck.cards[currentCardIndex];
    // const progress = Math.round(((currentCardIndex + 1) / studyDeck.cards.length) * 100);

    return (
      <div className="max-w-2xl mx-auto py-6">
        <button onClick={() => setStudyDeck(null)} className="mb-6 text-slate-500 hover:text-slate-800 flex items-center">
            <ChevronLeft size={20} className="mr-1" /> Back to Decks
        </button>

        <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-slate-800">{studyDeck.title}</h2>
            <div className="text-sm font-medium text-slate-500">
                {currentCardIndex + 1} / {studyDeck.cards.length}
            </div>
        </div>

        <div className="relative h-64 md:h-80 perspective-1000 group cursor-pointer" onClick={() => setIsFlipped(!isFlipped)}>
            <motion.div
                initial={false}
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ duration: 0.6, type: "spring", stiffness: 260, damping: 20 }}
                className="w-full h-full relative preserve-3d"
                style={{ transformStyle: 'preserve-3d' }}
            >
                {/* Front */}
                <div className="absolute inset-0 backface-hidden bg-white p-8 rounded-3xl shadow-md border border-slate-100 flex items-center justify-center text-center">
                    <h3 className="text-2xl font-medium text-slate-800">{currentCard.front}</h3>
                    <span className="absolute bottom-4 text-xs text-slate-400 uppercase tracking-widest">Front</span>
                </div>

                {/* Back */}
                <div
                    className="absolute inset-0 backface-hidden bg-violet-50 p-8 rounded-3xl shadow-md border border-violet-100 flex items-center justify-center text-center"
                    style={{ transform: 'rotateY(180deg)' }}
                >
                    <h3 className="text-2xl font-medium text-violet-900">{currentCard.back}</h3>
                    <span className="absolute bottom-4 text-xs text-violet-400 uppercase tracking-widest">Back</span>
                </div>
            </motion.div>
        </div>

        <p className="text-center text-slate-400 text-sm mt-4 mb-8">Click card to flip</p>

        <div className="flex justify-center items-center space-x-6">
            <button
                onClick={(e) => { e.stopPropagation(); prevCard(); }}
                disabled={currentCardIndex === 0}
                className="p-3 rounded-full bg-white shadow-sm border border-slate-200 text-slate-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50"
            >
                <ChevronLeft size={24} />
            </button>

            <button
                onClick={(e) => { e.stopPropagation(); nextCard(); }}
                className="bg-violet-600 hover:bg-violet-700 text-white px-8 py-3 rounded-xl font-medium shadow-md shadow-violet-200 transition-colors"
            >
                {currentCardIndex === studyDeck.cards.length - 1 ? 'Start Over' : 'Next Card'}
            </button>
        </div>
      </div>
    );
  }

  if (isCreating) {
    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-800">{editingId ? 'Edit Flashcard Deck' : 'Create Flashcard Deck'}</h2>
                <button onClick={handleCancel} className="text-slate-500 hover:text-slate-700">Cancel</button>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <input
                type="text"
                placeholder="Deck Title (e.g., Biology Terms)"
                className="w-full text-lg font-semibold border-b border-slate-200 py-2 focus:outline-none focus:border-violet-500 bg-transparent"
                value={title}
                onChange={e => setTitle(e.target.value)}
              />
            </div>

            <div className="space-y-4">
              {cards.map((c, index) => (
                <div key={c.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative grid grid-cols-1 md:grid-cols-2 gap-6">
                  <button
                    onClick={() => handleRemoveCard(index)}
                    className="absolute top-4 right-4 text-slate-300 hover:text-red-500"
                  >
                    <Trash2 size={18} />
                  </button>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Front</label>
                    <textarea
                        rows={3}
                        placeholder="Term or Question"
                        className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-violet-200 focus:border-violet-500 outline-none transition-all resize-none"
                        value={c.front}
                        onChange={(e) => handleCardChange(index, 'front', e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Back</label>
                    <textarea
                        rows={3}
                        placeholder="Definition or Answer"
                        className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-violet-200 focus:border-violet-500 outline-none transition-all resize-none"
                        value={c.back}
                        onChange={(e) => handleCardChange(index, 'back', e.target.value)}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-between pt-4 pb-12">
                <button onClick={handleAddCard} className="flex items-center text-violet-600 font-medium hover:text-violet-700">
                    <Plus size={20} className="mr-2" /> Add Card
                </button>
                <button onClick={handleSaveDeck} className="bg-violet-600 hover:bg-violet-700 text-white px-6 py-2 rounded-lg font-medium shadow-md transition-colors">
                    {editingId ? 'Update Deck' : 'Save Deck'}
                </button>
            </div>
          </div>
    );
  }

  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
        <div>
            <h2 className="text-2xl font-bold text-slate-800">Flashcards</h2>
            <p className="text-slate-500">Master concepts through spaced repetition.</p>
        </div>
        <button
            onClick={() => setIsCreating(true)}
            className="bg-violet-600 hover:bg-violet-700 text-white px-4 py-2 rounded-lg font-medium shadow-sm flex items-center transition-colors"
        >
            <Plus size={20} className="mr-2" /> Create Deck
        </button>
      </div>

      {flashcardDecks.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-300">
            <div className="bg-violet-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-violet-500">
                <Layers size={32} />
            </div>
            <h3 className="text-lg font-semibold text-slate-700">No decks yet</h3>
            <p className="text-slate-500 max-w-sm mx-auto mt-2 mb-6">Create your first flashcard deck to start memorizing.</p>
            <button
                onClick={() => setIsCreating(true)}
                className="text-violet-600 font-medium hover:underline"
            >
                Create one now
            </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {flashcardDecks.map(deck => (
                <div key={deck.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow flex flex-col group cursor-pointer" onClick={() => startStudying(deck)}>
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-violet-50 rounded-xl text-violet-600 group-hover:bg-violet-100 transition-colors">
                            <Layers size={24} />
                        </div>
                        <div className="flex space-x-1">
                             <button
                                onClick={(e) => handleStartEdit(deck, e)}
                                className="p-2 text-slate-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"
                            >
                                <Edit2 size={18} />
                            </button>
                             <button
                                onClick={(e) => { e.stopPropagation(); deleteDeck(deck.id); }}
                                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    </div>

                    <h3 className="text-lg font-bold text-slate-800 mb-1">{deck.title}</h3>
                    <p className="text-sm text-slate-500 mb-4">{deck.cards.length} cards</p>

                    <div className="mt-auto">
                        <span className="text-violet-600 text-sm font-medium hover:underline">Start Review &rarr;</span>
                    </div>
                </div>
            ))}
        </div>
      )}
    </div>
  );
};

export default Flashcards;
