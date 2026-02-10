import { Link } from 'react-router-dom';
import { Bot, Image, Zap, ArrowRight, FileText } from 'lucide-react';
import { motion } from 'framer-motion';

const Landing = () => {
  return (
    <div className="min-h-screen bg-[#030712] text-white overflow-hidden relative">
      {/* Background Gradients */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-cyan-600/20 rounded-full blur-[120px]" />
      </div>

      {/* Navbar */}
      <nav className="relative z-10 max-w-7xl mx-auto px-6 py-6 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center">
            <span className="font-bold text-white">D</span>
          </div>
          <span className="text-xl font-bold tracking-tight">DocuMind AI</span>
        </div>
        <div className="flex gap-4">
          <Link to="/dashboard" className="px-5 py-2 rounded-full glass-panel hover:bg-white/10 transition-all font-medium">Log In</Link>
          <Link to="/dashboard" className="px-5 py-2 rounded-full btn-gradient">Get Started</Link>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative z-10 max-w-5xl mx-auto px-6 pt-20 pb-32 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="inline-block px-4 py-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 font-medium text-sm mb-6">
            New: AI Poster Studio is now live 🚀
          </div>
          <h1 className="text-5xl md:text-7xl font-bold mb-8 leading-tight">
            Unlock the Power of <br />
            <span className="text-gradient">Intelligent Documents</span>
          </h1>
          <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto">
            Chat with your PDFs, generate stunning visuals, and automate your workflow with our all-in-one AI platform.
          </p>
          
          <div className="flex justify-center gap-4">
            <Link to="/dashboard" className="px-8 py-4 rounded-full btn-gradient text-lg font-semibold flex items-center gap-2">
              Try DocuMind Free <ArrowRight size={20} />
            </Link>
          </div>
        </motion.div>

        {/* Feature Cards */}
        <div className="grid md:grid-cols-3 gap-6 mt-24 text-left">
          {[
            { icon: FileText, title: "Document Chat", desc: "Upload PDFs and get instant answers with citations." },
            { icon: Image, title: "Poster Studio", desc: "Create professional marketing assets in seconds." },
            { icon: Zap, title: "Real-time RAG", desc: "Advanced vector search for accurate information retrieval." }
          ].map((feature, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + (i * 0.1) }}
              className="glass-panel p-6 hover:border-cyan-500/30 transition-colors"
            >
              <div className="w-12 h-12 rounded-lg bg-white/5 flex items-center justify-center mb-4 text-cyan-400">
                <feature.icon size={24} />
              </div>
              <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
              <p className="text-gray-400">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Landing;
