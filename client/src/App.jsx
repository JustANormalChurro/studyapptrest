import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Quizzes from './pages/Quizzes';
import QuizRunner from './pages/QuizRunner';
import Flashcards from './pages/Flashcards';
import TasksAndCalendar from './pages/TasksAndCalendar';
import StudyGuides from './pages/StudyGuides';
import { StorageProvider } from './context/StorageContext';

function App() {
  return (
    <StorageProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/quizzes" element={<Quizzes />} />
            <Route path="/quizzes/:id" element={<QuizRunner />} />
            <Route path="/flashcards" element={<Flashcards />} />
            <Route path="/study-guides" element={<StudyGuides />} />
            <Route path="/tasks" element={<TasksAndCalendar />} />
            <Route path="/calendar" element={<TasksAndCalendar />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </Router>
    </StorageProvider>
  );
}

export default App;
