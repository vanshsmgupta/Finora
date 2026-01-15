from fastapi import FastAPI, APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
from passlib.context import CryptContext
import jwt
from emergentintegrations.llm.chat import LlmChat, UserMessage
import json

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()
JWT_SECRET = os.environ.get('JWT_SECRET', 'your-secret-key')
JWT_ALGORITHM = os.environ.get('JWT_ALGORITHM', 'HS256')
JWT_EXPIRATION_HOURS = int(os.environ.get('JWT_EXPIRATION_HOURS', '24'))

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# ============= MODELS =============

class UserRegister(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

class FinancialProfile(BaseModel):
    age: int
    gender: str
    monthly_salary: float
    location: str
    risk_appetite: str  # Low, Medium, High
    financial_goals: List[str]  # Savings, Wealth creation, Retirement, Short-term

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    name: str
    financial_profile: Optional[FinancialProfile] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class MonthlyExpenseItem(BaseModel):
    category: str
    amount: float
    is_custom: bool = False

class MonthlyExpenses(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    expenses: List[MonthlyExpenseItem]
    total: float
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Expense(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    category: str
    amount: float
    description: str
    date: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ExpenseCreate(BaseModel):
    category: str
    amount: float
    description: str
    date: Optional[datetime] = None

class InvestmentRecommendation(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    disposable_income: float
    recommendations: Dict[str, Any]
    ai_explanation: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class FinancialInsight(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    insight_type: str  # overspending, savings_tip, behavioral_pattern
    message: str
    severity: str  # low, medium, high
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# ============= AUTH UTILITIES =============

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> str:
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        return user_id
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

# ============= AUTH ROUTES =============

@api_router.post("/auth/register", response_model=Token)
async def register(user_data: UserRegister):
    # Check if user exists
    existing_user = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    user = User(
        email=user_data.email,
        name=user_data.name
    )
    
    user_doc = user.model_dump()
    user_doc['password'] = hash_password(user_data.password)
    user_doc['created_at'] = user_doc['created_at'].isoformat()
    
    await db.users.insert_one(user_doc)
    
    # Create token
    access_token = create_access_token(data={"sub": user.id})
    return Token(access_token=access_token)

@api_router.post("/auth/login", response_model=Token)
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user or not verify_password(credentials.password, user['password']):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    access_token = create_access_token(data={"sub": user['id']})
    return Token(access_token=access_token)

# ============= USER PROFILE ROUTES =============

@api_router.get("/profile", response_model=User)
async def get_profile(user_id: str = Depends(get_current_user)):
    user = await db.users.find_one({"id": user_id}, {"_id": 0, "password": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if 'created_at' in user and isinstance(user['created_at'], str):
        user['created_at'] = datetime.fromisoformat(user['created_at'])
    
    return user

@api_router.put("/profile", response_model=User)
async def update_profile(profile: FinancialProfile, user_id: str = Depends(get_current_user)):
    result = await db.users.update_one(
        {"id": user_id},
        {"$set": {"financial_profile": profile.model_dump()}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    
    user = await db.users.find_one({"id": user_id}, {"_id": 0, "password": 0})
    if 'created_at' in user and isinstance(user['created_at'], str):
        user['created_at'] = datetime.fromisoformat(user['created_at'])
    
    return user

# ============= MONTHLY EXPENSES ROUTES =============

@api_router.get("/monthly-expenses", response_model=Optional[MonthlyExpenses])
async def get_monthly_expenses(user_id: str = Depends(get_current_user)):
    expenses = await db.monthly_expenses.find_one({"user_id": user_id}, {"_id": 0})
    if not expenses:
        return None
    
    if 'updated_at' in expenses and isinstance(expenses['updated_at'], str):
        expenses['updated_at'] = datetime.fromisoformat(expenses['updated_at'])
    
    return expenses

@api_router.put("/monthly-expenses", response_model=MonthlyExpenses)
async def update_monthly_expenses(expense_items: List[MonthlyExpenseItem], user_id: str = Depends(get_current_user)):
    total = sum(item.amount for item in expense_items)
    
    monthly_expenses = MonthlyExpenses(
        user_id=user_id,
        expenses=expense_items,
        total=total
    )
    
    doc = monthly_expenses.model_dump()
    doc['updated_at'] = doc['updated_at'].isoformat()
    
    await db.monthly_expenses.update_one(
        {"user_id": user_id},
        {"$set": doc},
        upsert=True
    )
    
    return monthly_expenses

# ============= EXPENSES ROUTES =============

@api_router.get("/expenses", response_model=List[Expense])
async def get_expenses(user_id: str = Depends(get_current_user)):
    expenses = await db.expenses.find({"user_id": user_id}, {"_id": 0}).to_list(1000)
    
    for expense in expenses:
        if isinstance(expense.get('date'), str):
            expense['date'] = datetime.fromisoformat(expense['date'])
        if isinstance(expense.get('created_at'), str):
            expense['created_at'] = datetime.fromisoformat(expense['created_at'])
    
    return expenses

@api_router.post("/expenses", response_model=Expense)
async def create_expense(expense_data: ExpenseCreate, user_id: str = Depends(get_current_user)):
    expense = Expense(
        user_id=user_id,
        category=expense_data.category,
        amount=expense_data.amount,
        description=expense_data.description,
        date=expense_data.date or datetime.now(timezone.utc)
    )
    
    doc = expense.model_dump()
    doc['date'] = doc['date'].isoformat()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.expenses.insert_one(doc)
    return expense

@api_router.delete("/expenses/{expense_id}")
async def delete_expense(expense_id: str, user_id: str = Depends(get_current_user)):
    result = await db.expenses.delete_one({"id": expense_id, "user_id": user_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Expense not found")
    return {"message": "Expense deleted"}

# ============= AI SERVICE =============

async def generate_investment_recommendations(user: dict, monthly_expenses: dict) -> Dict[str, Any]:
    profile = user.get('financial_profile', {})
    
    if not profile:
        raise HTTPException(status_code=400, detail="Financial profile not set")
    
    salary = profile['monthly_salary']
    age = profile['age']
    risk_appetite = profile['risk_appetite']
    goals = profile.get('financial_goals', [])
    
    total_expenses = monthly_expenses.get('total', 0) if monthly_expenses else 0
    disposable_income = salary - total_expenses
    
    if disposable_income <= 0:
        return {
            "disposable_income": disposable_income,
            "recommendations": {},
            "warning": "Your expenses exceed your income. Focus on reducing expenses first."
        }
    
    # Create AI prompt
    prompt = f"""
You are a financial advisor. Analyze the following user profile and provide investment recommendations.

User Profile:
- Age: {age}
- Monthly Salary: ₹{salary:,.2f}
- Total Monthly Expenses: ₹{total_expenses:,.2f}
- Disposable Income: ₹{disposable_income:,.2f}
- Risk Appetite: {risk_appetite}
- Financial Goals: {', '.join(goals)}

Provide a JSON response with:
1. Recommended allocation percentages for:
   - Emergency Fund
   - Equity/Stocks
   - Mutual Funds (specify types: Equity, Debt, Hybrid)
   - Insurance (Health + Term Life)
   - Savings/Fixed Deposits
2. For each category, provide:
   - allocation_percentage (number)
   - monthly_amount (calculated from disposable income)
   - reasoning (why this allocation)
   - expected_returns (if applicable)
3. Overall investment strategy explanation
4. Expense optimization tips (3-4 actionable tips)

Format as valid JSON only, no markdown.
"""
    
    try:
        # Use emergentintegrations for AI
        chat = LlmChat(
            api_key=os.environ.get('EMERGENT_LLM_KEY'),
            session_id=f"investment_{user['id']}",
            system_message="You are an expert financial advisor providing personalized investment recommendations."
        ).with_model("openai", "gpt-5.2")
        
        user_message = UserMessage(text=prompt)
        response = await chat.send_message(user_message)
        
        # Parse AI response
        try:
            ai_recommendations = json.loads(response)
        except json.JSONDecodeError:
            # If response is not valid JSON, extract JSON from markdown
            import re
            json_match = re.search(r'```(?:json)?\s*({.*})\s*```', response, re.DOTALL)
            if json_match:
                ai_recommendations = json.loads(json_match.group(1))
            else:
                ai_recommendations = {"raw_response": response}
        
        return {
            "disposable_income": disposable_income,
            "recommendations": ai_recommendations,
            "ai_explanation": response
        }
    
    except Exception as e:
        logging.error(f"AI recommendation error: {str(e)}")
        # Fallback to rule-based recommendations
        return generate_rule_based_recommendations(disposable_income, age, risk_appetite, goals)

def generate_rule_based_recommendations(disposable_income: float, age: int, risk_appetite: str, goals: List[str]) -> Dict[str, Any]:
    """Fallback rule-based recommendations"""
    
    # Basic allocation based on risk appetite
    if risk_appetite == "High":
        equity_pct = 60
        debt_pct = 20
    elif risk_appetite == "Medium":
        equity_pct = 40
        debt_pct = 30
    else:  # Low
        equity_pct = 20
        debt_pct = 50
    
    emergency_pct = 15
    insurance_pct = 10
    savings_pct = 100 - equity_pct - debt_pct - emergency_pct - insurance_pct
    
    recommendations = {
        "emergency_fund": {
            "allocation_percentage": emergency_pct,
            "monthly_amount": disposable_income * emergency_pct / 100,
            "reasoning": "Build 6 months of expenses as emergency fund",
            "target_amount": disposable_income * 6
        },
        "equity_stocks": {
            "allocation_percentage": equity_pct,
            "monthly_amount": disposable_income * equity_pct / 100,
            "reasoning": f"Based on {risk_appetite} risk appetite",
            "expected_returns": "12-15% annually"
        },
        "mutual_funds": {
            "allocation_percentage": debt_pct,
            "monthly_amount": disposable_income * debt_pct / 100,
            "reasoning": "Balanced portfolio with debt and hybrid funds",
            "expected_returns": "8-10% annually"
        },
        "insurance": {
            "allocation_percentage": insurance_pct,
            "monthly_amount": disposable_income * insurance_pct / 100,
            "reasoning": "Health insurance + Term life insurance (10x annual income)",
            "coverage_recommended": "Health: ₹5-10 lakhs, Term: ₹50-100 lakhs"
        },
        "savings": {
            "allocation_percentage": savings_pct,
            "monthly_amount": disposable_income * savings_pct / 100,
            "reasoning": "Safe savings for short-term goals",
            "expected_returns": "4-6% annually"
        }
    }
    
    return {
        "disposable_income": disposable_income,
        "recommendations": recommendations,
        "ai_explanation": "Rule-based recommendations based on your profile"
    }

# ============= RECOMMENDATIONS ROUTE =============

@api_router.post("/recommendations", response_model=InvestmentRecommendation)
async def get_recommendations(user_id: str = Depends(get_current_user)):
    # Get user profile
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if not user or not user.get('financial_profile'):
        raise HTTPException(status_code=400, detail="Please complete your financial profile first")
    
    # Get monthly expenses
    monthly_expenses = await db.monthly_expenses.find_one({"user_id": user_id}, {"_id": 0})
    
    # Generate recommendations
    result = await generate_investment_recommendations(user, monthly_expenses)
    
    recommendation = InvestmentRecommendation(
        user_id=user_id,
        disposable_income=result['disposable_income'],
        recommendations=result['recommendations'],
        ai_explanation=result['ai_explanation']
    )
    
    # Save to database
    doc = recommendation.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.investment_recommendations.insert_one(doc)
    
    return recommendation

@api_router.get("/recommendations/latest", response_model=Optional[InvestmentRecommendation])
async def get_latest_recommendation(user_id: str = Depends(get_current_user)):
    recommendation = await db.investment_recommendations.find_one(
        {"user_id": user_id},
        {"_id": 0},
        sort=[("created_at", -1)]
    )
    
    if not recommendation:
        return None
    
    if isinstance(recommendation.get('created_at'), str):
        recommendation['created_at'] = datetime.fromisoformat(recommendation['created_at'])
    
    return recommendation

# ============= ANALYTICS ROUTE =============

@api_router.get("/analytics/dashboard")
async def get_dashboard_analytics(user_id: str = Depends(get_current_user)):
    # Get user profile
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    profile = user.get('financial_profile')
    if not profile:
        return {"error": "Financial profile not set"}
    
    # Get monthly expenses
    monthly_expenses = await db.monthly_expenses.find_one({"user_id": user_id}, {"_id": 0})
    
    # Get daily expenses for current month
    current_month_start = datetime.now(timezone.utc).replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    daily_expenses = await db.expenses.find(
        {
            "user_id": user_id,
            "date": {"$gte": current_month_start.isoformat()}
        },
        {"_id": 0}
    ).to_list(1000)
    
    # Calculate analytics
    monthly_income = profile['monthly_salary']
    fixed_expenses = monthly_expenses['total'] if monthly_expenses else 0
    variable_expenses = sum(exp['amount'] for exp in daily_expenses)
    total_expenses = fixed_expenses + variable_expenses
    savings = monthly_income - total_expenses
    savings_rate = (savings / monthly_income * 100) if monthly_income > 0 else 0
    
    # Category-wise expenses
    category_totals = {}
    if monthly_expenses:
        for item in monthly_expenses['expenses']:
            category_totals[item['category']] = category_totals.get(item['category'], 0) + item['amount']
    
    for expense in daily_expenses:
        category = expense['category']
        category_totals[category] = category_totals.get(category, 0) + expense['amount']
    
    # Financial health score (0-100)
    health_score = 100
    if savings_rate < 10:
        health_score -= 30
    elif savings_rate < 20:
        health_score -= 15
    
    if total_expenses > monthly_income:
        health_score -= 40
    
    health_score = max(0, health_score)
    
    return {
        "monthly_income": monthly_income,
        "fixed_expenses": fixed_expenses,
        "variable_expenses": variable_expenses,
        "total_expenses": total_expenses,
        "savings": savings,
        "savings_rate": round(savings_rate, 2),
        "category_expenses": category_totals,
        "financial_health_score": health_score,
        "expense_count": len(daily_expenses)
    }

# ============= INSIGHTS ROUTE =============

@api_router.get("/insights", response_model=List[FinancialInsight])
async def get_insights(user_id: str = Depends(get_current_user)):
    insights = await db.financial_insights.find(
        {"user_id": user_id},
        {"_id": 0}
    ).sort("created_at", -1).limit(10).to_list(10)
    
    for insight in insights:
        if isinstance(insight.get('created_at'), str):
            insight['created_at'] = datetime.fromisoformat(insight['created_at'])
    
    return insights

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()