import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { TrendingUp, PieChart, Target, Sparkles, ArrowRight, Shield, Brain, LineChart } from 'lucide-react';
import { Button } from '@/components/ui/button';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 glass">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center space-x-2"
            >
              <div className="w-10 h-10 bg-gradient-to-br from-[#007AFF] to-[#10B981] rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-heading font-bold">SmartMoney</span>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-x-4"
            >
              <Button
                variant="ghost"
                onClick={() => navigate('/auth')}
                data-testid="nav-login-btn"
                className="text-gray-300 hover:text-white"
              >
                Login
              </Button>
              <Button
                onClick={() => navigate('/auth')}
                data-testid="nav-signup-btn"
                className="bg-[#007AFF] hover:bg-[#0066DD] text-white rounded-full px-6"
              >
                Get Started
              </Button>
            </motion.div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        <div className="absolute inset-0 glow-effect opacity-30"></div>
        <div className="max-w-6xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center space-y-8"
          >
            <div className="inline-block">
              <span className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-[#007AFF]/10 border border-[#007AFF]/20 text-[#007AFF] text-sm font-medium">
                <Sparkles className="w-4 h-4" />
                <span>AI-Powered Financial Intelligence</span>
              </span>
            </div>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-heading font-bold tracking-tight leading-none">
              Master Your Money,
              <br />
              <span className="bg-gradient-to-r from-[#007AFF] to-[#10B981] bg-clip-text text-transparent">
                Grow Your Wealth
              </span>
            </h1>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed">
              Track expenses, get AI-driven investment recommendations, and achieve your financial goals with intelligent insights tailored to your lifestyle.
            </p>
            <div className="flex items-center justify-center space-x-4 pt-4">
              <Button
                onClick={() => navigate('/auth')}
                data-testid="hero-get-started-btn"
                className="bg-[#007AFF] hover:bg-[#0066DD] text-white text-lg px-8 py-6 rounded-full"
              >
                Start Free <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button
                variant="outline"
                data-testid="hero-learn-more-btn"
                className="border-gray-700 text-white hover:bg-white/5 text-lg px-8 py-6 rounded-full"
              >
                Learn More
              </Button>
            </div>
          </motion.div>
        </div>

        {/* Hero Image */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="max-w-5xl mx-auto mt-16 relative"
        >
          <div className="relative rounded-2xl overflow-hidden border border-gray-800 shadow-2xl">
            <img
              src="https://images.unsplash.com/photo-1643483189749-7b4cbfb7f8f0?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBjaXR5JTIwc2t5bGluZSUyMG5pZ2h0fGVufDB8fHx8MTc2ODQ3MDg2OHww&ixlib=rb-4.1.0&q=85"
              alt="Dashboard preview"
              className="w-full h-auto"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-transparent"></div>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-6 bg-gradient-to-b from-transparent to-[#121212]/50">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl sm:text-5xl font-heading font-bold mb-4">
              Everything You Need to Build Wealth
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Powerful features designed to simplify your financial journey
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: Brain,
                title: 'AI Recommendations',
                description: 'Get personalized investment advice based on your income, expenses, and goals',
                color: '#007AFF'
              },
              {
                icon: PieChart,
                title: 'Expense Tracking',
                description: 'Track daily expenses and understand where your money goes',
                color: '#10B981'
              },
              {
                icon: LineChart,
                title: 'Smart Analytics',
                description: 'Visual dashboards with insights into your financial health',
                color: '#F59E0B'
              },
              {
                icon: Shield,
                title: 'Secure & Private',
                description: 'Bank-level encryption keeps your financial data safe',
                color: '#8B5CF6'
              }
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                data-testid={`feature-card-${index}`}
                className="p-8 rounded-2xl bg-[#121212] border border-gray-800 hover:border-gray-700 hover:shadow-lg transition-all duration-300"
              >
                <div
                  className="w-14 h-14 rounded-xl flex items-center justify-center mb-6"
                  style={{ backgroundColor: `${feature.color}20` }}
                >
                  <feature.icon className="w-7 h-7" style={{ color: feature.color }} />
                </div>
                <h3 className="text-xl font-heading font-semibold mb-3">{feature.title}</h3>
                <p className="text-gray-400 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto text-center p-12 rounded-3xl bg-gradient-to-br from-[#007AFF]/20 via-[#10B981]/10 to-transparent border border-[#007AFF]/30"
        >
          <h2 className="text-4xl sm:text-5xl font-heading font-bold mb-6">
            Ready to Take Control?
          </h2>
          <p className="text-gray-300 text-lg mb-8 max-w-2xl mx-auto">
            Join thousands of users who are building wealth with AI-powered financial planning
          </p>
          <Button
            onClick={() => navigate('/auth')}
            data-testid="cta-get-started-btn"
            className="bg-[#007AFF] hover:bg-[#0066DD] text-white text-lg px-10 py-6 rounded-full"
          >
            Get Started for Free <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-8 px-6">
        <div className="max-w-7xl mx-auto text-center text-gray-500">
          <p>&copy; 2025 SmartMoney. Built with AI for smarter financial decisions.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;