import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, MessageSquareText, Image, LogOut } from 'lucide-react';

const Sidebar = () => {
  const location = useLocation();

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: MessageSquareText, label: 'Doc Chat', path: '/chat' },
    { icon: Image, label: 'Poster Studio', path: '/poster' },
  ];

  return (
    <div className="w-64 h-screen glass-panel rounded-none border-r border-glassBorder flex flex-col p-6 fixed left-0 top-0">
      <div className="flex items-center gap-3 mb-10 px-2">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center">
          <span className="font-bold text-white">D</span>
        </div>
        <h1 className="text-xl font-bold text-white tracking-tight">DocuMind AI</h1>
      </div>

      <nav className="flex-1 space-y-2">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
                isActive 
                  ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/10 text-cyan-400 border border-cyan-500/20' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <item.icon size={20} className={isActive ? 'text-cyan-400' : 'text-gray-500 group-hover:text-white'} />
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="pt-6 border-t border-glassBorder">
        <Link to="/" className="flex items-center gap-3 px-4 py-3 text-gray-400 hover:text-white transition-colors">
          <LogOut size={20} />
          <span>Sign Out</span>
        </Link>
      </div>
    </div>
  );
};

export default Sidebar;
