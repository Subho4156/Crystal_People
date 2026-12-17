import { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';
import { ShieldCheck, User, Snowflake } from 'lucide-react';

export default function Login({ onLogin }) {
  const [users, setUsers] = useState([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchUsers() {
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .order('name', { ascending: true });

      if (error) {
        setError('Could not load team members from Supabase. Check your .env keys.');
        console.error(error);
      } else {
        setUsers(data || []);
        const firstEmployee = data?.find((u) => u.role === 'employee');
        if (firstEmployee) setSelectedEmployeeId(firstEmployee.id);
      }
      setLoading(false);
    }
    fetchUsers();
  }, []);

  const manager = users.find((u) => u.role === 'manager');
  const employees = users.filter((u) => u.role === 'employee');

  const handleEmployeeLogin = () => {
    const emp = employees.find((e) => e.id === selectedEmployeeId);
    if (emp) onLogin(emp);
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.brand}>
          <div style={styles.logoCircle}>
            <Snowflake size={24} color="#0284c7" />
          </div>
          <div>
            <h1 style={styles.title}>Crystal People</h1>
            <p style={styles.subtitle}>Monthly Performance Check-ins • Crystal Group</p>
          </div>
        </div>

        {loading ? (
          <p style={styles.infoText}>Connecting to Supabase...</p>
        ) : error ? (
          <p style={styles.errorText}>{error}</p>
        ) : (
          <div style={styles.actions}>
            {/* Manager Quick Login */}
            <div style={styles.roleBox}>
              <div style={styles.roleHeader}>
                <ShieldCheck size={18} color="#0284c7" />
                <span>Manager Portal</span>
              </div>
              <p style={styles.roleDesc}>
                Score team members (1–5) and get AI coaching on your written feedback.
              </p>
              <button
                style={styles.primaryBtn}
                onClick={() => onLogin(manager)}
                disabled={!manager}
              >
                Continue as {manager?.name || 'Manager'}
              </button>
            </div>

            <div style={styles.divider}>OR</div>

            {/* Employee Quick Login */}
            <div style={styles.roleBox}>
              <div style={styles.roleHeader}>
                <User size={18} color="#0f766e" />
                <span>Employee Portal</span>
              </div>
              <p style={styles.roleDesc}>
                View your monthly score history and manager feedback timeline.
              </p>
              <select
                style={styles.select}
                value={selectedEmployeeId}
                onChange={(e) => setSelectedEmployeeId(e.target.value)}
              >
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} — {emp.department}
                  </option>
                ))}
              </select>
              <button
                style={styles.secondaryBtn}
                onClick={handleEmployeeLogin}
                disabled={!selectedEmployeeId}
              >
                View My Timeline
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f1f5f9',
    padding: '20px',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  },
  card: {
    width: '100%',
    maxWidth: '460px',
    backgroundColor: '#ffffff',
    borderRadius: '14px',
    padding: '28px',
    boxShadow: '0 10px 30px rgba(15, 23, 42, 0.08)',
    border: '1px solid #e2e8f0',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '24px',
  },
  logoCircle: {
    width: '44px',
    height: '44px',
    borderRadius: '10px',
    backgroundColor: '#e0f2fe',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    margin: 0,
    fontSize: '22px',
    fontWeight: '700',
    color: '#0f172a',
  },
  subtitle: {
    margin: '2px 0 0',
    fontSize: '13px',
    color: '#64748b',
  },
  actions: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  roleBox: {
    backgroundColor: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    padding: '16px',
  },
  roleHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontWeight: '600',
    fontSize: '15px',
    color: '#0f172a',
    marginBottom: '6px',
  },
  roleDesc: {
    margin: '0 0 12px',
    fontSize: '13px',
    color: '#475569',
    lineHeight: '1.4',
  },
  select: {
    width: '100%',
    padding: '10px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    marginBottom: '10px',
    fontSize: '14px',
    backgroundColor: '#fff',
    color: '#0f172a',
  },
  primaryBtn: {
    width: '100%',
    padding: '11px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#0284c7',
    color: '#ffffff',
    fontWeight: '600',
    fontSize: '14px',
    cursor: 'pointer',
  },
  secondaryBtn: {
    width: '100%',
    padding: '11px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#0f766e',
    color: '#ffffff',
    fontWeight: '600',
    fontSize: '14px',
    cursor: 'pointer',
  },
  divider: {
    textAlign: 'center',
    fontSize: '12px',
    fontWeight: '600',
    color: '#94a3b8',
    letterSpacing: '0.08em',
  },
  infoText: {
    textAlign: 'center',
    color: '#475569',
    fontSize: '14px',
  },
  errorText: {
    color: '#dc2626',
    backgroundColor: '#fef2f2',
    padding: '12px',
    borderRadius: '8px',
    fontSize: '13px',
  },
};