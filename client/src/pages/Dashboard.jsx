import React from 'react';
import { useStorage } from '../context/StorageContext';
import { BookOpen, Layers, CheckCircle, Clock } from 'lucide-react';
import { cn } from '../lib/utils';
import { Link } from 'react-router-dom';

// eslint-disable-next-line
const StatCard = ({ title, value, icon: Icon, color, subtext }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-start justify-between hover:shadow-md transition-shadow">
    <div>
      <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
      <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
      {subtext && <p className="text-xs text-slate-400 mt-1">{subtext}</p>}
    </div>
    <div className={cn("p-3 rounded-xl", color)}>
      <Icon className="w-6 h-6 text-white" />
    </div>
  </div>
);

const Dashboard = () => {
  const { stats, quizzes, tasks, achievements } = useStorage();

  const recentQuizzes = quizzes.slice(-3).reverse();
  const upcomingTasks = tasks.filter(t => !t.completed).slice(0, 3);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-slate-800">Welcome back!</h2>
        <p className="text-slate-500 mt-1">Here's your study overview for today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Quizzes Taken"
          value={stats.quizzesTaken}
          icon={BookOpen}
          color="bg-brand-500"
        />
        <StatCard
          title="Cards Reviewed"
          value={stats.cardsReviewed}
          icon={Layers}
          color="bg-violet-500"
        />
        <StatCard
          title="Study Minutes"
          value={stats.studyMinutes}
          icon={Clock}
          color="bg-emerald-500"
        />
        <StatCard
          title="Tasks Pending"
          value={tasks.filter(t => !t.completed).length}
          icon={CheckCircle}
          color="bg-amber-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart Area */}
        <div className="lg:col-span-2 space-y-8">
            {/* Recent Activity / Quick Links */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">Quick Actions</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <Link to="/quizzes" className="flex flex-col items-center justify-center p-4 bg-brand-50 rounded-xl hover:bg-brand-100 transition-colors text-brand-700">
                        <BookOpen className="mb-2" />
                        <span className="font-medium">Take a Quiz</span>
                    </Link>
                    <Link to="/flashcards" className="flex flex-col items-center justify-center p-4 bg-violet-50 rounded-xl hover:bg-violet-100 transition-colors text-violet-700">
                        <Layers className="mb-2" />
                        <span className="font-medium">Review Cards</span>
                    </Link>
                    <Link to="/tasks" className="flex flex-col items-center justify-center p-4 bg-amber-50 rounded-xl hover:bg-amber-100 transition-colors text-amber-700">
                        <CheckCircle className="mb-2" />
                        <span className="font-medium">Add Task</span>
                    </Link>
                </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">Achievements</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {achievements.map(ach => (
                        <div key={ach.id} className={cn("p-4 rounded-xl border flex items-center space-x-3", ach.unlocked ? "bg-white border-brand-200" : "bg-slate-50 border-slate-100 opacity-60")}>
                            <div className={cn("p-2 rounded-lg", ach.unlocked ? "bg-brand-100 text-brand-600" : "bg-slate-200 text-slate-400")}>
                                {/* Icons would map here, simplified for now */}
                                <div className="w-5 h-5 bg-current rounded-full" />
                            </div>
                            <div>
                                <h4 className="text-sm font-semibold text-slate-800">{ach.title}</h4>
                                <p className="text-xs text-slate-500">{ach.description}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>

        {/* Sidebar Area */}
        <div className="space-y-6">
             <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">Upcoming Tasks</h3>
                <div className="space-y-3">
                    {upcomingTasks.length === 0 && <p className="text-slate-400 text-sm">No pending tasks.</p>}
                    {upcomingTasks.map(task => (
                        <div key={task.id} className="flex items-center space-x-3 p-3 rounded-lg hover:bg-slate-50 transition-colors">
                            <div className="w-2 h-2 rounded-full bg-amber-400" />
                            <span className="text-sm text-slate-700 flex-1 truncate">{task.text}</span>
                            <span className="text-xs text-slate-400 whitespace-nowrap">{new Date(task.createdAt).toLocaleDateString()}</span>
                        </div>
                    ))}
                    <Link to="/tasks" className="block text-center text-sm text-brand-600 font-medium hover:underline mt-4">View All</Link>
                </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">Recent Quizzes</h3>
                <div className="space-y-3">
                     {recentQuizzes.length === 0 && <p className="text-slate-400 text-sm">No quizzes created yet.</p>}
                     {recentQuizzes.map(quiz => (
                        <div key={quiz.id} className="flex justify-between items-center p-2 rounded-lg hover:bg-slate-50">
                            <span className="text-sm font-medium text-slate-700 truncate w-32">{quiz.title}</span>
                            <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded-full">
                                Best: {quiz.bestScore ? Math.round(quiz.bestScore) + '%' : '-'}
                            </span>
                        </div>
                     ))}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
