import { Activity, Calendar, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const Sidebar = ({ currentView, setCurrentView }) => {
  const { logout, currentUser } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out');
    } catch (error) {
      toast.error('Failed to logout');
    }
  };

  const navItems = [
    { id: 'dashboard', icon: Activity, label: 'Dashboard' },
    { id: 'schedule', icon: Calendar, label: 'Schedule' }
    // Removed Upload Schedule
  ];

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <Activity size={32} color="#60a5fa" />
          <div>
            <h1>Lab Control</h1>
            <p>IOTLAB - Sastra</p>
          </div>
        </div>
        <div className="system-status-card">
          <div className="flex items-center justify-between">
            <span className="text-sm">System Status</span>
            <span className="status-badge">Online</span>
          </div>
          <div className="text-xs text-gray mt-2">
            Active Lab: <span style={{ color: 'white' }}>IOTLAB</span>
          </div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => setCurrentView(item.id)}
            className={`nav-item ${currentView === item.id ? 'active' : ''}`}
          >
            <item.icon size={20} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="mb-4">
          <div className="text-sm" style={{ color: 'white' }}>{currentUser?.email}</div>
        </div>
        <button onClick={handleLogout} className="btn btn-danger btn-sm" style={{ width: '100%' }}>
          <LogOut size={16} />
          Logout
        </button>
        <div className="mt-4">
          <div>Lab Automation v2.1</div>
          <div>Last sync: Just now</div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;