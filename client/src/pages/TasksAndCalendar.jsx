import React, { useState } from 'react';
import { useStorage } from '../context/StorageContext';
import { Plus, CheckCircle, Circle, Trash2, Calendar as CalendarIcon, Clock } from 'lucide-react';
import { cn } from '../lib/utils';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday } from 'date-fns';

const TasksAndCalendar = () => {
  const { tasks, addTask, toggleTask, deleteTask } = useStorage();
  const [activeTab, setActiveTab] = useState('tasks'); // tasks or calendar

  const [newTaskText, setNewTaskText] = useState('');

  // Calendar State
  // eslint-disable-next-line
  const [currentDate, setCurrentDate] = useState(new Date());

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;
    addTask({ text: newTaskText });
    setNewTaskText('');
  };

  // Calendar Helpers
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Get start day of week padding
  const startDay = monthStart.getDay();
  const paddingDays = Array(startDay).fill(null);

  const pendingTasks = tasks.filter(t => !t.completed);
  const completedTasks = tasks.filter(t => t.completed);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
       <div className="flex justify-between items-center mb-6">
        <div>
            <h2 className="text-2xl font-bold text-slate-800">Tasks & Schedule</h2>
            <p className="text-slate-500">Stay organized and on track.</p>
        </div>
        <div className="flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
            <button
                onClick={() => setActiveTab('tasks')}
                className={cn("px-4 py-2 rounded-lg text-sm font-medium transition-colors", activeTab === 'tasks' ? "bg-amber-100 text-amber-700" : "text-slate-600 hover:bg-slate-50")}
            >
                Tasks
            </button>
            <button
                onClick={() => setActiveTab('calendar')}
                className={cn("px-4 py-2 rounded-lg text-sm font-medium transition-colors", activeTab === 'calendar' ? "bg-amber-100 text-amber-700" : "text-slate-600 hover:bg-slate-50")}
            >
                Calendar
            </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-6">
            {activeTab === 'tasks' ? (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                    <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                        <form onSubmit={handleAddTask} className="flex gap-4">
                            <input
                                type="text"
                                placeholder="Add a new task..."
                                className="flex-1 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-400 transition-all"
                                value={newTaskText}
                                onChange={(e) => setNewTaskText(e.target.value)}
                            />
                            <button type="submit" className="bg-amber-500 hover:bg-amber-600 text-white px-6 rounded-xl font-medium shadow-sm transition-colors">
                                Add
                            </button>
                        </form>
                    </div>

                    <div className="p-6 space-y-6">
                        {tasks.length === 0 && <p className="text-center text-slate-400 py-8">No tasks yet. Enjoy your free time!</p>}

                        {pendingTasks.length > 0 && (
                            <div className="space-y-3">
                                <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">To Do</h3>
                                {pendingTasks.map(task => (
                                    <div key={task.id} className="flex items-center group">
                                        <button onClick={() => toggleTask(task.id)} className="text-slate-300 hover:text-amber-500 transition-colors mr-3">
                                            <Circle size={22} />
                                        </button>
                                        <span className="flex-1 text-slate-700 font-medium">{task.text}</span>
                                        <button onClick={() => deleteTask(task.id)} className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-500 transition-opacity p-2">
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        {completedTasks.length > 0 && (
                            <div className="space-y-3">
                                <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Completed</h3>
                                {completedTasks.map(task => (
                                    <div key={task.id} className="flex items-center group opacity-50">
                                        <button onClick={() => toggleTask(task.id)} className="text-emerald-500 mr-3">
                                            <CheckCircle size={22} />
                                        </button>
                                        <span className="flex-1 text-slate-700 line-through">{task.text}</span>
                                        <button onClick={() => deleteTask(task.id)} className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-500 transition-opacity p-2">
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-slate-800">{format(currentDate, 'MMMM yyyy')}</h3>
                        <div className="flex space-x-2">
                            {/* Simple Navigation Logic can be added later */}
                            <span className="text-sm text-slate-400">Month View</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-7 gap-2 mb-2 text-center text-xs font-semibold text-slate-400 uppercase">
                        <div>Sun</div><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div>
                    </div>

                    <div className="grid grid-cols-7 gap-2">
                        {paddingDays.map((_, i) => <div key={`pad-${i}`} />)}
                        {daysInMonth.map(day => {
                            // Find tasks due on this day (simulated logic for now, using createdAt just for visual density)
                            const dayTasks = tasks.filter(t => isSameDay(new Date(t.createdAt), day));

                            return (
                                <div
                                    key={day.toString()}
                                    className={cn(
                                        "min-h-[80px] border border-slate-100 rounded-xl p-2 flex flex-col items-start transition-colors hover:bg-slate-50",
                                        isToday(day) ? "bg-amber-50 border-amber-200" : ""
                                    )}
                                >
                                    <span className={cn(
                                        "text-sm font-medium w-6 h-6 flex items-center justify-center rounded-full mb-1",
                                        isToday(day) ? "bg-amber-500 text-white" : "text-slate-700"
                                    )}>
                                        {format(day, 'd')}
                                    </span>
                                    {/* Dots for events/tasks */}
                                    <div className="flex flex-wrap gap-1 content-start w-full">
                                        {dayTasks.map((_, i) => (
                                            <div key={i} className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>

        {/* Sidebar Area - Summary */}
        <div className="space-y-6">
             <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
                    <Clock className="w-5 h-5 mr-2 text-slate-400" />
                    Pending
                </h3>
                <div className="text-4xl font-bold text-slate-800 mb-2">{pendingTasks.length}</div>
                <p className="text-slate-500 text-sm">Tasks remaining</p>
            </div>

            <div className="bg-gradient-to-br from-amber-500 to-orange-600 p-6 rounded-2xl shadow-md text-white">
                <h3 className="font-semibold text-lg mb-2">Pro Tip</h3>
                <p className="text-amber-100 text-sm leading-relaxed">
                    Breaking down large tasks into smaller, manageable chunks can significantly reduce procrastination.
                </p>
            </div>
        </div>
      </div>
    </div>
  );
};

export default TasksAndCalendar;
