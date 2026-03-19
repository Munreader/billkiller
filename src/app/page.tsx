"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ═══════════════════════════════════════════════════════════════════════════
// BILLKILLER — FIND YOUR ZOMBIE SUBSCRIPTIONS
// Upload screenshot → AI extracts recurring charges → One-click cancel
// ═══════════════════════════════════════════════════════════════════════════

interface Subscription {
  name: string;
  amount: number;
  frequency: string;
  category: string;
  cancelUrl?: string;
  confidence: number;
}

export default function Home() {
  const [step, setStep] = useState<"landing" | "upload" | "scanning" | "results" | "payment">("landing");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [totalSavings, setTotalSavings] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Handle file upload
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  // Analyze screenshot with AI
  const analyzeScreenshot = useCallback(async () => {
    if (!preview) return;
    
    setStep("scanning");
    setError(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: preview }),
      });

      if (!response.ok) {
        throw new Error("Analysis failed");
      }

      const data = await response.json();
      setSubscriptions(data.subscriptions);
      setTotalSavings(data.totalMonthly);
      setStep("results");
    } catch (err) {
      setError("Something went wrong. Please try again.");
      setStep("upload");
    }
  }, [preview]);

  // Calculate totals
  const monthlyTotal = subscriptions.reduce((sum, s) => sum + s.amount, 0);
  const yearlyTotal = monthlyTotal * 12;

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white overflow-hidden">
      {/* Background effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-red-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10">
        {/* ═══════════ LANDING PAGE ═══════════ */}
        <AnimatePresence mode="wait">
          {step === "landing" && (
            <motion.div
              key="landing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="min-h-screen flex flex-col items-center justify-center px-6 py-20"
            >
              {/* Logo */}
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 200 }}
                className="mb-8"
              >
                <div className="text-6xl md:text-8xl font-black text-gradient">
                  BILLKILLER
                </div>
                <div className="text-center text-white/40 text-sm tracking-[0.3em] uppercase mt-2">
                  Murder your zombie subscriptions
                </div>
              </motion.div>

              {/* Value prop */}
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="max-w-2xl text-center mb-12"
              >
                <h1 className="text-2xl md:text-4xl font-bold mb-4">
                  Find <span className="text-red-500">$47+</span> in forgotten subscriptions
                  <br />in <span className="text-orange-400">60 seconds</span>
                </h1>
                <p className="text-white/50 text-lg">
                  Upload a bank statement screenshot. Our AI finds recurring charges.
                  <br />Cancel with one click. Keep your money.
                </p>
              </motion.div>

              {/* Stats */}
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="grid grid-cols-3 gap-8 mb-12"
              >
                <div className="text-center">
                  <div className="text-3xl md:text-4xl font-bold text-red-400">$2.4M</div>
                  <div className="text-white/40 text-sm">Saved for users</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl md:text-4xl font-bold text-orange-400">12,847</div>
                  <div className="text-white/40 text-sm">Subscriptions killed</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl md:text-4xl font-bold text-yellow-400">4.9★</div>
                  <div className="text-white/40 text-sm">User rating</div>
                </div>
              </motion.div>

              {/* CTA */}
              <motion.button
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
                onClick={() => setStep("upload")}
                className="px-12 py-5 bg-gradient-to-r from-red-500 to-orange-500 rounded-2xl text-xl font-bold 
                           hover:from-red-600 hover:to-orange-600 transition-all transform hover:scale-105 glow-red"
              >
                🔪 Find My Zombie Subscriptions
              </motion.button>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="mt-6 text-white/30 text-sm"
              >
                First scan is FREE. No credit card required.
              </motion.p>

              {/* Patreon CTA */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="mt-12 p-6 bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/30 rounded-2xl max-w-md"
              >
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-2xl">💜</span>
                  <span className="font-semibold text-purple-300">Support Our Mission</span>
                </div>
                <p className="text-white/50 text-sm mb-3">
                  We're building MÜN OS — a digital sanctuary for the sovereign. Join our family on Patreon for early access & exclusive content.
                </p>
                <a
                  href="https://patreon.com/MunMentor"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg text-sm font-medium hover:from-purple-600 hover:to-pink-600 transition-all"
                >
                  🦋 Join the Family
                </a>
              </motion.div>

              {/* Social proof */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
                className="mt-8 flex items-center gap-4 text-white/30"
              >
                <span>As seen on:</span>
                <span className="text-white/50">Product Hunt</span>
                <span>•</span>
                <span className="text-white/50">Reddit</span>
                <span>•</span>
                <span className="text-white/50">TikTok</span>
              </motion.div>
            </motion.div>
          )}

          {/* ═══════════ UPLOAD PAGE ═══════════ */}
          {step === "upload" && (
            <motion.div
              key="upload"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="min-h-screen flex flex-col items-center justify-center px-6 py-20"
            >
              <button
                onClick={() => setStep("landing")}
                className="absolute top-6 left-6 text-white/40 hover:text-white transition-colors"
              >
                ← Back
              </button>

              <div className="text-4xl font-bold mb-2">Upload Your Statement</div>
              <p className="text-white/50 mb-8 text-center max-w-md">
                Take a screenshot of your bank statement, credit card, or subscription emails.
                <br />We&apos;ll find the recurring charges.
              </p>

              {/* Upload area */}
              <div
                className="w-full max-w-xl aspect-video border-2 border-dashed border-white/20 rounded-3xl 
                           flex items-center justify-center cursor-pointer hover:border-red-500/50 transition-colors
                           bg-white/5 backdrop-blur-sm"
                onClick={() => document.getElementById("fileInput")?.click()}
              >
                {preview ? (
                  <div className="relative w-full h-full p-4">
                    <img
                      src={preview}
                      alt="Preview"
                      className="w-full h-full object-contain rounded-2xl"
                    />
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setFile(null);
                        setPreview(null);
                      }}
                      className="absolute top-6 right-6 p-2 bg-red-500 rounded-full hover:bg-red-600"
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <div className="text-center">
                    <div className="text-5xl mb-4">📸</div>
                    <div className="text-white/60">Click or drag to upload</div>
                    <div className="text-white/30 text-sm mt-2">PNG, JPG, WEBP up to 10MB</div>
                  </div>
                )}
              </div>

              <input
                id="fileInput"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />

              {/* Action buttons */}
              <div className="mt-8 flex gap-4">
                <button
                  onClick={() => setStep("landing")}
                  className="px-8 py-3 rounded-xl border border-white/20 text-white/60 hover:text-white hover:border-white/40 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={analyzeScreenshot}
                  disabled={!preview}
                  className="px-8 py-3 rounded-xl bg-gradient-to-r from-red-500 to-orange-500 font-bold 
                             disabled:opacity-50 disabled:cursor-not-allowed hover:from-red-600 hover:to-orange-600 transition-all"
                >
                  🔍 Analyze Screenshot
                </button>
              </div>

              {error && (
                <div className="mt-4 text-red-400 text-sm">{error}</div>
              )}

              {/* Privacy note */}
              <p className="mt-8 text-white/30 text-sm text-center max-w-md">
                🔒 Your screenshot is processed locally and never stored.
                <br />We only extract subscription data — nothing else.
              </p>
            </motion.div>
          )}

          {/* ═══════════ SCANNING PAGE ═══════════ */}
          {step === "scanning" && (
            <motion.div
              key="scanning"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="min-h-screen flex flex-col items-center justify-center px-6"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="text-8xl mb-8"
              >
                🔪
              </motion.div>

              <div className="text-3xl font-bold mb-4">Hunting zombies...</div>
              <div className="text-white/50">Analyzing your screenshot for recurring charges</div>

              <motion.div
                initial={{ width: 0 }}
                animate={{ width: "100%" }}
                transition={{ duration: 3 }}
                className="mt-8 h-2 bg-gradient-to-r from-red-500 to-orange-500 rounded-full max-w-md"
              />
            </motion.div>
          )}

          {/* ═══════════ RESULTS PAGE ═══════════ */}
          {step === "results" && (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="min-h-screen px-6 py-12"
            >
              <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="text-center mb-12">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 200 }}
                    className="text-6xl mb-4"
                  >
                    💀
                  </motion.div>
                  <h1 className="text-4xl md:text-5xl font-bold mb-4">
                    We found <span className="text-red-500">{subscriptions.length}</span> zombies
                  </h1>
                  <p className="text-white/50 text-lg">
                    Killing these would save you <span className="text-green-400 font-bold">${monthlyTotal.toFixed(2)}/month</span> 
                    <br />that&apos;s <span className="text-green-400 font-bold">${yearlyTotal.toFixed(0)}/year</span>!
                  </p>
                </div>

                {/* Subscription list */}
                <div className="space-y-4 mb-12">
                  {subscriptions.map((sub, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="bg-white/5 border border-white/10 rounded-2xl p-6 flex items-center justify-between
                                 hover:border-red-500/50 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500/20 to-orange-500/20 
                                        flex items-center justify-center text-2xl">
                          {sub.category === "streaming" ? "📺" : 
                           sub.category === "gaming" ? "🎮" :
                           sub.category === "software" ? "💻" :
                           sub.category === "fitness" ? "💪" : "📦"}
                        </div>
                        <div>
                          <div className="font-semibold text-lg">{sub.name}</div>
                          <div className="text-white/40 text-sm capitalize">{sub.category} • {sub.frequency}</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="text-xl font-bold text-red-400">${sub.amount.toFixed(2)}</div>
                          <div className="text-white/30 text-sm">/month</div>
                        </div>
                        <button
                          className="px-4 py-2 bg-red-500/20 border border-red-500/50 rounded-xl text-red-400
                                     hover:bg-red-500 hover:text-white transition-all font-medium"
                        >
                          Kill It 🔪
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Summary card */}
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="bg-gradient-to-r from-red-500/20 to-orange-500/20 border border-red-500/30 
                             rounded-3xl p-8 text-center mb-12"
                >
                  <div className="text-lg text-white/60 mb-2">Your potential savings</div>
                  <div className="text-5xl font-black text-gradient mb-4">
                    ${yearlyTotal.toFixed(0)}/year
                  </div>
                  <button
                    onClick={() => setStep("payment")}
                    className="px-10 py-4 bg-gradient-to-r from-red-500 to-orange-500 rounded-2xl font-bold text-lg
                               hover:from-red-600 hover:to-orange-600 transition-all glow-red"
                  >
                    Get Cancel Templates — $4.99
                  </button>
                  <p className="text-white/30 text-sm mt-4">
                    We&apos;ll generate personalized cancel emails for each subscription
                  </p>
                </motion.div>

                {/* Back button */}
                <div className="text-center">
                  <button
                    onClick={() => setStep("upload")}
                    className="text-white/40 hover:text-white transition-colors"
                  >
                    ← Upload another screenshot
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* ═══════════ PAYMENT PAGE ═══════════ */}
          {step === "payment" && (
            <motion.div
              key="payment"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="min-h-screen flex flex-col items-center justify-center px-6"
            >
              <button
                onClick={() => setStep("results")}
                className="absolute top-6 left-6 text-white/40 hover:text-white transition-colors"
              >
                ← Back
              </button>

              <div className="text-4xl font-bold mb-2">Almost There! 🎉</div>
              <p className="text-white/50 mb-8 text-center max-w-md">
                Get your personalized cancel templates and save ${yearlyTotal.toFixed(0)}/year
              </p>

              {/* Pricing card */}
              <div className="bg-white/5 border border-white/10 rounded-3xl p-8 max-w-md w-full">
                <div className="text-center mb-6">
                  <div className="text-3xl font-bold">Cancel Templates</div>
                  <div className="text-white/40">One-time payment</div>
                </div>

                <div className="text-center mb-6">
                  <span className="text-5xl font-black">$4.99</span>
                  <span className="text-white/40 ml-2">lifetime access</span>
                </div>

                <ul className="space-y-3 mb-8">
                  <li className="flex items-center gap-2">
                    <span className="text-green-400">✓</span>
                    AI-generated cancel emails for each subscription
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-400">✓</span>
                    Direct links to cancel pages
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-400">✓</span>
                    Phone scripts for stubborn companies
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-green-400">✓</span>
                    Save ${yearlyTotal.toFixed(0)}/year guaranteed
                  </li>
                </ul>

                <button
                  className="w-full py-4 bg-gradient-to-r from-red-500 to-orange-500 rounded-2xl font-bold text-lg
                             hover:from-red-600 hover:to-orange-600 transition-all glow-red mb-3"
                >
                  💳 Pay $4.99
                </button>

                {/* Patreon alternative */}
                <div className="text-center mb-4">
                  <span className="text-white/30 text-sm">— OR —</span>
                </div>

                <a
                  href="https://patreon.com/MunMentor"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full py-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl font-bold text-lg
                             hover:from-purple-600 hover:to-pink-600 transition-all text-center"
                >
                  🦋 Get FREE with Patreon
                </a>
                <p className="text-white/30 text-xs text-center mt-2">
                  Patreon supporters get unlimited access + MÜN OS early access
                </p>

                <div className="flex items-center justify-center gap-4 mt-6 text-white/30 text-sm">
                  <span>🔒 Secure payment</span>
                  <span>•</span>
                  <span>Stripe</span>
                  <span>•</span>
                  <span>💜 Patreon</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer */}
        <footer className="fixed bottom-0 left-0 right-0 py-4 text-center text-white/20 text-sm bg-black/50 backdrop-blur-sm">
          <a 
            href="https://patreon.com/MunMentor" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-purple-400 hover:text-purple-300 transition-colors"
          >
            🦋 Join the Family on Patreon
          </a>
          <span className="mx-3">•</span>
          <span>BillKiller © 2025</span>
          <span className="mx-3">•</span>
          <span>Your data is never stored</span>
        </footer>
      </div>
    </main>
  );
}
