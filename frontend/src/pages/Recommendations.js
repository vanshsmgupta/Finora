import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { TrendingUp, PieChart, Shield, Wallet, ArrowRight, Sparkles, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import api from '@/utils/api';

const Recommendations = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [recommendation, setRecommendation] = useState(null);

  useEffect(() => {
    loadRecommendation();
  }, []);

  const loadRecommendation = async () => {
    try {
      const response = await api.get('/recommendations/latest');
      if (response.data) {
        setRecommendation(response.data);
      }
    } catch (error) {
      console.error('Failed to load recommendation:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateRecommendation = async () => {
    setGenerating(true);
    try {
      const response = await api.post('/recommendations');
      setRecommendation(response.data);
      toast.success('AI recommendations generated!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to generate recommendations');
    } finally {
      setGenerating(false);
    }
  };

  const getRecommendationCards = () => {
    if (!recommendation || !recommendation.recommendations) return [];

    const recs = recommendation.recommendations;
    const cards = [];

    // Parse AI recommendations
    if (recs.emergency_fund) {
      cards.push({
        title: 'Emergency Fund',
        icon: Shield,
        color: '#10B981',
        percentage: recs.emergency_fund.allocation_percentage || 0,
        amount: recs.emergency_fund.monthly_amount || 0,
        reasoning: recs.emergency_fund.reasoning || '',
        details: recs.emergency_fund.target_amount ? `Target: ₹${recs.emergency_fund.target_amount.toLocaleString()}` : ''
      });
    }

    if (recs.equity_stocks) {
      cards.push({
        title: 'Equity/Stocks',
        icon: TrendingUp,
        color: '#007AFF',
        percentage: recs.equity_stocks.allocation_percentage || 0,
        amount: recs.equity_stocks.monthly_amount || 0,
        reasoning: recs.equity_stocks.reasoning || '',
        details: recs.equity_stocks.expected_returns || ''
      });
    }

    if (recs.mutual_funds) {
      cards.push({
        title: 'Mutual Funds',
        icon: PieChart,
        color: '#8B5CF6',
        percentage: recs.mutual_funds.allocation_percentage || 0,
        amount: recs.mutual_funds.monthly_amount || 0,
        reasoning: recs.mutual_funds.reasoning || '',
        details: recs.mutual_funds.expected_returns || ''
      });
    }

    if (recs.insurance) {
      cards.push({
        title: 'Insurance',
        icon: Shield,
        color: '#F59E0B',
        percentage: recs.insurance.allocation_percentage || 0,
        amount: recs.insurance.monthly_amount || 0,
        reasoning: recs.insurance.reasoning || '',
        details: recs.insurance.coverage_recommended || ''
      });
    }

    if (recs.savings) {
      cards.push({
        title: 'Savings',
        icon: Wallet,
        color: '#10B981',
        percentage: recs.savings.allocation_percentage || 0,
        amount: recs.savings.monthly_amount || 0,
        reasoning: recs.savings.reasoning || '',
        details: recs.savings.expected_returns || ''
      });
    }

    return cards;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
        <div className="text-gray-400">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] py-12 px-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-[#007AFF]/20 flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-[#007AFF]" />
            </div>
            <h1 className="text-4xl font-heading font-bold">AI Investment Recommendations</h1>
          </div>
          <p className="text-gray-400 text-lg">Personalized investment strategy based on your financial profile</p>
        </motion.div>

        {!recommendation ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center p-12 rounded-3xl bg-[#121212] border border-gray-800"
          >
            <div className="w-20 h-20 rounded-full bg-[#007AFF]/20 flex items-center justify-center mx-auto mb-6">
              <Sparkles className="w-10 h-10 text-[#007AFF]" />
            </div>
            <h2 className="text-2xl font-heading font-bold mb-3">Generate Your AI Recommendations</h2>
            <p className="text-gray-400 mb-8 max-w-md mx-auto">
              Our AI will analyze your income, expenses, and financial goals to create a personalized investment plan
            </p>
            <Button
              onClick={generateRecommendation}
              disabled={generating}
              data-testid="generate-recommendations-btn"
              className="bg-[#007AFF] hover:bg-[#0066DD] text-white px-8 py-6 text-base"
            >
              {generating ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  Generate Recommendations
                  <ArrowRight className="ml-2 w-5 h-5" />
                </>
              )}
            </Button>
          </motion.div>
        ) : (
          <>
            {/* Disposable Income */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-8 rounded-3xl bg-gradient-to-br from-[#007AFF]/20 via-transparent to-transparent border border-[#007AFF]/30 mb-8"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 mb-2">Available for Investment</p>
                  <p className="text-5xl font-heading font-bold font-mono" data-testid="disposable-income">
                    ₹{recommendation.disposable_income.toLocaleString()}
                  </p>
                  <p className="text-gray-400 mt-2 text-sm">per month</p>
                </div>
                <Button
                  onClick={generateRecommendation}
                  disabled={generating}
                  data-testid="regenerate-recommendations-btn"
                  variant="outline"
                  className="border-gray-700 text-white hover:bg-white/5"
                >
                  {generating ? 'Generating...' : 'Regenerate'}
                </Button>
              </div>
            </motion.div>

            {/* Recommendation Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {getRecommendationCards().map((card, index) => {
                const Icon = card.icon;
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    data-testid={`recommendation-card-${card.title.toLowerCase().replace(/\s+/g, '-')}`}
                    className="tracing-beam-card p-6 rounded-2xl bg-[#121212] border border-gray-800 hover:border-gray-700 transition-all"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: `${card.color}20` }}
                      >
                        <Icon className="w-6 h-6" style={{ color: card.color }} />
                      </div>
                      <div className="text-right">
                        <p className="text-3xl font-heading font-bold" style={{ color: card.color }}>
                          {card.percentage}%
                        </p>
                      </div>
                    </div>
                    <h3 className="text-xl font-heading font-semibold text-white mb-2">{card.title}</h3>
                    <p className="text-2xl font-mono font-bold text-white mb-3">
                      ₹{card.amount.toLocaleString()}
                      <span className="text-sm text-gray-400 font-normal">/month</span>
                    </p>
                    <p className="text-gray-400 text-sm mb-2">{card.reasoning}</p>
                    {card.details && (
                      <p className="text-xs text-gray-500 pt-2 border-t border-gray-800">{card.details}</p>
                    )}
                  </motion.div>
                );
              })}
            </div>

            {/* AI Explanation */}
            {recommendation.ai_explanation && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-8 rounded-3xl bg-[#121212] border border-gray-800 mb-8"
              >
                <h3 className="text-xl font-heading font-semibold text-white mb-4 flex items-center">
                  <Sparkles className="w-5 h-5 mr-2 text-[#007AFF]" />
                  AI Insights
                </h3>
                <div className="text-gray-400 whitespace-pre-line" data-testid="ai-explanation">
                  {typeof recommendation.ai_explanation === 'string' 
                    ? recommendation.ai_explanation 
                    : JSON.stringify(recommendation.ai_explanation, null, 2)}
                </div>
              </motion.div>
            )}

            {/* Action Button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center"
            >
              <Button
                onClick={() => navigate('/dashboard')}
                data-testid="go-to-dashboard-btn"
                className="bg-[#007AFF] hover:bg-[#0066DD] text-white px-8 py-6 text-base"
              >
                Go to Dashboard
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </motion.div>
          </>
        )}
      </div>
    </div>
  );
};

export default Recommendations;