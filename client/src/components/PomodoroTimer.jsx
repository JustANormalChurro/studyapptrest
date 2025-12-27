import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { cn } from '../lib/utils';
import { useStorage } from '../context/StorageContext';

const PomodoroTimer = () => {
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState('work'); // work, short, long
  const { logStudyTime } = useStorage();

  useEffect(() => {
    let interval = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((time) => time - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  useEffect(() => {
    if (timeLeft === 0 && isActive) {
        // eslint-disable-next-line
        setIsActive(false);
        if (mode === 'work') {
          logStudyTime(25);
          alert("Pomodoro completed! Take a break.");
        }
      }
  }, [timeLeft, isActive, mode, logStudyTime]);

  const toggleTimer = () => setIsActive(!isActive);

  const resetTimer = () => {
    setIsActive(false);
    if (mode === 'work') setTimeLeft(25 * 60);
    if (mode === 'short') setTimeLeft(5 * 60);
    if (mode === 'long') setTimeLeft(15 * 60);
  };

  const setTimerMode = (newMode) => {
    setMode(newMode);
    setIsActive(false);
    if (newMode === 'work') setTimeLeft(25 * 60);
    if (newMode === 'short') setTimeLeft(5 * 60);
    if (newMode === 'long') setTimeLeft(15 * 60);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="flex items-center space-x-2 bg-slate-100 rounded-full px-1 py-1 shadow-sm border border-slate-200">
        <div className="flex space-x-1 px-2">
            <button onClick={() => setTimerMode('work')} className={cn("w-2 h-2 rounded-full", mode === 'work' ? "bg-red-400" : "bg-slate-300")} title="Work"></button>
            <button onClick={() => setTimerMode('short')} className={cn("w-2 h-2 rounded-full", mode === 'short' ? "bg-green-400" : "bg-slate-300")} title="Short Break"></button>
        </div>
      <div className="font-mono font-medium text-slate-700 w-12 text-center text-sm">
        {formatTime(timeLeft)}
      </div>
      <button
        onClick={toggleTimer}
        className="p-1 rounded-full hover:bg-slate-200 text-slate-600 transition-colors"
      >
        {isActive ? <Pause size={14} /> : <Play size={14} />}
      </button>
      <button
        onClick={resetTimer}
        className="p-1 rounded-full hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition-colors"
      >
        <RotateCcw size={14} />
      </button>
    </div>
  );
};

export default PomodoroTimer;
