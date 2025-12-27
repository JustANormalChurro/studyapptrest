import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useStorage } from '../context/StorageContext';
import { CheckCircle, XCircle, ArrowRight, RotateCcw } from 'lucide-react';
import { cn } from '../lib/utils';

const QuizRunner = () => {
  const { id } = useParams();
  // const navigate = useNavigate();
  const { quizzes, saveQuizResult } = useStorage();

  const quiz = quizzes.find(q => q.id === id);

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  if (!quiz) return <div className="text-center py-20">Quiz not found</div>;

  const currentQuestion = quiz.questions[currentQuestionIndex];

  const handleOptionSelect = (index) => {
    if (isAnswered) return;
    setSelectedOption(index);
  };

  const handleSubmitAnswer = () => {
    if (selectedOption === null) return;

    const isCorrect = selectedOption === currentQuestion.correctIndex;
    if (isCorrect) {
      setScore(score + 1);
    }
    setIsAnswered(true);
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = () => {
    setIsFinished(true);
    // Score update is based on state, but state update is async.
    // However, score is already updated for the last question? No, the last question's score is added before calling handleNextQuestion?
    // Wait, handleNextQuestion is called after viewing the result of the current question.
    // So the score is already accurate.
    saveQuizResult(id, score + (selectedOption === currentQuestion.correctIndex ? 1 : 0), quiz.questions.length);
  };

  // Fix: finishQuiz is called inside handleNext, but score update happens in handleSubmit.
  // The flow is: Select -> Submit (Score updates) -> Next (Index updates or Finish).
  // So when Finish is called, score is already correct.
  // Exception: The last question needs to be submitted first.

  if (isFinished) {
    const percentage = Math.round((score / quiz.questions.length) * 100);
    return (
      <div className="max-w-xl mx-auto py-10 text-center space-y-6">
        <div className="bg-white p-8 rounded-3xl shadow-lg border border-slate-100">
            <div className="w-20 h-20 bg-brand-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-3xl">🎉</span>
            </div>
            <h2 className="text-3xl font-bold text-slate-800 mb-2">Quiz Completed!</h2>
            <p className="text-slate-500 mb-8">You scored <span className="font-bold text-slate-900">{score}</span> out of <span className="font-bold text-slate-900">{quiz.questions.length}</span></p>

            <div className="w-full bg-slate-100 rounded-full h-4 mb-8 overflow-hidden">
                <div
                    className={cn("h-full rounded-full transition-all duration-1000", percentage >= 70 ? "bg-emerald-500" : "bg-brand-500")}
                    style={{ width: `${percentage}%` }}
                />
            </div>

            <div className="flex justify-center space-x-4">
                <button onClick={() => window.location.reload()} className="flex items-center px-6 py-3 bg-white border border-slate-200 rounded-xl font-medium text-slate-700 hover:bg-slate-50 transition-colors">
                    <RotateCcw className="mr-2" size={18} /> Retry
                </button>
                <Link to="/quizzes" className="flex items-center px-6 py-3 bg-brand-600 rounded-xl font-medium text-white hover:bg-brand-700 transition-colors shadow-md shadow-brand-200">
                    Back to List
                </Link>
            </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-6">
      <div className="mb-8 flex justify-between items-center">
        <div>
            <h2 className="text-xl font-bold text-slate-800">{quiz.title}</h2>
            <p className="text-sm text-slate-500">Question {currentQuestionIndex + 1} of {quiz.questions.length}</p>
        </div>
        <div className="text-sm font-medium text-slate-400">
            Score: {score}
        </div>
      </div>

      <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-100 mb-8">
        <h3 className="text-lg md:text-xl font-medium text-slate-800 mb-6 leading-relaxed">
            {currentQuestion.text}
        </h3>

        <div className="space-y-3">
            {currentQuestion.options.map((option, index) => {
                let stateClass = "border-slate-200 hover:border-brand-300 hover:bg-slate-50";

                if (isAnswered) {
                    if (index === currentQuestion.correctIndex) {
                        stateClass = "border-emerald-500 bg-emerald-50 text-emerald-700 font-medium";
                    } else if (index === selectedOption) {
                        stateClass = "border-red-500 bg-red-50 text-red-700";
                    } else {
                        stateClass = "border-slate-100 opacity-50";
                    }
                } else if (selectedOption === index) {
                    stateClass = "border-brand-500 bg-brand-50 text-brand-700 font-medium ring-1 ring-brand-500";
                }

                return (
                    <button
                        key={index}
                        disabled={isAnswered}
                        onClick={() => handleOptionSelect(index)}
                        className={cn(
                            "w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex justify-between items-center group",
                            stateClass
                        )}
                    >
                        <span>{option}</span>
                        {isAnswered && index === currentQuestion.correctIndex && <CheckCircle size={20} className="text-emerald-500" />}
                        {isAnswered && index === selectedOption && index !== currentQuestion.correctIndex && <XCircle size={20} className="text-red-500" />}
                    </button>
                );
            })}
        </div>
      </div>

      <div className="flex justify-end">
        {!isAnswered ? (
            <button
                onClick={handleSubmitAnswer}
                disabled={selectedOption === null}
                className="bg-brand-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-brand-700 text-white px-8 py-3 rounded-xl font-medium shadow-md transition-colors flex items-center"
            >
                Submit Answer
            </button>
        ) : (
            <button
                onClick={handleNextQuestion}
                className="bg-slate-900 hover:bg-slate-800 text-white px-8 py-3 rounded-xl font-medium shadow-md transition-colors flex items-center"
            >
                {currentQuestionIndex < quiz.questions.length - 1 ? 'Next Question' : 'Finish Quiz'} <ArrowRight size={18} className="ml-2" />
            </button>
        )}
      </div>
    </div>
  );
};

export default QuizRunner;
