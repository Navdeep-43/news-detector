/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Search, ShieldCheck, AlertTriangle, HelpCircle, Loader2, History, Trash2, ExternalLink, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { checkFact, type FactCheckResult } from './services/geminiService';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface HistoryItem extends FactCheckResult {
  id: string;
  input: string;
  timestamp: number;
}

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FactCheckResult | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'Navdeep' && password === '1234') {
      setIsLoggedIn(true);
      setLoginError('');
    } else {
      setLoginError('Invalid Username or Password');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUsername('');
    setPassword('');
    setResult(null);
    setInput('');
    setIsSidebarOpen(false);
  };

  const handleCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    setLoading(true);
    try {
      const res = await checkFact(input);
      setResult(res);
      
      const newItem: HistoryItem = {
        ...res,
        id: crypto.randomUUID(),
        input,
        timestamp: Date.now(),
      };
      setHistory(prev => [newItem, ...prev].slice(0, 10));
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = () => setHistory([]);

  if (!isLoggedIn) {
    // ... (Login UI remains the same)
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F0F2F6] p-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-black/5 p-8 lg:p-12"
        >
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-200 mb-4">
              <ShieldCheck className="text-white w-10 h-10" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-800">TruthGuard</h1>
            <p className="text-slate-400 text-sm mt-2">Professional News Verification</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                placeholder="Enter username"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                placeholder="Enter password"
              />
            </div>

            {loginError && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-4 bg-rose-50 border border-rose-100 rounded-xl text-rose-600 text-sm font-medium"
              >
                {loginError}
              </motion.div>
            )}

            <button
              type="submit"
              className="w-full py-4 bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-blue-200 hover:bg-blue-700 hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              Log In
            </button>
          </form>
          
          <div className="mt-8 text-center">
            <p className="text-xs text-slate-400">
              Hint: Navdeep / 1234
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#F0F2F6] relative overflow-x-hidden">
      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 w-80 bg-white border-r border-black/5 p-8 z-50 transition-transform duration-300 transform lg:relative lg:translate-x-0 lg:flex lg:flex-col h-screen overflow-y-auto",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
              <ShieldCheck className="text-white w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-800">TruthGuard</h1>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden p-2 text-slate-400 hover:text-slate-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-8">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-4">About TruthGuard</h3>
            <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
              <p className="text-sm text-blue-800 leading-relaxed">
                This tool uses Google Gemini to analyze linguistic patterns and factual consistency in news content.
              </p>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-100">
            <div className="text-xs font-medium text-slate-400 mb-1">Created by</div>
            <div className="text-sm font-bold text-slate-800">Navdeep Kaur</div>
          </div>

          <div className="pt-8 border-t border-slate-100">
            <button 
              onClick={handleLogout}
              className="w-full py-3 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200 transition-all flex items-center justify-center gap-2"
            >
              Log Out
            </button>
          </div>

          {/* History in Sidebar */}
          <div className="pt-8 border-t border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <span>📜</span> Search History
              </h3>
              {history.length > 0 && (
                <button onClick={clearHistory} className="text-[10px] font-bold text-rose-500 hover:text-rose-600 uppercase">Clear</button>
              )}
            </div>
            
            {history.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No searches yet.</p>
            ) : (
              <div className="space-y-4">
                {history.map((item) => (
                  <div key={item.id} className="space-y-2">
                    <button
                      onClick={() => {
                        setResult(item);
                        setInput(item.input);
                      }}
                      className="w-full text-left group"
                    >
                      <p className="text-xs font-medium text-slate-700 group-hover:text-blue-600 transition-colors flex items-start gap-2">
                        <span className="shrink-0">🔍</span>
                        <span className="line-clamp-2">{item.input}</span>
                      </p>
                      <p className="text-[10px] text-slate-400 mt-1 ml-6">
                        Result: {item.verdict} ({item.confidenceScore}%)
                      </p>
                    </button>
                    <div className="border-b border-slate-100" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 lg:p-12 overflow-y-auto w-full">
        <div className="max-w-6xl mx-auto">
          {/* Header Mobile */}
          <div className="lg:hidden flex items-center justify-between mb-8">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 bg-white border border-slate-200 rounded-lg text-slate-600 shadow-sm"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div className="flex items-center gap-2">
              <ShieldCheck className="text-blue-600 w-6 h-6" />
              <h1 className="text-xl font-bold tracking-tight text-slate-800">TruthGuard</h1>
            </div>
            <div className="w-10" /> {/* Spacer for centering */}
          </div>

          <div className="mb-12">
            <h2 className="text-4xl font-bold text-slate-800 mb-2 flex items-center gap-3">
              🛡️ TruthGuard: AI News Verifier
            </h2>
            <p className="text-lg text-slate-500 font-medium mb-4">Detect Truth. Defeat Misinformation.</p>
            <div className="h-1 w-24 bg-blue-600 rounded-full" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Left Column: Input & Results */}
            <div className="lg:col-span-2 space-y-8">
              <section>
                <form onSubmit={handleCheck} className="space-y-4">
                  <div className="relative">
                    <label className="block text-sm font-bold text-slate-700 mb-2">Paste the news article or headline here:</label>
                    <textarea
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="e.g., Scientists find life on Jupiter..."
                      className="w-full min-h-[200px] p-6 bg-white border border-slate-200 rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-lg"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading || !input.trim()}
                    className="w-full lg:w-auto px-8 py-4 bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-blue-200 hover:bg-blue-700 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Analyzing sources and logic...
                      </>
                    ) : (
                      <>
                        <Search className="w-5 h-5" />
                        Verify Now
                      </>
                    )}
                  </button>
                </form>
              </section>

              {/* Quick Examples */}
              <div className="flex flex-wrap gap-2">
                {[
                  { label: "Mars Discovery", text: "NASA’s Perseverance rover finds ancient organic molecules on Mars." },
                  { label: "Gold & Longevity", text: "Scientists discover that eating gold makes you live forever." },
                  { label: "Deepfake Tech", text: "New AI technology can now perfectly replicate any person's voice with just 3 seconds of audio." }
                ].map((example, i) => (
                  <button
                    key={i}
                    onClick={() => setInput(example.text)}
                    className="px-4 py-2 bg-white border border-slate-200 rounded-full text-xs font-medium text-slate-600 hover:border-blue-500 hover:text-blue-600 transition-all"
                  >
                    {example.label}
                  </button>
                ))}
              </div>

              {/* Result Display */}
              <AnimatePresence mode="wait">
                {result && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="space-y-6"
                  >
                    <div className={cn(
                      "p-8 rounded-3xl border shadow-xl",
                      result.verdict === 'Real' && "bg-emerald-50 border-emerald-100",
                      result.verdict === 'Fake' && "bg-rose-50 border-rose-100",
                      result.verdict === 'Misleading' && "bg-amber-50 border-amber-100"
                    )}>
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                        <div className="flex items-center gap-4">
                          <div className={cn(
                            "w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg",
                            result.verdict === 'Real' && "bg-emerald-500 text-white shadow-emerald-200",
                            result.verdict === 'Fake' && "bg-rose-500 text-white shadow-rose-200",
                            result.verdict === 'Misleading' && "bg-amber-500 text-white shadow-amber-200"
                          )}>
                            {result.verdict === 'Real' && <ShieldCheck className="w-8 h-8" />}
                            {result.verdict === 'Fake' && <AlertTriangle className="w-8 h-8" />}
                            {result.verdict === 'Misleading' && <HelpCircle className="w-8 h-8" />}
                          </div>
                          <div>
                            <div className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-1">Verdict</div>
                            <div className="text-3xl font-bold text-slate-800">{result.verdict}</div>
                          </div>
                        </div>

                        <div className="flex flex-col items-end">
                          <div className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-1">Confidence</div>
                          <div className="flex items-center gap-3">
                            <div className="text-4xl font-mono font-bold text-slate-800">{result.confidenceScore}%</div>
                            <div className="w-24 h-2 bg-slate-200 rounded-full overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${result.confidenceScore}%` }}
                                className={cn(
                                  "h-full",
                                  result.verdict === 'Real' && "bg-emerald-500",
                                  result.verdict === 'Fake' && "bg-rose-500",
                                  result.verdict === 'Misleading' && "bg-amber-500"
                                )}
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-6">
                        {result.redFlags && result.redFlags.length > 0 && (
                          <div className="space-y-2">
                            <div className="text-xs font-bold uppercase tracking-widest text-rose-500">Red Flags</div>
                            <ul className="list-disc list-inside text-sm text-slate-700 space-y-1">
                              {result.redFlags.map((flag, i) => (
                                <li key={i}>{flag}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <div className="space-y-2">
                          <div className="text-xs font-bold uppercase tracking-widest text-slate-400">Explanation</div>
                          <div className="markdown-body text-slate-700 bg-white/50 p-6 rounded-2xl border border-white/20">
                            <Markdown>{result.explanation}</Markdown>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Right Column: How it works */}
            <div className="space-y-8">
              <section className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
                <h3 className="text-xl font-bold text-slate-800 mb-6">How it works</h3>
                <div className="space-y-6">
                  {[
                    { step: "1", title: "Copy news text", desc: "Find a headline or article snippet you want to verify." },
                    { step: "2", title: "Click Verify", desc: "Paste it into the box and hit the verify button." },
                    { step: "3", title: "View Results", desc: "See the AI's confidence score and detailed reasoning." }
                  ].map((item, i) => (
                    <div key={i} className="flex gap-4">
                      <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center text-sm font-bold text-slate-500 shrink-0">
                        {item.step}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-800 mb-1">{item.title}</h4>
                        <p className="text-sm text-slate-500 leading-relaxed">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="bg-slate-800 p-8 rounded-3xl text-white shadow-xl shadow-slate-200">
                <h3 className="text-lg font-bold mb-4">Pro Tip</h3>
                <p className="text-sm text-slate-300 leading-relaxed mb-4">
                  For the best results, provide a full sentence or a short paragraph. Headlines alone can sometimes be ambiguous.
                </p>
                <div className="flex items-center gap-2 text-blue-400 text-xs font-bold uppercase tracking-wider">
                  <ShieldCheck className="w-4 h-4" />
                  Stay Informed
                </div>
              </section>

              <section className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <span>📢</span> Spread the Truth
                </h3>
                <p className="text-sm text-slate-500 mb-6 leading-relaxed">
                  Help others detect misinformation by sharing TruthGuard AI with your network.
                </p>
                <div className="flex gap-4">
                  <a 
                    href={`https://twitter.com/intent/tweet?text=${encodeURIComponent("I'm using TruthGuard AI to verify news! Check it out: ")}&url=${encodeURIComponent(typeof window !== 'undefined' ? window.location.href : '')}`} 
                    target="_blank" 
                    rel="noreferrer"
                    className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center hover:bg-blue-50 transition-colors group border border-slate-100"
                  >
                    <img src="https://cdn-icons-png.flaticon.com/512/733/733579.png" className="w-6 h-6 grayscale group-hover:grayscale-0 transition-all" alt="Twitter" />
                  </a>
                  <a 
                    href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(typeof window !== 'undefined' ? window.location.href : '')}`} 
                    target="_blank" 
                    rel="noreferrer"
                    className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center hover:bg-blue-50 transition-colors group border border-slate-100"
                  >
                    <img src="https://cdn-icons-png.flaticon.com/512/174/174857.png" className="w-6 h-6 grayscale group-hover:grayscale-0 transition-all" alt="LinkedIn" />
                  </a>
                </div>
              </section>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
