import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown, Wallet, PieChart as PieIcon, Plus, LogOut, User, Settings, DollarSign } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import api from '@/utils/api';

const Dashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);
  const [user, setUser] = useState(null);
  const [showExpenseModal, setShowExpenseModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [analyticsRes, userRes] = await Promise.all([
        api.get('/analytics/dashboard'),
        api.get('/profile')
      ]);
      setAnalytics(analyticsRes.data);
      setUser(userRes.data);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/auth');
    toast.success('Logged out successfully');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
        <div className="space-y-4">
          <div className="w-16 h-16 border-4 border-[#007AFF] border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!analytics || analytics.error) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
        <div className="text-center p-12 rounded-3xl bg-[#121212] border border-gray-800 max-w-md">
          <h2 className="text-2xl font-heading font-bold mb-4">Complete Your Setup</h2>
          <p className="text-gray-400 mb-6">Please complete your financial profile to view the dashboard</p>
          <Button
            onClick={() => navigate('/onboarding')}
            data-testid="complete-setup-btn"
            className="bg-[#007AFF] hover:bg-[#0066DD] text-white"
          >
            Complete Profile
          </Button>
        </div>
      </div>
    );
  }

  // Prepare chart data
  const categoryData = Object.entries(analytics.category_expenses || {}).map(([name, value]) => ({
    name,
    value
  }));

  const incomeExpenseData = [
    { name: 'Income', amount: analytics.monthly_income },
    { name: 'Fixed Expenses', amount: analytics.fixed_expenses },
    { name: 'Variable Expenses', amount: analytics.variable_expenses },
    { name: 'Savings', amount: analytics.savings }
  ];

  const COLORS = ['#007AFF', '#10B981', '#F59E0B', '#8B5CF6', '#EF4444', '#06B6D4', '#EC4899'];

  const getHealthScoreColor = (score) => {
    if (score >= 70) return '#10B981';
    if (score >= 40) return '#F59E0B';
    return '#EF4444';
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A]">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 glass">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-to-br from-[#007AFF] to-[#10B981] rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-heading font-bold">SmartMoney</span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-400">Hi, {user?.name}</span>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleLogout}
                data-testid="logout-btn"
                className="text-gray-400 hover:text-white"
              >
                <LogOut className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-4xl font-heading font-bold mb-2">Financial Dashboard</h1>
          <p className="text-gray-400 text-lg">Your complete financial overview</p>
        </motion.div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            data-testid="metric-income"
            className="p-6 rounded-2xl bg-[#121212] border border-gray-800"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-[#10B981]/20 flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-[#10B981]" />
              </div>
            </div>
            <p className="text-gray-400 text-sm mb-1">Monthly Income</p>
            <p className="text-3xl font-heading font-bold font-mono">₹{analytics.monthly_income.toLocaleString()}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            data-testid="metric-expenses"
            className="p-6 rounded-2xl bg-[#121212] border border-gray-800"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-[#EF4444]/20 flex items-center justify-center">
                <TrendingDown className="w-6 h-6 text-[#EF4444]" />
              </div>
            </div>
            <p className="text-gray-400 text-sm mb-1">Total Expenses</p>
            <p className="text-3xl font-heading font-bold font-mono">₹{analytics.total_expenses.toLocaleString()}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            data-testid="metric-savings"
            className="p-6 rounded-2xl bg-[#121212] border border-gray-800"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-[#007AFF]/20 flex items-center justify-center">
                <Wallet className="w-6 h-6 text-[#007AFF]" />
              </div>
            </div>
            <p className="text-gray-400 text-sm mb-1">Savings</p>
            <p className="text-3xl font-heading font-bold font-mono">₹{analytics.savings.toLocaleString()}</p>
            <p className="text-xs text-gray-500 mt-1">{analytics.savings_rate}% savings rate</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            data-testid="metric-health-score"
            className="p-6 rounded-2xl bg-[#121212] border border-gray-800"
          >
            <div className="flex items-center justify-between mb-4">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: `${getHealthScoreColor(analytics.financial_health_score)}20` }}
              >
                <TrendingUp className="w-6 h-6" style={{ color: getHealthScoreColor(analytics.financial_health_score) }} />
              </div>
            </div>
            <p className="text-gray-400 text-sm mb-1">Health Score</p>
            <p className="text-3xl font-heading font-bold" style={{ color: getHealthScoreColor(analytics.financial_health_score) }}>
              {analytics.financial_health_score}/100
            </p>
          </motion.div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Income vs Expenses Bar Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-8 rounded-3xl bg-[#121212] border border-gray-800"
          >
            <h3 className="text-xl font-heading font-semibold mb-6">Income vs Expenses</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={incomeExpenseData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272A" />
                <XAxis dataKey="name" stroke="#888" />
                <YAxis stroke="#888" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1A1A1A', border: '1px solid #27272A', borderRadius: '8px' }}
                  labelStyle={{ color: '#fff' }}
                />
                <Bar dataKey="amount" fill="#007AFF" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Category Pie Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="p-8 rounded-3xl bg-[#121212] border border-gray-800"
          >
            <h3 className="text-xl font-heading font-semibold mb-6">Category-wise Expenses</h3>
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))
                    }
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1A1A1A', border: '1px solid #27272A', borderRadius: '8px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-64 text-gray-500">
                No expense data available
              </div>
            )}
          </motion.div>
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          <button
            onClick={() => navigate('/monthly-expenses')}
            data-testid="quick-action-monthly-expenses"
            className="p-6 rounded-2xl bg-[#121212] border border-gray-800 hover:border-[#007AFF] transition-all text-left group"
          >
            <div className="w-12 h-12 rounded-xl bg-[#007AFF]/20 flex items-center justify-center mb-4 group-hover:bg-[#007AFF]/30 transition-all">
              <PieIcon className="w-6 h-6 text-[#007AFF]" />
            </div>
            <h3 className="text-lg font-heading font-semibold mb-2">Update Monthly Expenses</h3>
            <p className="text-gray-400 text-sm">Modify your fixed monthly expenses</p>
          </button>

          <button
            onClick={() => navigate('/recommendations')}
            data-testid="quick-action-recommendations"
            className="p-6 rounded-2xl bg-[#121212] border border-gray-800 hover:border-[#10B981] transition-all text-left group"
          >
            <div className="w-12 h-12 rounded-xl bg-[#10B981]/20 flex items-center justify-center mb-4 group-hover:bg-[#10B981]/30 transition-all">
              <TrendingUp className="w-6 h-6 text-[#10B981]" />
            </div>
            <h3 className="text-lg font-heading font-semibold mb-2">View Recommendations</h3>
            <p className="text-gray-400 text-sm">See AI-powered investment advice</p>
          </button>

          <button
            onClick={() => toast.info('Add expense feature coming soon!')}
            data-testid="quick-action-add-expense"
            className="p-6 rounded-2xl bg-[#121212] border border-gray-800 hover:border-[#F59E0B] transition-all text-left group"
          >
            <div className="w-12 h-12 rounded-xl bg-[#F59E0B]/20 flex items-center justify-center mb-4 group-hover:bg-[#F59E0B]/30 transition-all">
              <Plus className="w-6 h-6 text-[#F59E0B]" />
            </div>
            <h3 className="text-lg font-heading font-semibold mb-2">Add Daily Expense</h3>
            <p className="text-gray-400 text-sm">Track your daily spending</p>
          </button>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;