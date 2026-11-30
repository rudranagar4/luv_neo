import React, { useState } from 'react';
import { 
  X, 
  Plus, 
  Briefcase, 
  Phone, 
  Bot, 
  FileText, 
  Sliders, 
  User, 
  Search, 
  Sparkles, 
  ChevronDown, 
  ArrowUpRight, 
  Sun, 
  Moon, 
  Laptop, 
  ShieldCheck, 
  Lock, 
  LogOut,
  Minus,
  CheckCircle2,
  Calendar,
  Layers
} from 'lucide-react';
import { HeartLogo } from './HeartLogo';

interface DashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartSession: (sessionTitle: string) => void;
}

export const DashboardModal: React.FC<DashboardModalProps> = ({
  isOpen,
  onClose,
  onStartSession,
}) => {
  const [activeTab, setActiveTab] = useState<'interviews' | 'resumes' | 'create'>('interviews');
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [isPrivate, setIsPrivate] = useState(true);
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('dark');

  // Create session form state
  const [sessionType, setSessionType] = useState<'Interview' | 'Regular' | 'Mock'>('Interview');
  const [companyName, setCompanyName] = useState('Humanity Founders');
  const [jobDescription, setJobDescription] = useState('Mobile App Development Intern - React Native & TypeScript');
  const [resumeName, setResumeName] = useState('rudra resume');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-md p-4">
      {/* Dashboard Main Window Container */}
      <div className="w-full max-w-[780px] h-[640px] bg-white/40 border border-white/50 rounded-3xl shadow-2xl overflow-hidden flex flex-col text-slate-900 select-none backdrop-blur-3xl animate-in fade-in zoom-in-95 duration-200">
        
        {/* Top Header Bar */}
        <div className="h-14 px-6 border-b border-white/30 flex items-center justify-between bg-white/20">
          <div className="flex items-center space-x-3">
            {/* Heart Logo */}
            <div className="w-9 h-9 rounded-full bg-white/50 border border-white/60 flex items-center justify-center shadow-sm">
              <HeartLogo className="w-6 h-6" />
            </div>
            <h1 className="text-base font-extrabold text-slate-950">Luv-Neo AI</h1>
          </div>

          <div className="flex items-center space-x-3">
            {/* Upgrade Badge */}
            <button className="px-3.5 py-1 rounded-full bg-white/50 hover:bg-white/70 text-xs font-bold text-slate-800 flex items-center space-x-1.5 border border-white/50 transition-colors shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Upgrade</span>
            </button>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-white/50 text-slate-700 hover:text-slate-950 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Window Body: Sidebar + Main Content */}
        <div className="flex-1 flex overflow-hidden">
          
          {/* Left Vertical Icon Sidebar */}
          <div className="w-16 border-r border-slate-800/80 bg-slate-900/30 flex flex-col items-center py-4 justify-between">
            <div className="flex flex-col items-center space-y-3">
              {/* Add Session Icon */}
              <button
                onClick={() => setActiveTab('create')}
                className={`p-2.5 rounded-xl transition-all ${activeTab === 'create' ? 'bg-emerald-500 text-slate-950 font-bold' : 'hover:bg-slate-800 text-emerald-400 bg-emerald-500/10'}`}
                title="Create session"
              >
                <Plus className="w-5 h-5" />
              </button>

              {/* Interviews */}
              <button
                onClick={() => setActiveTab('interviews')}
                className={`p-2.5 rounded-xl transition-all ${activeTab === 'interviews' ? 'bg-slate-800 text-emerald-400' : 'hover:bg-slate-800 text-slate-400'}`}
                title="Interviews"
              >
                <Briefcase className="w-5 h-5" />
              </button>

              {/* Calls / Regular */}
              <button
                onClick={() => setActiveTab('interviews')}
                className="p-2.5 rounded-xl hover:bg-slate-800 text-slate-400 transition-colors"
                title="Call Sessions"
              >
                <Phone className="w-5 h-5" />
              </button>

              {/* Mock Bot */}
              <button
                onClick={() => setActiveTab('interviews')}
                className="p-2.5 rounded-xl hover:bg-slate-800 text-slate-400 transition-colors"
                title="Mock Interviews"
              >
                <Bot className="w-5 h-5" />
              </button>

              {/* Resumes & Documents */}
              <button
                onClick={() => setActiveTab('resumes')}
                className={`p-2.5 rounded-xl transition-all ${activeTab === 'resumes' ? 'bg-slate-800 text-emerald-400' : 'hover:bg-slate-800 text-slate-400'}`}
                title="Resumes & Documents"
              >
                <FileText className="w-5 h-5" />
              </button>
            </div>

            {/* Bottom Profile Avatar & Popover Trigger */}
            <div className="relative">
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="w-9 h-9 rounded-full bg-emerald-700/80 hover:bg-emerald-600 text-slate-100 font-bold flex items-center justify-center text-sm border border-emerald-500/40 shadow transition-all"
                title="Profile & Settings"
              >
                R
              </button>

              {/* Profile Popover Menu (Matching Screenshot 3) */}
              {showProfileMenu && (
                <div className="absolute left-12 bottom-0 w-64 bg-[#181d26] border border-slate-700 rounded-2xl shadow-2xl p-4 z-50 text-xs text-slate-200">
                  <div className="pb-2.5 mb-2.5 border-b border-slate-800">
                    <p className="font-semibold text-slate-100 truncate">rudranagar972@gmail.com</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Free Tier Account</p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-300">Voice profile</span>
                      <span className="text-[11px] text-slate-500">Configured</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-1">
                        <span>Private Mode</span>
                        <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
                      </div>
                      <button
                        onClick={() => setIsPrivate(!isPrivate)}
                        className={`w-9 h-5 rounded-full p-0.5 transition-colors ${isPrivate ? 'bg-emerald-600' : 'bg-slate-700'}`}
                      >
                        <div className={`w-4 h-4 rounded-full bg-white transition-transform ${isPrivate ? 'translate-x-4' : 'translate-x-0'}`} />
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-1">
                        <span>Meeting detect</span>
                        <Lock className="w-3 h-3 text-slate-400" />
                      </div>
                      <span className="text-[10px] text-slate-500 bg-slate-800 px-1.5 py-0.5 rounded">Pro</span>
                    </div>

                    {/* Zoom Control */}
                    <div className="flex items-center justify-between pt-1">
                      <span>Zoom</span>
                      <div className="flex items-center space-x-2 bg-slate-800/80 px-2 py-1 rounded-lg border border-slate-700">
                        <button onClick={() => setZoomLevel(Math.max(80, zoomLevel - 10))} className="hover:text-white">
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-mono text-[11px]">{zoomLevel}%</span>
                        <button onClick={() => setZoomLevel(Math.min(130, zoomLevel + 10))} className="hover:text-white">
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {/* Theme Switcher */}
                    <div className="flex items-center justify-between pt-1">
                      <span>Theme</span>
                      <div className="flex items-center space-x-1 bg-slate-800/80 p-0.5 rounded-lg border border-slate-700">
                        <button
                          onClick={() => setTheme('light')}
                          className={`p-1 rounded ${theme === 'light' ? 'bg-slate-700 text-amber-300' : 'text-slate-400'}`}
                        >
                          <Sun className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setTheme('dark')}
                          className={`p-1 rounded ${theme === 'dark' ? 'bg-slate-700 text-indigo-300' : 'text-slate-400'}`}
                        >
                          <Moon className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setTheme('system')}
                          className={`p-1 rounded ${theme === 'system' ? 'bg-slate-700 text-slate-200' : 'text-slate-400'}`}
                        >
                          <Laptop className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-800">
                      <button className="flex items-center space-x-2 text-rose-400 hover:text-rose-300 transition-colors">
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Log out</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Main Content Area */}
          <div className="flex-1 p-6 overflow-y-auto">
            
            {/* VIEW 1: INTERVIEWS DASHBOARD (Screenshot 1) */}
            {activeTab === 'interviews' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-100">Interviews</h2>
                  <p className="text-xs text-slate-400 mt-0.5">Manage live sessions and access past transcripts</p>
                </div>

                {/* Search Bar */}
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search by role or company"
                    className="w-full pl-10 pr-4 py-2 bg-slate-900/80 border border-slate-700/80 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-emerald-500/80"
                  />
                </div>

                {/* Active Sessions Section */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    <span>Active sessions (1)</span>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-700/70 hover:border-emerald-500/40 transition-all flex items-center justify-between">
                    <div>
                      <div className="flex items-center space-x-2 text-[11px] text-slate-400 mb-1">
                        <Calendar className="w-3 h-3" />
                        <span>NOV 21, 2026</span>
                      </div>
                      <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-400" />
                        <span>Humanity Founders</span>
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5">Mobile App Development Intern</p>
                      
                      <div className="flex items-center space-x-2 mt-3">
                        <span className="px-2 py-0.5 bg-slate-800 text-slate-300 text-[10px] rounded-md border border-slate-700 flex items-center space-x-1">
                          <Briefcase className="w-2.5 h-2.5" />
                          <span>Interview</span>
                        </span>
                        <span className="px-2 py-0.5 bg-slate-800 text-slate-300 text-[10px] rounded-md border border-slate-700 flex items-center space-x-1">
                          <FileText className="w-2.5 h-2.5" />
                          <span>Transcript</span>
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col items-end space-y-2">
                      <span className="text-[11px] text-emerald-400 flex items-center space-x-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                        <span>Ready to Start</span>
                      </span>
                      <button
                        onClick={() => {
                          onStartSession('Humanity Founders - Mobile App Intern');
                          onClose();
                        }}
                        className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold rounded-xl border border-slate-700 transition-colors shadow"
                      >
                        Start session
                      </button>
                    </div>
                  </div>
                </div>

                {/* Past Sessions Section */}
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    <span>Past sessions (1)</span>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800/80 flex items-center justify-between">
                    <div>
                      <div className="text-[11px] text-slate-500 mb-1">NOV 21, 2026</div>
                      <h4 className="text-xs font-semibold text-slate-300">Humanity Founders</h4>
                      <p className="text-[11px] text-slate-500">Mobile App Development Intern</p>
                    </div>
                    <button className="text-xs text-slate-400 hover:text-emerald-400 transition-colors">
                      View transcript →
                    </button>
                  </div>
                </div>

                {/* Bottom Floating Action: Create Session */}
                <div className="pt-2 flex justify-center">
                  <button
                    onClick={() => setActiveTab('create')}
                    className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-full shadow-lg shadow-emerald-500/20 flex items-center space-x-2 transition-transform hover:scale-105 active:scale-95"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create session</span>
                  </button>
                </div>
              </div>
            )}

            {/* VIEW 2: CREATE SESSION WIZARD (Screenshot 2) */}
            {activeTab === 'create' && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-slate-100">Create session</h2>
                  <p className="text-xs text-slate-400 mt-0.5">Enter the details & select what you need for this call.</p>
                </div>

                {/* Session Type Tabs */}
                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-2 block">Session Type</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['Interview', 'Regular', 'Mock'] as const).map((type) => (
                      <button
                        key={type}
                        onClick={() => setSessionType(type)}
                        className={`py-2 px-3 rounded-xl border text-xs font-medium flex items-center justify-center space-x-2 transition-all ${
                          sessionType === type
                            ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        {type === 'Interview' && <Briefcase className="w-3.5 h-3.5" />}
                        {type === 'Regular' && <Phone className="w-3.5 h-3.5" />}
                        {type === 'Mock' && <Bot className="w-3.5 h-3.5" />}
                        <span>{type}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Job Link Import Helper */}
                <div className="p-3 bg-slate-900/60 border border-dashed border-slate-700 rounded-xl flex items-center justify-between">
                  <span className="text-xs text-slate-400">Have a link to the job post? Import details automatically.</span>
                  <button className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-xs font-medium text-emerald-400 rounded-lg flex items-center space-x-1 transition-colors">
                    <Sparkles className="w-3 h-3" />
                    <span>Paste job link</span>
                  </button>
                </div>

                {/* Company Input */}
                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">Company</label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Enter company name"
                    className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700/80 rounded-xl text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                {/* Job Description */}
                <div>
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">Job Description</label>
                  <textarea
                    rows={3}
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Enter job description or responsibilities"
                    className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700/80 rounded-xl text-xs text-slate-100 focus:outline-none focus:border-emerald-500 resize-none"
                  />
                </div>

                {/* Context Selectors */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-300 mb-1 block">CV / Resume</label>
                    <select
                      value={resumeName}
                      onChange={(e) => setResumeName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700/80 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                    >
                      <option value="rudra resume">rudra resume.pdf</option>
                      <option value="full-stack resume">full-stack-senior.pdf</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-300 mb-1 block">Documents</label>
                    <div className="px-3 py-2 bg-slate-900 border border-slate-700/80 rounded-xl text-xs text-slate-500 flex items-center justify-between">
                      <span>No documents found</span>
                      <ChevronDown className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                  <button className="text-xs text-slate-400 hover:text-slate-200">View tutorial</button>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setActiveTab('interviews')}
                      className="px-4 py-1.5 rounded-xl border border-slate-700 text-xs font-medium hover:bg-slate-800 text-slate-300 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => {
                        onStartSession(`${companyName} - ${jobDescription.slice(0, 30)}`);
                        onClose();
                      }}
                      className="px-5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-colors"
                    >
                      Launch Session
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* VIEW 3: RESUMES & DOCUMENTS (Screenshot 5) */}
            {activeTab === 'resumes' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-100">Resumes & Documents</h2>
                  <p className="text-xs text-slate-400 mt-0.5">Create, upload, edit, or delete your files for instant context</p>
                </div>

                {/* Document Cards */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-emerald-500/40 transition-all flex flex-col justify-between h-44">
                    <div>
                      <span className="px-2 py-0.5 rounded text-[10px] bg-blue-500/20 text-blue-300 border border-blue-500/30 font-medium">
                        Resume Maker
                      </span>
                      <h4 className="font-bold text-sm text-slate-200 mt-2">Untitled resume</h4>
                      <p className="text-[11px] text-slate-400">May 26, 2026 • Text</p>
                    </div>
                    <div className="flex justify-end">
                      <button className="text-xs text-emerald-400 hover:underline flex items-center space-x-1">
                        <span>Edit</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-emerald-500/40 transition-all flex flex-col justify-between h-44">
                    <div>
                      <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-medium">
                        Uploaded
                      </span>
                      <h4 className="font-bold text-sm text-slate-200 mt-2">Job description.pdf</h4>
                      <p className="text-[11px] text-slate-400">May 26, 2026 • PDF</p>
                    </div>
                    <div className="flex justify-end">
                      <button className="text-xs text-emerald-400 hover:underline flex items-center space-x-1">
                        <span>View</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex justify-center space-x-3 pt-4">
                  <button className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-xl border border-slate-700 flex items-center space-x-1.5 transition-colors">
                    <span>Resumes ↗</span>
                  </button>
                  <button className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-xl border border-slate-700 flex items-center space-x-1.5 transition-colors">
                    <span>Documents ↗</span>
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
};
