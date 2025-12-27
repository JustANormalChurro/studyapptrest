import React, { createContext, useContext, useState, useEffect } from 'react';

const StorageContext = createContext();

// eslint-disable-next-line
export const useStorage = () => useContext(StorageContext);

const generateId = () => crypto.randomUUID();

export const StorageProvider = ({ children }) => {
  // Initial States
  const [quizzes, setQuizzes] = useState([]);
  const [flashcardDecks, setFlashcardDecks] = useState([]);
  const [studyGuides, setStudyGuides] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState({
    quizzesTaken: 0,
    cardsReviewed: 0,
    studyMinutes: 0,
    pomodorosCompleted: 0,
  });
  const [achievements, setAchievements] = useState([
    { id: 'first_quiz', title: 'First Quiz', description: 'Complete your first quiz', unlocked: false, icon: 'Award' },
    { id: 'study_master', title: 'Study Master', description: 'Study for 100 minutes', unlocked: false, icon: 'Clock' },
    { id: 'flashcard_pro', title: 'Flashcard Pro', description: 'Review 50 flashcards', unlocked: false, icon: 'Zap' },
  ]);

  // Load from LocalStorage on mount
  useEffect(() => {
    const loadData = () => {
      try {
        const storedQuizzes = JSON.parse(localStorage.getItem('quizzes')) || [];
        const storedDecks = JSON.parse(localStorage.getItem('flashcardDecks')) || [];
        const storedGuides = JSON.parse(localStorage.getItem('studyGuides')) || [];
        const storedTasks = JSON.parse(localStorage.getItem('tasks')) || [];
        const storedEvents = JSON.parse(localStorage.getItem('events')) || [];
        const storedStats = JSON.parse(localStorage.getItem('stats')) || {
          quizzesTaken: 0,
          cardsReviewed: 0,
          studyMinutes: 0,
          pomodorosCompleted: 0,
        };
        const storedAchievements = JSON.parse(localStorage.getItem('achievements')) || achievements;

        setQuizzes(storedQuizzes);
        setFlashcardDecks(storedDecks);
        setStudyGuides(storedGuides);
        setTasks(storedTasks);
        setEvents(storedEvents);
        setStats(storedStats);
        setAchievements(storedAchievements);
      } catch (error) {
        console.error("Failed to load data from localStorage", error);
      }
    };
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist Data Helpers
  const saveData = (key, data) => {
    localStorage.setItem(key, JSON.stringify(data));
  };

  // --- Quizzes ---
  const addQuiz = (quiz) => {
    const newQuiz = { ...quiz, id: generateId(), createdAt: new Date().toISOString(), bestScore: null };
    const updated = [...quizzes, newQuiz];
    setQuizzes(updated);
    saveData('quizzes', updated);
  };

  const updateQuiz = (id, updates) => {
    const updated = quizzes.map(q => q.id === id ? { ...q, ...updates } : q);
    setQuizzes(updated);
    saveData('quizzes', updated);
  };

  const deleteQuiz = (id) => {
    const updated = quizzes.filter(q => q.id !== id);
    setQuizzes(updated);
    saveData('quizzes', updated);
  };

  const saveQuizResult = (id, score, total) => {
    const quiz = quizzes.find(q => q.id === id);
    if (!quiz) return;

    // Update best score
    const currentBest = quiz.bestScore || 0;
    const percentage = (score / total) * 100;

    if (percentage > currentBest) {
      updateQuiz(id, { bestScore: percentage });
    }

    // Update Stats
    const newStats = { ...stats, quizzesTaken: stats.quizzesTaken + 1 };
    setStats(newStats);
    saveData('stats', newStats);
    checkAchievements(newStats);
  };

  // --- Flashcards ---
  const addDeck = (deck) => {
    const newDeck = { ...deck, id: generateId(), createdAt: new Date().toISOString() };
    const updated = [...flashcardDecks, newDeck];
    setFlashcardDecks(updated);
    saveData('flashcardDecks', updated);
  };

  const updateDeck = (id, updates) => {
    const updated = flashcardDecks.map(d => d.id === id ? { ...d, ...updates } : d);
    setFlashcardDecks(updated);
    saveData('flashcardDecks', updated);
  };

  const deleteDeck = (id) => {
    const updated = flashcardDecks.filter(d => d.id !== id);
    setFlashcardDecks(updated);
    saveData('flashcardDecks', updated);
  };

  const incrementCardsReviewed = (count = 1) => {
    const newStats = { ...stats, cardsReviewed: stats.cardsReviewed + count };
    setStats(newStats);
    saveData('stats', newStats);
    checkAchievements(newStats);
  };

  // --- Study Guides ---
  const addStudyGuide = (guide) => {
    // guide: { title, type, content (base64), fileName }
    const newGuide = { ...guide, id: generateId(), createdAt: new Date().toISOString() };
    const updated = [...studyGuides, newGuide];
    setStudyGuides(updated);
    saveData('studyGuides', updated);
  };

  const deleteStudyGuide = (id) => {
    const updated = studyGuides.filter(g => g.id !== id);
    setStudyGuides(updated);
    saveData('studyGuides', updated);
  };

  // --- Tasks ---
  const addTask = (task) => {
    const newTask = { ...task, id: generateId(), completed: false, createdAt: new Date().toISOString() };
    const updated = [...tasks, newTask];
    setTasks(updated);
    saveData('tasks', updated);
  };

  const toggleTask = (id) => {
    const updated = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    setTasks(updated);
    saveData('tasks', updated);
  };

  const deleteTask = (id) => {
    const updated = tasks.filter(t => t.id !== id);
    setTasks(updated);
    saveData('tasks', updated);
  };

  // --- Pomodoro ---
  const logStudyTime = (minutes) => {
    const newStats = {
      ...stats,
      studyMinutes: stats.studyMinutes + minutes,
      pomodorosCompleted: stats.pomodorosCompleted + 1
    };
    setStats(newStats);
    saveData('stats', newStats);
    checkAchievements(newStats);
  };

  // --- Achievements ---
  const checkAchievements = (currentStats) => {
    let newAchievements = [...achievements];
    let changed = false;

    if (!achievements.find(a => a.id === 'first_quiz').unlocked && currentStats.quizzesTaken >= 1) {
      newAchievements = newAchievements.map(a => a.id === 'first_quiz' ? { ...a, unlocked: true } : a);
      changed = true;
    }
    if (!achievements.find(a => a.id === 'study_master').unlocked && currentStats.studyMinutes >= 100) {
      newAchievements = newAchievements.map(a => a.id === 'study_master' ? { ...a, unlocked: true } : a);
      changed = true;
    }
    if (!achievements.find(a => a.id === 'flashcard_pro').unlocked && currentStats.cardsReviewed >= 50) {
      newAchievements = newAchievements.map(a => a.id === 'flashcard_pro' ? { ...a, unlocked: true } : a);
      changed = true;
    }

    if (changed) {
      setAchievements(newAchievements);
      saveData('achievements', newAchievements);
      // Optional: Trigger a toast notification
    }
  };

  return (
    <StorageContext.Provider value={{
      quizzes, addQuiz, updateQuiz, deleteQuiz, saveQuizResult,
      flashcardDecks, addDeck, updateDeck, deleteDeck, incrementCardsReviewed,
      studyGuides, addStudyGuide, deleteStudyGuide,
      tasks, addTask, toggleTask, deleteTask,
      events, // Added events
      stats, logStudyTime,
      achievements
    }}>
      {children}
    </StorageContext.Provider>
  );
};
