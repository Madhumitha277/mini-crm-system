import { useEffect, useState } from 'react';
import {
  FiUsers,
  FiInbox,
  FiPhoneCall,
  FiCheckCircle,
  FiXCircle,
  FiAlertTriangle,
  FiTrendingUp,
  FiStar,
} from 'react-icons/fi';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import StatCard from '../components/StatCard';
import { SkeletonCard } from '../components/Skeleton';
import RecentActivity from '../components/RecentActivity';
import UpcomingFollowups from '../components/UpcomingFollowups';
import LeadStatusPieChart from '../components/charts/LeadStatusPieChart';
import MonthlyBarChart from '../components/charts/MonthlyBarChart';
import SourceDoughnutChart from '../components/charts/SourceDoughnutChart';
import ConversionLineChart from '../components/charts/ConversionLineChart';
import { toast } from 'react-toastify';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [statsRes, analyticsRes] = await Promise.all([
          api.get('/leads/stats'),
          api.get('/leads/analytics'),
        ]);
        setStats(statsRes.data.data);
        setAnalytics(analyticsRes.data.data);
      } catch (err) {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  return (
    <div className="page">
      <div className="page-header">
        <h1>Dashboard</h1>
        <Link to="/leads/new" className="btn btn-primary">
          + Add Lead
        </Link>
      </div>

      <div className="stat-grid">
        {loading || !stats ? (
          Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)
        ) : (
          <>
            <StatCard label="Total Leads" value={stats.total} icon={<FiUsers />} accent="default" />
            <StatCard label="New Leads" value={stats.new} icon={<FiInbox />} accent="new" />
            <StatCard label="Contacted" value={stats.contacted} icon={<FiPhoneCall />} accent="contacted" />
            <StatCard label="Qualified" value={stats.qualified} icon={<FiStar />} accent="qualified" />
            <StatCard label="Converted" value={stats.converted} icon={<FiCheckCircle />} accent="converted" />
            <StatCard label="Lost" value={stats.lost} icon={<FiXCircle />} accent="lost" />
            <StatCard
              label="Conversion Rate"
              value={`${stats.conversionRate}%`}
              icon={<FiTrendingUp />}
              accent="converted"
              trend={stats.conversionRate}
              trendGood
            />
            <StatCard
              label="Overdue Follow-ups"
              value={stats.overdueFollowUps}
              icon={<FiAlertTriangle />}
              accent="lost"
              trend={stats.overdueFollowUps > 0 ? stats.overdueFollowUps : 0}
              trendGood={false}
            />
          </>
        )}
      </div>

      {!loading && stats?.overdueFollowUps > 0 && (
        <div className="alert-banner">
          <FiAlertTriangle />
          <span>
            You have <strong>{stats.overdueFollowUps}</strong> overdue follow-up
            {stats.overdueFollowUps > 1 ? 's' : ''}.
          </span>
          <Link to="/leads" className="alert-link">
            View leads →
          </Link>
        </div>
      )}

      {!loading && analytics && (
        <div className="chart-grid">
          <LeadStatusPieChart stats={stats} />
          <SourceDoughnutChart topSources={analytics.topSources} />
          <MonthlyBarChart data={analytics.monthlyLeads} />
          <ConversionLineChart data={analytics.monthlyConversions} />
        </div>
      )}

      {!loading && (
        <div className="details-grid">
          <RecentActivity activities={stats?.recentActivity || []} />
          <UpcomingFollowups stats={stats} />
        </div>
      )}
    </div>
  );
};

export default Dashboard;
