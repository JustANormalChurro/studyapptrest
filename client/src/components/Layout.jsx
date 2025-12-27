import React, { useState } from 'react';
import { Menu, Bell } from 'lucide-react';
import Sidebar from './Sidebar';
import PomodoroTimer from './PomodoroTimer'; // We'll create this next

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 lg:px-8">
          <div className="flex items-center">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 -ml-2 mr-2 text-slate-500 lg:hidden hover:bg-slate-100 rounded-md"
            >
              <Menu size={24} />
            </button>
            <h1 className="text-lg font-semibold text-slate-800 lg:hidden">StudyMate</h1>
          </div>

          <div className="flex items-center space-x-4">
             <PomodoroTimer />
            {/* <div className="hidden md:flex items-center text-sm text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
               <span>🔥 {stats.studyMinutes}m studied</span>
            </div> */}
            {/* Notification placeholder */}
            <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full">
              <Bell size={20} />
            </button>
            <div className="h-8 w-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-600 font-bold border border-brand-200">
              U
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-auto p-4 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
