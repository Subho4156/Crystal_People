import { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';
import { analyzeReview } from './AiHelper';
import { Sparkles, CheckCircle2, AlertTriangle, Send, Lightbulb } from 'lucide-react';

export default function ManagerDashboard() {
  const [employees, setEmployees] = useState([]);
  const [employeeId, setEmployeeId] = useState('');
  const [reviewMonth, setReviewMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  const [outputQuality, setOutputQuality] = useState(3);
  const [attendance, setAttendance] = useState(4);
  const [teamwork, setTeamwork] = useState(3);
  const [comment, setComment] = useState('');

  const [aiResult, setAiResult] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    async function loadEmployees() {
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .eq('role', 'employee')
        .order('name', { ascending: true });

      if (!error && data?.length) {
        setEmployees(data);
        setEmployeeId(data[0].id);
      }
    }
    loadEmployees();
  }, []);

  const selectedEmployee = employees.find((e) => e.id === employeeId);

  const handleAnalyze = async () => {
    setAiError('');
    setSuccessMsg('');
    if (!comment.trim()) {
      setAiError('Write a draft comment first so the AI Coach can review it.');
      return;
    }

    setAiLoading(true);
    try {
      const result = await analyzeReview({
        employeeName: selectedEmployee?.name || 'Employee',
        outputQuality,
        attendance,
        teamwork,
        comment,
      });
      setAiResult(result);
    } catch (err) {
      setAiError(err.message || 'Failed to analyze review.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleUseSuggested = () => {
    if (aiResult?.suggested_comment) {
      setComment(aiResult.suggested_comment);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setSuccessMsg('');

    if (!employeeId) {
      setSubmitError('Please select an employee.');
      return;
    }
    if (!comment.trim()) {
      setSubmitError('Please enter a written comment before submitting.');
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.from('reviews').insert([
      {
        employee_id: employeeId,
        review_month: reviewMonth,
        output_quality: Number(outputQuality),
        attendance: Number(attendance),
        teamwork: Number(teamwork),
        comment: comment.trim(),
      },
    ]);

    setSubmitting(false);

    if (error) {
      setSubmitError(error.message);
    } else {
      setSuccessMsg(`Review saved for ${selectedEmployee?.name} (${reviewMonth}).`);
      setComment('');
      setAiResult(null);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.heading}>Submit Monthly Performance Check-in</h2>
        <p style={styles.subheading}>
          Rate the employee from 1 (Needs Improvement) to 5 (Outstanding), then use the AI Coach to check consistency and clarity.
        </p>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.row}>
            <div style={styles.field}>
              <label style={styles.label}>Employee</label>
              <select
                style={styles.input}
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
              >
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} ({emp.department})
                  </option>
                ))}
              </select>
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Review Month</label>
              <input
                type="month"
                style={styles.input}
                value={reviewMonth}
                onChange={(e) => setReviewMonth(e.target.value)}
              />
            </div>
          </div>

          <div style={styles.scoresGrid}>
            <ScoreSelector
              label="Output Quality"
              value={outputQuality}
              onChange={setOutputQuality}
            />
            <ScoreSelector
              label="Attendance"
              value={attendance}
              onChange={setAttendance}
            />
            <ScoreSelector
              label="Teamwork"
              value={teamwork}
              onChange={setTeamwork}
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Written Comment</label>
            <textarea
              style={styles.textarea}
              rows={4}
              placeholder="Write your monthly feedback here... (Tip: Try writing something vague like 'good work' with a low score to test the AI Coach!)"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </div>

          <div style={styles.buttonRow}>
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={aiLoading}
              style={styles.aiBtn}
            >
              <Sparkles size={16} />
              {aiLoading ? 'Analyzing...' : 'Analyze with AI Coach'}
            </button>

            <button
              type="submit"
              disabled={submitting}
              style={styles.submitBtn}
            >
              <Send size={16} />
              {submitting ? 'Saving...' : 'Submit Review'}
            </button>
          </div>

          {aiError && <div style={styles.errorBox}>{aiError}</div>}
          {submitError && <div style={styles.errorBox}>{submitError}</div>}
          {successMsg && (
            <div style={styles.successBox}>
              <CheckCircle2 size={16} />
              {successMsg}
            </div>
          )}
        </form>

        {/* AI Coach Feedback Panel */}
        {aiResult && (
          <div style={styles.aiPanel}>
            <div style={styles.aiPanelHeader}>
              <Sparkles size={18} color="#7c3aed" />
              <span>AI Review Coach Insights</span>
            </div>

            <div style={styles.aiSection}>
              <div style={styles.aiLabel}>
                <AlertTriangle size={14} color="#d97706" />
                Consistency Check
              </div>
              <p style={styles.aiText}>{aiResult.consistency_check}</p>
            </div>

            <div style={styles.aiSection}>
              <div style={styles.aiLabel}>
                <Lightbulb size={14} color="#0284c7" />
                Specificity Tip
              </div>
              <p style={styles.aiText}>{aiResult.specificity_tip}</p>
            </div>

            <div style={styles.aiSection}>
              <div style={styles.aiLabel}>Suggested Rewrite</div>
              <div style={styles.suggestedBox}>{aiResult.suggested_comment}</div>
              <button
                type="button"
                onClick={handleUseSuggested}
                style={styles.useBtn}
              >
                Use This Comment
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ScoreSelector({ label, value, onChange }) {
  return (
    <div style={styles.scoreCard}>
      <div style={styles.scoreLabel}>{label}</div>
      <div style={styles.scoreButtons}>
        {[1, 2, 3, 4, 5].map((num) => (
          <button
            key={num}
            type="button"
            onClick={() => onChange(num)}
            style={{
              ...styles.scoreBtn,
              backgroundColor: value === num ? '#0284c7' : '#f1f5f9',
              color: value === num ? '#ffffff' : '#334155',
              borderColor: value === num ? '#0284c7' : '#cbd5e1',
            }}
          >
            {num}
          </button>
        ))}
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: '14px',
    padding: '28px',
    boxShadow: '0 6px 20px rgba(15, 23, 42, 0.05)',
    border: '1px solid #e2e8f0',
  },
  heading: {
    margin: 0,
    fontSize: '20px',
    fontWeight: '700',
    color: '#0f172a',
  },
  subheading: {
    margin: '6px 0 22px',
    fontSize: '14px',
    color: '#64748b',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '18px',
  },
  row: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '16px',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#334155',
  },
  input: {
    padding: '10px 12px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '14px',
    backgroundColor: '#fff',
    color: '#0f172a',
  },
  scoresGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '12px',
  },
  scoreCard: {
    backgroundColor: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    padding: '12px',
  },
  scoreLabel: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: '8px',
  },
  scoreButtons: {
    display: 'flex',
    gap: '6px',
  },
  scoreBtn: {
    flex: 1,
    padding: '8px 0',
    borderRadius: '6px',
    border: '1px solid',
    fontWeight: '600',
    fontSize: '14px',
    cursor: 'pointer',
  },
  textarea: {
    padding: '12px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '14px',
    fontFamily: 'inherit',
    resize: 'vertical',
  },
  buttonRow: {
    display: 'flex',
    gap: '12px',
    flexWrap: 'wrap',
  },
  aiBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '11px 18px',
    borderRadius: '8px',
    border: '1px solid #7c3aed',
    backgroundColor: '#f5f3ff',
    color: '#6d28d9',
    fontWeight: '600',
    fontSize: '14px',
    cursor: 'pointer',
  },
  submitBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '11px 22px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#0284c7',
    color: '#ffffff',
    fontWeight: '600',
    fontSize: '14px',
    cursor: 'pointer',
  },
  errorBox: {
    backgroundColor: '#fef2f2',
    color: '#dc2626',
    padding: '10px 14px',
    borderRadius: '8px',
    fontSize: '13px',
  },
  successBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: '#f0fdf4',
    color: '#15803d',
    padding: '10px 14px',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: '500',
  },
  aiPanel: {
    marginTop: '24px',
    backgroundColor: '#faf5ff',
    border: '1px solid #e9d5ff',
    borderRadius: '12px',
    padding: '18px',
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  },
  aiPanelHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontWeight: '700',
    fontSize: '15px',
    color: '#5b21b6',
  },
  aiSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  aiLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '12px',
    fontWeight: '700',
    textTransform: 'uppercase',
    color: '#475569',
    letterSpacing: '0.04em',
  },
  aiText: {
    margin: 0,
    fontSize: '14px',
    color: '#1e293b',
    lineHeight: '1.5',
  },
  suggestedBox: {
    backgroundColor: '#ffffff',
    border: '1px solid #d8b4fe',
    borderRadius: '8px',
    padding: '12px',
    fontSize: '14px',
    color: '#0f172a',
    lineHeight: '1.5',
  },
  useBtn: {
    alignSelf: 'flex-start',
    marginTop: '6px',
    padding: '7px 14px',
    borderRadius: '6px',
    border: 'none',
    backgroundColor: '#7c3aed',
    color: '#ffffff',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
  },
};