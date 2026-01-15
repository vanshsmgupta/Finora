import requests
import sys
import json
from datetime import datetime

class ExpenseTrackerAPITester:
    def __init__(self, base_url="https://smartmoney-app-12.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
        
        result = {
            "test": name,
            "status": "PASS" if success else "FAIL",
            "details": details,
            "timestamp": datetime.now().isoformat()
        }
        self.test_results.append(result)
        
        status_icon = "✅" if success else "❌"
        print(f"{status_icon} {name}: {details}")
        return success

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/api/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=30)

            success = response.status_code == expected_status
            details = f"Status: {response.status_code}"
            
            if not success:
                details += f" (Expected {expected_status})"
                try:
                    error_data = response.json()
                    details += f" - {error_data.get('detail', 'Unknown error')}"
                except:
                    details += f" - {response.text[:100]}"
            
            self.log_test(name, success, details)
            
            if success and response.content:
                try:
                    return success, response.json()
                except:
                    return success, response.text
            return success, {}

        except Exception as e:
            self.log_test(name, False, f"Error: {str(e)}")
            return False, {}

    def test_user_registration(self):
        """Test user registration"""
        test_email = f"testuser_{datetime.now().strftime('%H%M%S')}@example.com"
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data={
                "name": "Test User",
                "email": test_email,
                "password": "test123456"
            }
        )
        
        if success and 'access_token' in response:
            self.token = response['access_token']
            return True, test_email
        return False, None

    def test_user_login(self, email):
        """Test user login"""
        success, response = self.run_test(
            "User Login",
            "POST",
            "auth/login",
            200,
            data={
                "email": email,
                "password": "test123456"
            }
        )
        
        if success and 'access_token' in response:
            self.token = response['access_token']
            return True
        return False

    def test_get_profile(self):
        """Test get user profile"""
        success, response = self.run_test(
            "Get User Profile",
            "GET",
            "profile",
            200
        )
        
        if success and 'id' in response:
            self.user_id = response['id']
            return True
        return False

    def test_update_profile(self):
        """Test update financial profile"""
        success, response = self.run_test(
            "Update Financial Profile",
            "PUT",
            "profile",
            200,
            data={
                "age": 28,
                "gender": "Male",
                "monthly_salary": 75000,
                "location": "Mumbai, India",
                "risk_appetite": "Medium",
                "financial_goals": ["Savings", "Wealth creation"]
            }
        )
        return success

    def test_monthly_expenses(self):
        """Test monthly expenses CRUD"""
        # Test update monthly expenses
        success, response = self.run_test(
            "Update Monthly Expenses",
            "PUT",
            "monthly-expenses",
            200,
            data=[
                {"category": "House rent", "amount": 25000, "is_custom": False},
                {"category": "Groceries", "amount": 8000, "is_custom": False},
                {"category": "Transportation", "amount": 5000, "is_custom": False},
                {"category": "Internet", "amount": 1500, "is_custom": False}
            ]
        )
        
        if not success:
            return False
        
        # Test get monthly expenses
        success, response = self.run_test(
            "Get Monthly Expenses",
            "GET",
            "monthly-expenses",
            200
        )
        
        return success and response and 'total' in response

    def test_daily_expenses(self):
        """Test daily expenses CRUD"""
        # Test create expense
        success, response = self.run_test(
            "Create Daily Expense",
            "POST",
            "expenses",
            200,
            data={
                "category": "Food",
                "amount": 500,
                "description": "Lunch at restaurant"
            }
        )
        
        if not success:
            return False
        
        # Test get expenses
        success, response = self.run_test(
            "Get Daily Expenses",
            "GET",
            "expenses",
            200
        )
        
        return success

    def test_ai_recommendations(self):
        """Test AI recommendations generation"""
        print("\n🤖 Testing AI Recommendations (this may take 10-15 seconds)...")
        
        success, response = self.run_test(
            "Generate AI Recommendations",
            "POST",
            "recommendations",
            200
        )
        
        if not success:
            return False
        
        # Verify recommendation structure
        if 'recommendations' in response and 'disposable_income' in response:
            self.log_test("AI Recommendation Structure", True, "Valid recommendation format")
        else:
            self.log_test("AI Recommendation Structure", False, "Invalid recommendation format")
            return False
        
        # Test get latest recommendation
        success, response = self.run_test(
            "Get Latest Recommendation",
            "GET",
            "recommendations/latest",
            200
        )
        
        return success

    def test_dashboard_analytics(self):
        """Test dashboard analytics"""
        success, response = self.run_test(
            "Dashboard Analytics",
            "GET",
            "analytics/dashboard",
            200
        )
        
        if success and response:
            required_fields = ['monthly_income', 'total_expenses', 'savings', 'financial_health_score']
            missing_fields = [field for field in required_fields if field not in response]
            
            if missing_fields:
                self.log_test("Analytics Data Structure", False, f"Missing fields: {missing_fields}")
                return False
            else:
                self.log_test("Analytics Data Structure", True, "All required fields present")
        
        return success

    def test_insights(self):
        """Test financial insights"""
        success, response = self.run_test(
            "Get Financial Insights",
            "GET",
            "insights",
            200
        )
        return success

    def run_all_tests(self):
        """Run complete test suite"""
        print("🚀 Starting Expense Tracker API Tests")
        print("=" * 50)
        
        # Test authentication flow
        success, email = self.test_user_registration()
        if not success:
            print("❌ Registration failed, stopping tests")
            return self.generate_report()
        
        if not self.test_get_profile():
            print("❌ Profile retrieval failed, stopping tests")
            return self.generate_report()
        
        # Test profile setup
        if not self.test_update_profile():
            print("❌ Profile update failed, stopping tests")
            return self.generate_report()
        
        # Test expenses
        if not self.test_monthly_expenses():
            print("❌ Monthly expenses failed, stopping tests")
            return self.generate_report()
        
        self.test_daily_expenses()
        
        # Test AI features (may take longer)
        self.test_ai_recommendations()
        
        # Test analytics
        self.test_dashboard_analytics()
        self.test_insights()
        
        return self.generate_report()

    def generate_report(self):
        """Generate test report"""
        print("\n" + "=" * 50)
        print("📊 TEST SUMMARY")
        print("=" * 50)
        print(f"Tests Run: {self.tests_run}")
        print(f"Tests Passed: {self.tests_passed}")
        print(f"Tests Failed: {self.tests_run - self.tests_passed}")
        print(f"Success Rate: {(self.tests_passed/self.tests_run*100):.1f}%" if self.tests_run > 0 else "0%")
        
        # Show failed tests
        failed_tests = [test for test in self.test_results if test['status'] == 'FAIL']
        if failed_tests:
            print("\n❌ FAILED TESTS:")
            for test in failed_tests:
                print(f"  - {test['test']}: {test['details']}")
        
        return {
            "total_tests": self.tests_run,
            "passed_tests": self.tests_passed,
            "failed_tests": self.tests_run - self.tests_passed,
            "success_rate": (self.tests_passed/self.tests_run*100) if self.tests_run > 0 else 0,
            "test_results": self.test_results
        }

def main():
    tester = ExpenseTrackerAPITester()
    report = tester.run_all_tests()
    
    # Save detailed report
    with open('/app/backend_test_report.json', 'w') as f:
        json.dump(report, f, indent=2)
    
    return 0 if report['failed_tests'] == 0 else 1

if __name__ == "__main__":
    sys.exit(main())