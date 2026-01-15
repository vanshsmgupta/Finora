import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, ShoppingCart, Zap, Wifi, Phone, Car, Film, Shield, Plus, Trash2, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import api from '@/utils/api';

const defaultCategories = [
  { category: 'House rent', amount: 0, icon: Home, is_custom: false },
  { category: 'Groceries', amount: 0, icon: ShoppingCart, is_custom: false },
  { category: 'Electricity & Water', amount: 0, icon: Zap, is_custom: false },
  { category: 'Internet', amount: 0, icon: Wifi, is_custom: false },
  { category: 'Mobile recharge', amount: 0, icon: Phone, is_custom: false },
  { category: 'Transportation', amount: 0, icon: Car, is_custom: false },
  { category: 'Entertainment', amount: 0, icon: Film, is_custom: false },
  { category: 'Insurance', amount: 0, icon: Shield, is_custom: false }
];

const MonthlyExpenses = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [expenses, setExpenses] = useState(defaultCategories);
  const [customCategory, setCustomCategory] = useState('');
  const [customAmount, setCustomAmount] = useState('');

  useEffect(() => {
    loadExpenses();
  }, []);

  const loadExpenses = async () => {
    try {
      const response = await api.get('/monthly-expenses');
      if (response.data && response.data.expenses) {
        // Merge with default categories
        const loaded = response.data.expenses.map((exp) => {
          const defaultCat = defaultCategories.find((d) => d.category === exp.category);
          return {
            ...exp,
            icon: defaultCat?.icon || Plus
          };
        });
        setExpenses(loaded);
      }
    } catch (error) {
      console.error('Failed to load expenses:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateAmount = (index, value) => {
    const newExpenses = [...expenses];
    newExpenses[index].amount = parseFloat(value) || 0;
    setExpenses(newExpenses);
  };

  const addCustomExpense = () => {
    if (!customCategory || !customAmount) {
      toast.error('Please enter category name and amount');
      return;
    }
    setExpenses([...expenses, {
      category: customCategory,
      amount: parseFloat(customAmount),
      icon: Plus,
      is_custom: true
    }]);
    setCustomCategory('');
    setCustomAmount('');
    toast.success('Custom expense added');
  };

  const removeExpense = (index) => {
    const newExpenses = expenses.filter((_, i) => i !== index);
    setExpenses(newExpenses);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const expenseItems = expenses.map(({ icon, ...rest }) => rest);
      await api.put('/monthly-expenses', expenseItems);
      toast.success('Monthly expenses saved successfully!');
      navigate('/recommendations');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to save expenses');
    } finally {
      setSaving(false);
    }
  };

  const total = expenses.reduce((sum, exp) => sum + (exp.amount || 0), 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
        <div className="text-gray-400">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] py-12 px-6">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-4xl font-heading font-bold mb-3">Monthly Expenses</h1>
          <p className="text-gray-400 text-lg">Enter your fixed monthly expenses to get personalized investment recommendations</p>
        </motion.div>

        {/* Expense Cards */}
        <div className="space-y-4 mb-8">
          {expenses.map((expense, index) => {
            const Icon = expense.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="p-6 rounded-2xl bg-[#121212] border border-gray-800 hover:border-gray-700 transition-all"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4 flex-1">
                    <div className="w-12 h-12 rounded-xl bg-[#007AFF]/10 flex items-center justify-center">
                      <Icon className="w-6 h-6 text-[#007AFF]" />
                    </div>
                    <div className="flex-1">
                      <Label className="text-white font-medium">{expense.category}</Label>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="relative">
                      <span className="absolute left-3 top-3 text-gray-500">₹</span>
                      <Input
                        type="number"
                        placeholder="0"
                        data-testid={`expense-${expense.category.toLowerCase().replace(/\s+/g, '-')}-input`}
                        value={expense.amount || ''}
                        onChange={(e) => updateAmount(index, e.target.value)}
                        className="w-40 pl-8 bg-[#1A1A1A] border-gray-700 text-white h-10"
                      />
                    </div>
                    {expense.is_custom && (
                      <Button
                        variant="ghost"
                        size="icon"
                        data-testid={`expense-${expense.category.toLowerCase().replace(/\s+/g, '-')}-delete-btn`}
                        onClick={() => removeExpense(index)}
                        className="text-gray-500 hover:text-red-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Add Custom Expense */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 rounded-2xl bg-[#121212] border-2 border-dashed border-gray-700 mb-8"
        >
          <h3 className="text-lg font-medium text-white mb-4">Add Custom Expense</h3>
          <div className="flex items-end space-x-4">
            <div className="flex-1 space-y-2">
              <Label className="text-gray-300">Category Name</Label>
              <Input
                type="text"
                placeholder="e.g., Gym membership"
                data-testid="custom-expense-name-input"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                className="bg-[#1A1A1A] border-gray-700 text-white h-10"
              />
            </div>
            <div className="flex-1 space-y-2">
              <Label className="text-gray-300">Amount (₹)</Label>
              <Input
                type="number"
                placeholder="0"
                data-testid="custom-expense-amount-input"
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                className="bg-[#1A1A1A] border-gray-700 text-white h-10"
              />
            </div>
            <Button
              onClick={addCustomExpense}
              data-testid="custom-expense-add-btn"
              className="bg-[#007AFF] hover:bg-[#0066DD] text-white h-10 px-6"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add
            </Button>
          </div>
        </motion.div>

        {/* Total and Save */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 rounded-2xl bg-gradient-to-br from-[#007AFF]/20 via-transparent to-transparent border border-[#007AFF]/30"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-gray-400 mb-1">Total Monthly Expenses</p>
              <p className="text-4xl font-heading font-bold font-mono" data-testid="total-expenses">₹{total.toLocaleString()}</p>
            </div>
          </div>
          <Button
            onClick={handleSave}
            disabled={saving}
            data-testid="save-expenses-btn"
            className="w-full bg-[#007AFF] hover:bg-[#0066DD] text-white h-12 text-base font-medium"
          >
            {saving ? 'Saving...' : (
              <>
                <Save className="w-5 h-5 mr-2" />
                Save & Get AI Recommendations
              </>
            )}
          </Button>
        </motion.div>
      </div>
    </div>
  );
};

export default MonthlyExpenses;