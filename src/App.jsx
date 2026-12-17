import { useState } from 'react';
import Login from './components/Login';
import ManagerDashboard from './components/ManagerDashboard';
import EmployeeDashboard from './components/EmployeeDashboard';
import { LogOut, Snowflake } from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);

  if (!currentUser) {
    return <Login onLogin={setCurrentUser} />;
  }

  return (
    <div style={styles.appShell}>
      <header style={styles.header}>
        <div style={styles.brand}>
          <Snowflake size={20} color="#0284c7" />
          <span style={styles.brandText}>Crystal People</span>
          <span style={styles.roleBadge}>
            {currentUser.role === 'manager' ? 'Manager' : 'Employee'}
          </span>
        </div>

        <div style={styles.userSection}>
          <span style={styles.userName}>
            {currentUser.name} ({currentUser.department})
          </span>
          <button style={styles.logoutBtn} onClick={() => setCurrentUser(null)}>
            <LogOut size={15} />
            Switch User
          </button>
        </div>
      </header>

      <main style={styles.main}>
        {currentUser.role === 'manager' ? (
          <ManagerDashboard currentUser={currentUser} />
        ) : (
          <EmployeeDashboard currentUser={currentUser} />
        )}
      </main>
    </div>
  );
}

const styles = {
  appShell: {
    minHeight: '100vh',
    backgroundColor: '#f1f5f9',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  },
  header: {
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #e2e8f0',
    padding: '14px 24px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '12px',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  brandText: {
    fontWeight: '700',
    fontSize: '17px',
    color: '#0f172a',
  },
  roleBadge: {
    fontSize: '11px',
    fontWeight: '600',
    textTransform: 'uppercase',
    backgroundColor: '#e0f2fe',
    color: '#0369a1',
    padding: '3px 8px',
    borderRadius: '999px',
  },
  userSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  userName: {
    fontSize: '14px',
    color: '#334155',
    fontWeight: '500',
  },
  logoutBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '7px 12px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    backgroundColor: '#ffffff',
    color: '#334155',
    fontSize: '13px',
    fontWeight: '500',
    cursor: 'pointer',
  },
  main: {
    maxWidth: '960px',
    margin: '0 auto',
    padding: '28px 20px',
  },
};