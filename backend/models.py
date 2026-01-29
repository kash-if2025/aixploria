from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List, Literal
from datetime import datetime
import uuid


# Tool Models
class ToolBase(BaseModel):
    name: str
    description: str
    url: str
    icon: Optional[str] = None
    icon_fallback: Optional[str] = None
    category: str
    pricing: Literal['free', 'freemium', 'paid', 'free-trial']


class ToolCreate(ToolBase):
    pass


class Tool(ToolBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    upvotes: int = 0
    verified: bool = False
    gold_verified: bool = False
    featured: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        from_attributes = True


class ToolResponse(BaseModel):
    id: str
    name: str
    description: str
    url: str
    icon: Optional[str] = None
    iconFallback: Optional[str] = None
    category: str
    pricing: str
    upvotes: int
    verified: bool
    goldVerified: bool
    featured: bool
    createdAt: datetime
    updatedAt: datetime


# Category Models
class Category(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    slug: str
    count: int = 0


# User Models
class UserBase(BaseModel):
    email: EmailStr
    name: str


class UserCreate(UserBase):
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class User(UserBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    password_hash: str
    favorites: List[str] = []
    created_at: datetime = Field(default_factory=datetime.utcnow)


class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    favorites: List[str] = []


class AuthResponse(BaseModel):
    user: UserResponse
    token: str


# Review Models
class ReviewBase(BaseModel):
    rating: int = Field(ge=1, le=5)
    comment: str


class ReviewCreate(ReviewBase):
    pass


class Review(ReviewBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    tool_id: str
    user_id: str
    user_name: str
    created_at: datetime = Field(default_factory=datetime.utcnow)


class ReviewResponse(BaseModel):
    id: str
    toolId: str
    userId: str
    userName: str
    rating: int
    comment: str
    createdAt: datetime


# Newsletter Models
class NewsletterSubscribe(BaseModel):
    email: EmailStr


class NewsletterSubscriber(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    subscribed_at: datetime = Field(default_factory=datetime.utcnow)


# Pagination Models
class PaginatedToolsResponse(BaseModel):
    tools: List[ToolResponse]
    total: int
    page: int
    total_pages: int
