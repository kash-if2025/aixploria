from fastapi import FastAPI, APIRouter, HTTPException, Depends, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from typing import Optional, List
from datetime import datetime
import uuid
import math

from models import (
    Tool, ToolCreate, ToolResponse,
    Category,
    User, UserCreate, UserLogin, UserResponse, AuthResponse,
    Review, ReviewCreate, ReviewResponse,
    NewsletterSubscribe, NewsletterSubscriber,
    PaginatedToolsResponse
)
from auth import (
    get_password_hash, verify_password, create_access_token,
    get_current_user, get_current_user_optional
)
from seed_data import INITIAL_CATEGORIES, INITIAL_TOOLS

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI(title="AIxploria Clone API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


# Helper function to convert Tool document to response
def tool_to_response(tool: dict) -> ToolResponse:
    return ToolResponse(
        id=tool.get('id', str(tool.get('_id', ''))),
        name=tool['name'],
        description=tool['description'],
        url=tool['url'],
        icon=tool.get('icon'),
        iconFallback=tool.get('icon_fallback'),
        category=tool['category'],
        pricing=tool['pricing'],
        upvotes=tool.get('upvotes', 0),
        verified=tool.get('verified', False),
        goldVerified=tool.get('gold_verified', False),
        featured=tool.get('featured', False),
        createdAt=tool.get('created_at', datetime.utcnow()),
        updatedAt=tool.get('updated_at', datetime.utcnow())
    )


def review_to_response(review: dict) -> ReviewResponse:
    return ReviewResponse(
        id=review.get('id', str(review.get('_id', ''))),
        toolId=review['tool_id'],
        userId=review['user_id'],
        userName=review['user_name'],
        rating=review['rating'],
        comment=review['comment'],
        createdAt=review.get('created_at', datetime.utcnow())
    )


# ==================== TOOLS ENDPOINTS ====================

@api_router.get("/")
async def root():
    return {"message": "AIxploria Clone API", "version": "1.0.0"}


@api_router.get("/tools", response_model=PaginatedToolsResponse)
async def get_tools(
    search: Optional[str] = None,
    category: Optional[str] = None,
    pricing: Optional[str] = None,
    verified: Optional[bool] = None,
    featured: Optional[bool] = None,
    sort: Optional[str] = Query(None, description="Sort by: latest, popular, name"),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100)
):
    """Get all tools with optional filtering and pagination"""
    query = {}
    
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}}
        ]
    
    if category:
        query["category"] = category
    
    if pricing:
        query["pricing"] = pricing
    
    if verified is not None:
        query["verified"] = verified
    
    if featured is not None:
        query["featured"] = featured
    
    # Determine sort order
    sort_order = [("created_at", -1)]  # Default: newest first
    if sort == "popular":
        sort_order = [("upvotes", -1)]
    elif sort == "name":
        sort_order = [("name", 1)]
    
    # Get total count
    total = await db.tools.count_documents(query)
    total_pages = math.ceil(total / limit) if total > 0 else 1
    
    # Get paginated results
    skip = (page - 1) * limit
    cursor = db.tools.find(query).sort(sort_order).skip(skip).limit(limit)
    tools = await cursor.to_list(length=limit)
    
    return PaginatedToolsResponse(
        tools=[tool_to_response(t) for t in tools],
        total=total,
        page=page,
        total_pages=total_pages
    )


@api_router.get("/tools/featured", response_model=List[ToolResponse])
async def get_featured_tools(limit: int = Query(8, ge=1, le=20)):
    """Get featured tools"""
    cursor = db.tools.find({"featured": True}).sort("upvotes", -1).limit(limit)
    tools = await cursor.to_list(length=limit)
    return [tool_to_response(t) for t in tools]


@api_router.get("/tools/latest", response_model=List[ToolResponse])
async def get_latest_tools(limit: int = Query(10, ge=1, le=50)):
    """Get latest tools"""
    cursor = db.tools.find().sort("created_at", -1).limit(limit)
    tools = await cursor.to_list(length=limit)
    return [tool_to_response(t) for t in tools]


@api_router.get("/tools/{tool_id}", response_model=ToolResponse)
async def get_tool(tool_id: str):
    """Get a single tool by ID"""
    tool = await db.tools.find_one({"id": tool_id})
    if not tool:
        raise HTTPException(status_code=404, detail="Tool not found")
    return tool_to_response(tool)


@api_router.post("/tools", response_model=ToolResponse)
async def create_tool(
    tool_data: ToolCreate,
    current_user: dict = Depends(get_current_user)
):
    """Submit a new tool (requires authentication)"""
    tool_dict = tool_data.dict()
    tool_dict["id"] = str(uuid.uuid4())
    tool_dict["upvotes"] = 0
    tool_dict["verified"] = False
    tool_dict["gold_verified"] = False
    tool_dict["featured"] = False
    tool_dict["created_at"] = datetime.utcnow()
    tool_dict["updated_at"] = datetime.utcnow()
    tool_dict["submitted_by"] = current_user.get("user_id")
    
    await db.tools.insert_one(tool_dict)
    
    # Update category count
    await db.categories.update_one(
        {"name": tool_data.category},
        {"$inc": {"count": 1}},
        upsert=True
    )
    
    return tool_to_response(tool_dict)


@api_router.put("/tools/{tool_id}/upvote")
async def upvote_tool(tool_id: str):
    """Upvote a tool"""
    result = await db.tools.update_one(
        {"id": tool_id},
        {"$inc": {"upvotes": 1}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Tool not found")
    
    tool = await db.tools.find_one({"id": tool_id})
    return {"upvotes": tool["upvotes"]}


# ==================== CATEGORIES ENDPOINTS ====================

@api_router.get("/categories", response_model=List[Category])
async def get_categories(trending: bool = False):
    """Get all categories with tool counts"""
    sort_order = [("count", -1)] if trending else [("name", 1)]
    limit = 8 if trending else 100
    
    cursor = db.categories.find().sort(sort_order).limit(limit)
    categories = await cursor.to_list(length=limit)
    
    return [Category(
        id=str(c.get('_id', '')),
        name=c['name'],
        slug=c.get('slug', c['name'].lower().replace(' ', '-')),
        count=c.get('count', 0)
    ) for c in categories]


# ==================== AUTH ENDPOINTS ====================

@api_router.post("/auth/register", response_model=AuthResponse)
async def register(user_data: UserCreate):
    """Register a new user"""
    # Check if email already exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    user_dict = {
        "id": str(uuid.uuid4()),
        "email": user_data.email,
        "name": user_data.name,
        "password_hash": get_password_hash(user_data.password),
        "favorites": [],
        "created_at": datetime.utcnow()
    }
    
    await db.users.insert_one(user_dict)
    
    # Create token
    token = create_access_token({"user_id": user_dict["id"], "email": user_dict["email"]})
    
    return AuthResponse(
        user=UserResponse(
            id=user_dict["id"],
            email=user_dict["email"],
            name=user_dict["name"],
            favorites=[]
        ),
        token=token
    )


@api_router.post("/auth/login", response_model=AuthResponse)
async def login(login_data: UserLogin):
    """Login user"""
    user = await db.users.find_one({"email": login_data.email})
    
    if not user or not verify_password(login_data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    # Create token
    token = create_access_token({"user_id": user["id"], "email": user["email"]})
    
    return AuthResponse(
        user=UserResponse(
            id=user["id"],
            email=user["email"],
            name=user["name"],
            favorites=user.get("favorites", [])
        ),
        token=token
    )


@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    """Get current user info"""
    user = await db.users.find_one({"id": current_user["user_id"]})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return UserResponse(
        id=user["id"],
        email=user["email"],
        name=user["name"],
        favorites=user.get("favorites", [])
    )


# ==================== FAVORITES ENDPOINTS ====================

@api_router.get("/users/favorites", response_model=List[ToolResponse])
async def get_favorites(current_user: dict = Depends(get_current_user)):
    """Get user's favorite tools"""
    user = await db.users.find_one({"id": current_user["user_id"]})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    favorite_ids = user.get("favorites", [])
    if not favorite_ids:
        return []
    
    cursor = db.tools.find({"id": {"$in": favorite_ids}})
    tools = await cursor.to_list(length=100)
    return [tool_to_response(t) for t in tools]


@api_router.post("/users/favorites/{tool_id}")
async def toggle_favorite(tool_id: str, current_user: dict = Depends(get_current_user)):
    """Add or remove tool from favorites"""
    user = await db.users.find_one({"id": current_user["user_id"]})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    favorites = user.get("favorites", [])
    
    if tool_id in favorites:
        # Remove from favorites
        favorites.remove(tool_id)
        action = "removed"
    else:
        # Add to favorites
        favorites.append(tool_id)
        action = "added"
    
    await db.users.update_one(
        {"id": current_user["user_id"]},
        {"$set": {"favorites": favorites}}
    )
    
    return {"success": True, "action": action, "favorites": favorites}


# ==================== REVIEWS ENDPOINTS ====================

@api_router.get("/tools/{tool_id}/reviews", response_model=List[ReviewResponse])
async def get_tool_reviews(tool_id: str):
    """Get reviews for a tool"""
    cursor = db.reviews.find({"tool_id": tool_id}).sort("created_at", -1)
    reviews = await cursor.to_list(length=100)
    return [review_to_response(r) for r in reviews]


@api_router.post("/tools/{tool_id}/reviews", response_model=ReviewResponse)
async def create_review(
    tool_id: str,
    review_data: ReviewCreate,
    current_user: dict = Depends(get_current_user)
):
    """Add a review to a tool"""
    # Check if tool exists
    tool = await db.tools.find_one({"id": tool_id})
    if not tool:
        raise HTTPException(status_code=404, detail="Tool not found")
    
    # Get user info
    user = await db.users.find_one({"id": current_user["user_id"]})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Check if user already reviewed this tool
    existing_review = await db.reviews.find_one({
        "tool_id": tool_id,
        "user_id": current_user["user_id"]
    })
    if existing_review:
        raise HTTPException(status_code=400, detail="You already reviewed this tool")
    
    review_dict = {
        "id": str(uuid.uuid4()),
        "tool_id": tool_id,
        "user_id": current_user["user_id"],
        "user_name": user["name"],
        "rating": review_data.rating,
        "comment": review_data.comment,
        "created_at": datetime.utcnow()
    }
    
    await db.reviews.insert_one(review_dict)
    return review_to_response(review_dict)


# ==================== NEWSLETTER ENDPOINTS ====================

@api_router.post("/newsletter/subscribe")
async def subscribe_newsletter(data: NewsletterSubscribe):
    """Subscribe to newsletter"""
    # Check if already subscribed
    existing = await db.newsletter.find_one({"email": data.email})
    if existing:
        return {"success": True, "message": "Already subscribed"}
    
    subscriber = {
        "id": str(uuid.uuid4()),
        "email": data.email,
        "subscribed_at": datetime.utcnow()
    }
    
    await db.newsletter.insert_one(subscriber)
    return {"success": True, "message": "Successfully subscribed"}


# ==================== STATS ENDPOINTS ====================

@api_router.get("/stats")
async def get_stats():
    """Get platform statistics"""
    total_tools = await db.tools.count_documents({})
    total_categories = await db.categories.count_documents({})
    total_users = await db.users.count_documents({})
    
    return {
        "totalTools": total_tools,
        "totalCategories": total_categories,
        "totalUsers": total_users
    }


# ==================== SEED DATABASE ====================

@api_router.post("/seed")
async def seed_database():
    """Seed the database with initial data (only if empty)"""
    tools_count = await db.tools.count_documents({})
    
    if tools_count > 0:
        return {"message": "Database already seeded", "tools": tools_count}
    
    # Insert categories
    for cat in INITIAL_CATEGORIES:
        cat_doc = {
            "id": str(uuid.uuid4()),
            **cat
        }
        await db.categories.insert_one(cat_doc)
    
    # Insert tools
    for tool in INITIAL_TOOLS:
        tool_doc = {
            "id": str(uuid.uuid4()),
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
            **tool
        }
        await db.tools.insert_one(tool_doc)
    
    return {
        "message": "Database seeded successfully",
        "categories": len(INITIAL_CATEGORIES),
        "tools": len(INITIAL_TOOLS)
    }


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup_db_client():
    # Create indexes
    await db.tools.create_index("id", unique=True)
    await db.tools.create_index("name")
    await db.tools.create_index("category")
    await db.tools.create_index("pricing")
    await db.tools.create_index("created_at")
    await db.users.create_index("id", unique=True)
    await db.users.create_index("email", unique=True)
    await db.categories.create_index("name", unique=True)
    await db.reviews.create_index([("tool_id", 1), ("user_id", 1)])
    await db.newsletter.create_index("email", unique=True)
    logger.info("Database indexes created")


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
