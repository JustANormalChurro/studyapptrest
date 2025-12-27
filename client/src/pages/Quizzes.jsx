import React, { useState } from 'react';
import { useStorage } from '../context/StorageContext';
import { Plus, Play, Trash2, Edit2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';

const Quizzes = () => {
  const { quizzes, addQuiz, updateQuiz, deleteQuiz } = useStorage();
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Creation/Edit State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [questions, setQuestions] = useState([
    { id: 1, text: '', options: ['', '', '', ''], correctIndex: 0 }
  ]);

  const handleStartEdit = (quiz) => {
    setEditingId(quiz.id);
    setTitle(quiz.title);
    setDescription(quiz.description || '');
    // Ensure deep copy of questions
    setQuestions(quiz.questions.map(q => ({
        ...q,
        options: [...q.options]
    })));
    setIsCreating(true);
  };

  const handleAddQuestion = () => {
    setQuestions([
      ...questions,
      { id: Date.now(), text: '', options: ['', '', '', ''], correctIndex: 0 }
    ]);
  };

  const handleQuestionChange = (index, field, value) => {
    const newQuestions = [...questions];
    newQuestions[index][field] = value;
    setQuestions(newQuestions);
  };

  const handleOptionChange = (qIndex, oIndex, value) => {
    const newQuestions = [...questions];
    newQuestions[qIndex].options[oIndex] = value;
    setQuestions(newQuestions);
  };

  const handleRemoveQuestion = (index) => {
    if (questions.length > 1) {
      const newQuestions = questions.filter((_, i) => i !== index);
      setQuestions(newQuestions);
    }
  };

  const handleSaveQuiz = () => {
    if (!title.trim()) return alert("Please enter a title");
    if (questions.some(q => !q.text.trim() || q.options.some(o => !o.trim()))) {
      return alert("Please fill out all questions and options");
    }

    if (editingId) {
        updateQuiz(editingId, {
            title,
            description,
            questions
        });
    } else {
        addQuiz({
            title,
            description,
            questions,
        });
    }

    handleCancel();
  };

  const handleCancel = () => {
    setIsCreating(false);
    setEditingId(null);
    setTitle('');
    setDescription('');
    setQuestions([{ id: 1, text: '', options: ['', '', '', ''], correctIndex: 0 }]);
  }

  if (isCreating) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-slate-800">{editingId ? 'Edit Quiz' : 'Create New Quiz'}</h2>
            <button onClick={handleCancel} className="text-slate-500 hover:text-slate-700">Cancel</button>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-4">
          <input
            type="text"
            placeholder="Quiz Title"
            className="w-full text-lg font-semibold border-b border-slate-200 py-2 focus:outline-none focus:border-brand-500 bg-transparent"
            value={title}
            onChange={e => setTitle(e.target.value)}
          />
          <textarea
            placeholder="Description (Optional)"
            className="w-full text-sm text-slate-600 border-b border-slate-200 py-2 focus:outline-none focus:border-brand-500 bg-transparent"
            value={description}
            onChange={e => setDescription(e.target.value)}
          />
        </div>

        <div className="space-y-4">
          {questions.map((q, qIndex) => (
            <div key={q.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative">
              <button
                onClick={() => handleRemoveQuestion(qIndex)}
                className="absolute top-4 right-4 text-slate-300 hover:text-red-500"
              >
                <Trash2 size={18} />
              </button>

              <div className="mb-4">
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Question {qIndex + 1}</label>
                <input
                    type="text"
                    placeholder="Enter question text..."
                    className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-brand-200 focus:border-brand-500 outline-none transition-all"
                    value={q.text}
                    onChange={(e) => handleQuestionChange(qIndex, 'text', e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {q.options.map((opt, oIndex) => (
                    <div key={oIndex} className="flex items-center space-x-2">
                        <input
                            type="radio"
                            name={`correct-${q.id}`}
                            checked={q.correctIndex === oIndex}
                            onChange={() => handleQuestionChange(qIndex, 'correctIndex', oIndex)}
                            className="w-4 h-4 text-brand-500 focus:ring-brand-500"
                        />
                        <input
                            type="text"
                            placeholder={`Option ${oIndex + 1}`}
                            className={cn("flex-1 border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brand-200 outline-none transition-all", q.correctIndex === oIndex ? "border-brand-300 bg-brand-50" : "border-slate-200")}
                            value={opt}
                            onChange={(e) => handleOptionChange(qIndex, oIndex, e.target.value)}
                        />
                    </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-between pt-4 pb-12">
            <button onClick={handleAddQuestion} className="flex items-center text-brand-600 font-medium hover:text-brand-700">
                <Plus size={20} className="mr-2" /> Add Question
            </button>
            <button onClick={handleSaveQuiz} className="bg-brand-600 hover:bg-brand-700 text-white px-6 py-2 rounded-lg font-medium shadow-md transition-colors">
                {editingId ? 'Update Quiz' : 'Save Quiz'}
            </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
            <h2 className="text-2xl font-bold text-slate-800">Your Quizzes</h2>
            <p className="text-slate-500">Test your knowledge and track your progress.</p>
        </div>
        <button
            onClick={() => setIsCreating(true)}
            className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg font-medium shadow-sm flex items-center transition-colors"
        >
            <Plus size={20} className="mr-2" /> Create Quiz
        </button>
      </div>

      {quizzes.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-300">
            <div className="bg-brand-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-brand-500">
                <Play size={32} />
            </div>
            <h3 className="text-lg font-semibold text-slate-700">No quizzes yet</h3>
            <p className="text-slate-500 max-w-sm mx-auto mt-2 mb-6">Create your first quiz to start studying effectively.</p>
            <button
                onClick={() => setIsCreating(true)}
                className="text-brand-600 font-medium hover:underline"
            >
                Create one now
            </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {quizzes.map(quiz => (
                <div key={quiz.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow flex flex-col">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-brand-50 rounded-xl text-brand-600">
                            <Play size={24} />
                        </div>
                        <div className="flex space-x-1">
                            <button onClick={() => handleStartEdit(quiz)} className="p-2 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors">
                                <Edit2 size={18} />
                            </button>
                            <button onClick={() => deleteQuiz(quiz.id)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                                <Trash2 size={18} />
                            </button>
                        </div>
                    </div>

                    <h3 className="text-lg font-bold text-slate-800 mb-1">{quiz.title}</h3>
                    <p className="text-sm text-slate-500 mb-4 flex-1 line-clamp-2">{quiz.description || "No description provided."}</p>

                    <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-50">
                        <div className="text-xs font-medium text-slate-500">
                            {quiz.questions.length} Questions
                        </div>
                        {quiz.bestScore !== null && (
                             <div className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                                Best: {Math.round(quiz.bestScore)}%
                             </div>
                        )}
                    </div>

                    <Link to={`/quizzes/${quiz.id}`} className="mt-4 w-full block text-center bg-slate-900 hover:bg-slate-800 text-white py-2 rounded-lg font-medium transition-colors">
                        Start Quiz
                    </Link>
                </div>
            ))}
        </div>
      )}
    </div>
  );
};

export default Quizzes;
