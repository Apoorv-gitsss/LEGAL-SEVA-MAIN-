"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Gavel, FileText, Scale, Users } from "lucide-react";
import Link from "next/link";
import { SignInButton, SignUpButton, UserButton, useAuth } from "@clerk/nextjs";

export default function Home() {
  const { scrollY } = useScroll();
  const { userId, isLoaded } = useAuth();
  
  const orbY = useTransform(scrollY, [0, 600], [0, -120]);
  
  const headerBg = useTransform(scrollY, [0, 50], ["rgba(10, 37, 64, 0)", "rgba(10, 37, 64, 0.8)"]);
  const headerY = useTransform(scrollY, [0, 50], [0, 8]);
  const headerBlur = useTransform(scrollY, [0, 50], ["blur(0px)", "blur(16px)"]);

  return (
    <div className="min-h-screen bg-[#0A2540] relative overflow-hidden">
      {/* Fixed Header with Levitation Effect */}
      <motion.header 
        style={{ 
          backgroundColor: headerBg, 
          y: headerY,
          backdropFilter: headerBlur,
          WebkitBackdropFilter: headerBlur, // for Safari support
        }}
        className="fixed top-0 left-0 right-0 z-50 border-b border-white/5"
      >
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl drop-shadow-md">⚖️</span>
            <span className="text-2xl font-bold text-white tracking-tight">
              Legal <span className="text-[#FF9933]">Sevaa</span>
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-white/80">
            <Link href="/" className="hover:text-[#FF9933] transition-colors">Home</Link>
            <Link href="/laws" className="hover:text-[#FF9933] transition-colors">Laws</Link>
            <Link href="/cases" className="hover:text-[#FF9933] transition-colors">Cases</Link>
            <Link href="/lawyers" className="hover:text-[#FF9933] transition-colors">Lawyers</Link>
            <Link href="/blog" className="hover:text-[#FF9933] transition-colors">Blog</Link>
          </nav>

          <div className="flex items-center gap-4">
            {isLoaded && !userId && (
              <>
                <SignInButton mode="modal">
                  <Button variant="ghost" className="text-white hover:text-[#FF9933] hover:bg-white/5 rounded-full px-6">
                    Login
                  </Button>
                </SignInButton>
                <SignUpButton mode="modal">
                  <Button className="bg-[#FF9933] hover:bg-orange-500 text-[#0A2540] font-semibold rounded-full px-6">
                    Sign Up
                  </Button>
                </SignUpButton>
              </>
            )}
            {isLoaded && userId && (
              <>
                <Link href="/dashboard">
                  <Button variant="ghost" className="text-white hover:text-[#FF9933] hover:bg-white/5 mr-2 rounded-full">
                    Dashboard
                  </Button>
                </Link>
                <UserButton />
              </>
            )}
          </div>
        </div>
      </motion.header>

      {/* Background floating orbs for anti-gravity feel */}
      <motion.div 
        style={{ y: orbY }}
        className="absolute top-40 left-1/4 w-96 h-96 bg-gradient-to-br from-[#FF9933] to-orange-400 rounded-full blur-[120px] opacity-30 pointer-events-none"
      />
      <motion.div 
        className="absolute bottom-20 right-1/4 w-80 h-80 bg-white rounded-full blur-[100px] opacity-10 pointer-events-none"
      />

      <div className="max-w-7xl mx-auto px-6 pt-40 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center min-h-[75vh]">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, y: 80 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
          >
            <div className="inline-flex items-center gap-3 bg-white/10 backdrop-blur px-6 py-3 rounded-full text-white mb-8 border border-white/20">
              ⚖️ India's AI Legal Assistant
            </div>

            <h1 className="text-7xl lg:text-8xl font-bold text-white leading-none tracking-tighter">
              Ask <span className="text-[#FF9933]">Legal Sevaa</span>
            </h1>

            <p className="mt-8 text-3xl text-white/90 max-w-lg">
              AI Legal Assistant for Every Indian
            </p>
            <p className="mt-4 text-xl text-white/70">
              Instant answers on BNS, IPC, Family Law, Property, Corporate and more.
            </p>

            <div className="mt-12">
              <Link href="/chat">
                <Button className="bg-[#FF9933] hover:bg-orange-500 text-[#0A2540] text-xl px-12 py-8 rounded-3xl font-semibold flex items-center gap-4 shadow-xl shadow-orange-500/50">
                  Start Free Chat Now
                  <ArrowRight className="w-7 h-7" />
                </Button>
              </Link>
            </div>

            <div className="mt-16 text-white/60 flex gap-8 text-sm">
              <div>3,00,000+ Indians helped</div>
              <div>24/7 AI Assistant</div>
              <div>All Indian Laws Covered</div>
            </div>
          </motion.div>

          {/* Right Side - Floating Anti-Gravity Orb */}
          <motion.div 
            style={{ y: orbY }}
            className="relative flex justify-center items-center pointer-events-none"
          >
            <motion.div
              animate={{
                y: [0, -40, 0],
                rotate: [0, 12, -12, 0],
              }}
              transition={{
                duration: 8,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="w-96 h-96 bg-gradient-to-br from-[#FF9933] via-orange-400 to-amber-300 rounded-full flex items-center justify-center shadow-2xl relative"
            >
              <div className="text-[180px] drop-shadow-2xl">⚖️</div>
              <div className="absolute inset-0 bg-white/30 rounded-full blur-3xl" />
            </motion.div>

            {/* Small floating icons */}
            <motion.div
              animate={{ y: [-20, 30, -20], x: [10, -15, 10] }}
              transition={{ duration: 7, repeat: Infinity }}
              className="absolute -top-12 -right-12 text-6xl bg-white/90 backdrop-blur rounded-3xl p-6 shadow-2xl"
            >
              📜
            </motion.div>
            <motion.div
              animate={{ y: [30, -25, 30] }}
              transition={{ duration: 6.5, repeat: Infinity, delay: 1 }}
              className="absolute -bottom-8 -left-16 text-6xl bg-white/90 backdrop-blur rounded-3xl p-6 shadow-2xl"
            >
              🏛️
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Feature Cards - Levitating */}
      <div className="max-w-7xl mx-auto px-6 pb-32 relative z-10 mt-12">
        <div className="grid md:grid-cols-4 gap-8">
          {[
            { icon: Gavel, title: "AI Legal Chat", desc: "Ask anything in English or Hindi" },
            { icon: FileText, title: "Document Analyzer", desc: "Upload & analyze contracts" },
            { icon: Scale, title: "Case Law Search", desc: "Supreme Court judgments" },
            { icon: Users, title: "Find Lawyers", desc: "Connect with verified advocates" },
          ].map((item, index) => (
            <motion.div
              key={index}
              whileHover={{ y: -25, scale: 1.05, rotate: 2 }}
              initial={{ opacity: 0, y: 60 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white/95 backdrop-blur-xl border border-white/30 rounded-3xl p-10 hover:shadow-2xl group cursor-pointer"
            >
              <item.icon className="w-14 h-14 text-[#FF9933] mb-6 group-hover:scale-110 transition-transform" />
              <h3 className="text-2xl font-semibold text-[#0A2540] mb-3">{item.title}</h3>
              <p className="text-[#0A2540]/70 leading-relaxed">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Disclaimer */}
      <div className="text-center py-12 text-white/60 text-sm border-t border-white/10">
        This is not legal advice. Consult a licensed advocate for professional counsel.
      </div>
    </div>
  );
}
