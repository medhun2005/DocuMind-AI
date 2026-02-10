import { motion } from 'framer-motion';
import { FileText, Image, Clock, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  return (
    <div>
      <header className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Welcome back, User</h1>
        <p className="text-gray-400">Here's what's happening with your workspace.</p>
      </header>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {[
          { label: "Documents Processed", value: "12", icon: FileText, color: "text-blue-400" },
          { label: "Posters Generated", value: "8", icon: Image, color: "text-purple-400" },
          { label: "AI Credits Left", value: "850", icon: Clock, color: "text-green-400" }
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-panel p-6 flex items-center justify-between"
          >
            <div>
              <p className="text-gray-400 text-sm font-medium mb-1">{stat.label}</p>
              <h3 className="text-3xl font-bold">{stat.value}</h3>
            </div>
            <div className={`p-3 rounded-xl bg-white/5 ${stat.color}`}>
              <stat.icon size={24} />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions */}
      <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link to="/chat" className="glass-panel p-6 group hover:border-cyan-500/30 transition-all cursor-pointer relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity text-cyan-400">
            <ArrowUpRight />
          </div>
          <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500/20 to-cyan-500/20 text-cyan-400 flex items-center justify-center mb-4">
            <FileText size={24} />
          </div>
          <h3 className="text-xl font-bold mb-2">Analyze a Document</h3>
          <p className="text-gray-400">Upload a new PDF and start a chat session.</p>
        </Link>

        <Link to="/poster" className="glass-panel p-6 group hover:border-purple-500/30 transition-all cursor-pointer relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity text-purple-400">
            <ArrowUpRight />
          </div>
          <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20 text-purple-400 flex items-center justify-center mb-4">
            <Image size={24} />
          </div>
          <h3 className="text-xl font-bold mb-2">Create New Poster</h3>
          <p className="text-gray-400">Generate a high-quality marketing asset.</p>
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;
