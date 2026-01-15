import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, DollarSign, MapPin, Target, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import api from '@/utils/api';

const Onboarding = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    age: '',
    gender: '',
    monthly_salary: '',
    location: '',
    risk_appetite: '',
    financial_goals: []
  });

  const goals = [
    'Savings',
    'Wealth creation',
    'Retirement',
    'Short-term goals',
    'Emergency fund',
    'Debt reduction'
  ];

  const toggleGoal = (goal) => {
    setFormData((prev) => ({
      ...prev,
      financial_goals: prev.financial_goals.includes(goal)
        ? prev.financial_goals.filter((g) => g !== goal)
        : [...prev.financial_goals, goal]
    }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await api.put('/profile', {
        age: parseInt(formData.age),
        gender: formData.gender,
        monthly_salary: parseFloat(formData.monthly_salary),
        location: formData.location,
        risk_appetite: formData.risk_appetite,
        financial_goals: formData.financial_goals
      });
      toast.success('Profile created successfully!');
      navigate('/monthly-expenses');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to save profile');
    } finally {
      setLoading(false);
    }
  };

  const canProceed = () => {
    if (step === 1) {
      return formData.age && formData.gender && formData.monthly_salary;
    }
    if (step === 2) {
      return formData.location && formData.risk_appetite;
    }
    if (step === 3) {
      return formData.financial_goals.length > 0;
    }
    return false;
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] py-12 px-6">
      <div className="max-w-3xl mx-auto">
        {/* Progress Bar */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-4">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`flex items-center ${
                  s < 3 ? 'flex-1' : ''
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all ${
                    step >= s
                      ? 'bg-[#007AFF] text-white'
                      : 'bg-gray-800 text-gray-500'
                  }`}
                >
                  {s}
                </div>
                {s < 3 && (
                  <div
                    className={`flex-1 h-1 mx-4 rounded-full transition-all ${
                      step > s ? 'bg-[#007AFF]' : 'bg-gray-800'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between text-sm text-gray-400">
            <span>Personal Info</span>
            <span>Location & Risk</span>
            <span>Goals</span>
          </div>
        </div>

        {/* Form Card */}
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="p-8 lg:p-12 rounded-3xl bg-[#121212] border border-gray-800"
        >
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-3xl font-heading font-bold mb-2">Tell us about yourself</h2>
                <p className="text-gray-400">Help us personalize your financial journey</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="age" className="text-gray-300">Age</Label>
                <Input
                  id="age"
                  type="number"
                  placeholder="25"
                  data-testid="onboarding-age-input"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  className="bg-[#1A1A1A] border-gray-700 text-white h-12"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="gender" className="text-gray-300">Gender</Label>
                <Select value={formData.gender} onValueChange={(value) => setFormData({ ...formData, gender: value })}>
                  <SelectTrigger data-testid="onboarding-gender-select" className="bg-[#1A1A1A] border-gray-700 text-white h-12">
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1A1A1A] border-gray-700 text-white">
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                    <SelectItem value="Prefer not to say">Prefer not to say</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="salary" className="text-gray-300">Monthly Salary (₹)</Label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
                  <Input
                    id="salary"
                    type="number"
                    placeholder="50000"
                    data-testid="onboarding-salary-input"
                    value={formData.monthly_salary}
                    onChange={(e) => setFormData({ ...formData, monthly_salary: e.target.value })}
                    className="pl-11 bg-[#1A1A1A] border-gray-700 text-white h-12"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-3xl font-heading font-bold mb-2">Location & Risk Profile</h2>
                <p className="text-gray-400">This helps us provide region-specific advice</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="location" className="text-gray-300">Location (City/Country)</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
                  <Input
                    id="location"
                    type="text"
                    placeholder="Mumbai, India"
                    data-testid="onboarding-location-input"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="pl-11 bg-[#1A1A1A] border-gray-700 text-white h-12"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <Label className="text-gray-300">Risk Appetite</Label>
                <div className="grid grid-cols-1 gap-3">
                  {[
                    { value: 'Low', label: 'Low Risk', desc: 'Conservative, prefer stable returns' },
                    { value: 'Medium', label: 'Medium Risk', desc: 'Balanced approach to growth' },
                    { value: 'High', label: 'High Risk', desc: 'Aggressive, higher potential returns' }
                  ].map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      data-testid={`onboarding-risk-${option.value.toLowerCase()}-btn`}
                      onClick={() => setFormData({ ...formData, risk_appetite: option.value })}
                      className={`p-4 rounded-xl border-2 text-left transition-all ${
                        formData.risk_appetite === option.value
                          ? 'border-[#007AFF] bg-[#007AFF]/10'
                          : 'border-gray-700 bg-[#1A1A1A] hover:border-gray-600'
                      }`}
                    >
                      <div className="font-medium text-white">{option.label}</div>
                      <div className="text-sm text-gray-400 mt-1">{option.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-3xl font-heading font-bold mb-2">Financial Goals</h2>
                <p className="text-gray-400">Select all that apply</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {goals.map((goal) => (
                  <button
                    key={goal}
                    type="button"
                    data-testid={`onboarding-goal-${goal.toLowerCase().replace(/\s+/g, '-')}-btn`}
                    onClick={() => toggleGoal(goal)}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${
                      formData.financial_goals.includes(goal)
                        ? 'border-[#10B981] bg-[#10B981]/10'
                        : 'border-gray-700 bg-[#1A1A1A] hover:border-gray-600'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                          formData.financial_goals.includes(goal)
                            ? 'border-[#10B981] bg-[#10B981]'
                            : 'border-gray-600'
                        }`}
                      >
                        {formData.financial_goals.includes(goal) && (
                          <div className="w-2 h-2 rounded-full bg-white"></div>
                        )}
                      </div>
                      <span className="text-white font-medium">{goal}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-800">
            <Button
              variant="ghost"
              onClick={() => setStep(step - 1)}
              disabled={step === 1}
              data-testid="onboarding-back-btn"
              className="text-gray-400 hover:text-white"
            >
              Back
            </Button>
            <Button
              onClick={() => {
                if (step === 3) {
                  handleSubmit();
                } else {
                  setStep(step + 1);
                }
              }}
              disabled={!canProceed() || loading}
              data-testid="onboarding-next-btn"
              className="bg-[#007AFF] hover:bg-[#0066DD] text-white px-8"
            >
              {loading ? 'Saving...' : (step === 3 ? 'Complete' : 'Next')}
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Onboarding;