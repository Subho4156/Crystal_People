import { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';
import { Calendar, MessageSquare, TrendingUp, Inbox } from 'lucide-react';

export default function EmployeeDashboard({ currentUser }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadReviews() {
      setLoading(true);
      const { data, error } = await supabase
        .from('reviews')
        .select('*')
        .eq('employee_id', currentUser.id)
        .order('review_month', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) {
        setError(error.message);
      } else {
        setReviews(data || []);
      }
      setLoading(false);
    }

    if (currentUser?.id) {
      loadReviews();
    }
  }, [currentUser]);

  const getScoreColor = (score) => {
    if (score >= 4) return { bg: '#dcfce7', text: '#166534', border: '#bbf7d0' };
    if (score === 3) return { bg: '#fef3c7', text: '#92400e', border: '#fde68a' };
    return { bg: '#fee2e2', text: '#991b1b', border: '#fecaca' };
  };

  const formatMonth = (monthStr) => {
    if (!monthStr) return 'Unknown Month';
    const [year, month] = monthStr.split('-');
    const date = new Date(Number(year), Number(month) - 1, 1);
    return date.toLocaleString('en-US', { month: 'long', year: 'numeric' });
  };

  const overallAverage =
    reviews.length > 0
      ? (
          reviews.reduce(
            (sum, r) => sum + (r.output_quality + r.attendance + r.teamwork) / 3,
            0
          ) / reviews.length
        ).toFixed(1)
      : null;

  return (
    <div style={styles.container}>
      {/* Summary Header */}
      <div style={styles.summaryCard}>
        <div>
          <h2 style={styles.heading}>Your Performance Timeline</h2>
          <p style={styles.subheading}>
            Monthly check-in history and manager feedback for {currentUser.name}.
          </p>
        </div>

        <div style={styles.statBox}>
          <TrendingUp size={18} color="#0284c7" />
          <div>
            <div style={styles.statLabel}>Overall Avg</div>
            <div style={styles.statValue}>
              {overallAverage ? `${overallAverage} / 5` : '—'}
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div style={styles.emptyBox}>Loading your reviews...</div>
      ) : error ? (
        <div style={styles.errorBox}>{error}</div>
      ) : reviews.length === 0 ? (
        <div style={styles.emptyBox}>
          <Inbox size={32} color="#94a3b8" />
          <p style={styles.emptyTitle}>No reviews yet</p>
          <p style={styles.emptyDesc}>
            Once your manager submits a monthly check-in, it will appear here in your timeline.
          </p>
        </div>
      ) : (
        <div style={styles.timeline}>
          {reviews.map((review) => {
            const avg = (
              (review.output_quality + review.attendance + review.teamwork) /
              3
            ).toFixed(1);

            return (
              <div key={review.id} style={styles.timelineItem}>
                <div style={styles.timelineDot} />

                <div style={styles.reviewCard}>
                  <div style={styles.reviewHeader}>
                    <div style={styles.monthTitle}>
                      <Calendar size={16} color="#0284c7" />
                      {formatMonth(review.review_month)}
                    </div>
                    <span style={styles.avgBadge}>Avg: {avg} / 5</span>
                  </div>

                  <div style={styles.scoresRow}>
                    <ScoreBadge
                      label="Output Quality"
                      score={review.output_quality}
                      colors={getScoreColor(review.output_quality)}
                    />
                    <ScoreBadge
                      label="Attendance"
                      score={review.attendance}
                      colors={getScoreColor(review.attendance)}
                    />
                    <ScoreBadge
                      label="Teamwork"
                      score={review.teamwork}
                      colors={getScoreColor(review.teamwork)}
                    />
                  </div>

                  <div style={styles.commentBox}>
                    <div style={styles.commentLabel}>
                      <MessageSquare size={14} color="#64748b" />
                      Manager Feedback
                    </div>
                    <p style={styles.commentText}>{review.comment}</p>
                  </div>

                  <div style={styles.timestamp}>
                    Recorded on{' '}
                    {new Date(review.created_at).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ScoreBadge({ label, score, colors }) {
  return (
    <div
      style={{
        ...styles.scoreBadge,
        backgroundColor: colors.bg,
        color: colors.text,
        borderColor: colors.border,
      }}
    >
      <span style={styles.badgeLabel}>{label}</span>
      <span style={styles.badgeValue}>{score}/5</span>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  summaryCard: {
    backgroundColor: '#ffffff',
    borderRadius: '14px',
    padding: '24px 28px',
    border: '1px solid #e2e8f0',
    boxShadow: '0 6px 20px rgba(15, 23, 42, 0.05)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '16px',
  },
  heading: {
    margin: 0,
    fontSize: '20px',
    fontWeight: '700',
    color: '#0f172a',
  },
  subheading: {
    margin: '4px 0 0',
    fontSize: '14px',
    color: '#64748b',
  },
  statBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    backgroundColor: '#f0f9ff',
    border: '1px solid #bae6fd',
    padding: '10px 16px',
    borderRadius: '10px',
  },
  statLabel: {
    fontSize: '11px',
    textTransform: 'uppercase',
    fontWeight: '700',
    color: '#0369a1',
    letterSpacing: '0.04em',
  },
  statValue: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#0f172a',
  },
  timeline: {
    position: 'relative',
    paddingLeft: '26px',
    borderLeft: '2px solid #cbd5e1',
    display: 'flex',
    flexDirection: 'column',
    gap: '18px',
    marginLeft: '10px',
  },
  timelineItem: {
    position: 'relative',
  },
  timelineDot: {
    position: 'absolute',
    left: '-34px',
    top: '22px',
    width: '12px',
    height: '12px',
    borderRadius: '50%',
    backgroundColor: '#0284c7',
    border: '2px solid #f1f5f9',
  },
  reviewCard: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    padding: '20px',
    border: '1px solid #e2e8f0',
    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.04)',
  },
  reviewHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '14px',
    flexWrap: 'wrap',
    gap: '8px',
  },
  monthTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '16px',
    fontWeight: '700',
    color: '#0f172a',
  },
  avgBadge: {
    fontSize: '13px',
    fontWeight: '700',
    color: '#0369a1',
    backgroundColor: '#e0f2fe',
    padding: '4px 10px',
    borderRadius: '999px',
  },
  scoresRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '10px',
    marginBottom: '14px',
  },
  scoreBadge: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '8px 12px',
    borderRadius: '8px',
    border: '1px solid',
    fontSize: '13px',
    fontWeight: '600',
  },
  badgeLabel: {
    fontWeight: '500',
  },
  badgeValue: {
    fontWeight: '700',
  },
  commentBox: {
    backgroundColor: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    padding: '12px',
  },
  commentLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '11px',
    fontWeight: '700',
    textTransform: 'uppercase',
    color: '#64748b',
    marginBottom: '4px',
  },
  commentText: {
    margin: 0,
    fontSize: '14px',
    color: '#1e293b',
    lineHeight: '1.5',
  },
  timestamp: {
    marginTop: '10px',
    fontSize: '12px',
    color: '#94a3b8',
    textAlign: 'right',
  },
  emptyBox: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    padding: '40px 20px',
    textAlign: 'center',
    border: '1px dashed #cbd5e1',
    color: '#64748b',
  },
  emptyTitle: {
    margin: '10px 0 4px',
    fontWeight: '600',
    color: '#334155',
  },
  emptyDesc: {
    margin: 0,
    fontSize: '13px',
  },
  errorBox: {
    backgroundColor: '#fef2f2',
    color: '#dc2626',
    padding: '14px',
    borderRadius: '8px',
    fontSize: '14px',
  },
};