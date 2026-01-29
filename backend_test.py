#!/usr/bin/env python3
"""
Comprehensive Backend API Tests for AIxploria Clone
Tests all endpoints with proper authentication flow
"""

import requests
import json
import os
from datetime import datetime

# Get backend URL from frontend .env
def get_backend_url():
    try:
        with open('/app/frontend/.env', 'r') as f:
            for line in f:
                if line.startswith('REACT_APP_BACKEND_URL='):
                    return line.split('=', 1)[1].strip()
    except:
        pass
    return "http://localhost:8001"

BASE_URL = get_backend_url()
API_URL = f"{BASE_URL}/api"

class APITester:
    def __init__(self):
        self.session = requests.Session()
        self.auth_token = None
        self.user_data = None
        self.test_results = []
        
    def log_result(self, test_name, success, message, response_data=None):
        """Log test result"""
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}: {message}")
        self.test_results.append({
            'test': test_name,
            'success': success,
            'message': message,
            'response_data': response_data
        })
        
    def test_root_endpoint(self):
        """Test root API endpoint"""
        try:
            response = self.session.get(f"{API_URL}/")
            if response.status_code == 200:
                data = response.json()
                if "AIxploria Clone API" in data.get("message", ""):
                    self.log_result("Root Endpoint", True, "API is accessible")
                    return True
                else:
                    self.log_result("Root Endpoint", False, f"Unexpected response: {data}")
            else:
                self.log_result("Root Endpoint", False, f"Status {response.status_code}: {response.text}")
        except Exception as e:
            self.log_result("Root Endpoint", False, f"Connection error: {str(e)}")
        return False
        
    def test_seed_database(self):
        """Test database seeding"""
        try:
            response = self.session.post(f"{API_URL}/seed")
            if response.status_code == 200:
                data = response.json()
                self.log_result("Database Seeding", True, f"Seeded: {data.get('message', 'Success')}")
                return True
            else:
                self.log_result("Database Seeding", False, f"Status {response.status_code}: {response.text}")
        except Exception as e:
            self.log_result("Database Seeding", False, f"Error: {str(e)}")
        return False
        
    def test_get_tools(self):
        """Test GET /api/tools with various filters"""
        try:
            # Test basic tools listing
            response = self.session.get(f"{API_URL}/tools")
            if response.status_code == 200:
                data = response.json()
                if "tools" in data and isinstance(data["tools"], list):
                    tools_count = len(data["tools"])
                    self.log_result("GET /api/tools", True, f"Retrieved {tools_count} tools, total: {data.get('total', 0)}")
                    
                    # Test with search filter
                    response = self.session.get(f"{API_URL}/tools?search=ChatGPT")
                    if response.status_code == 200:
                        search_data = response.json()
                        self.log_result("GET /api/tools (search)", True, f"Search returned {len(search_data['tools'])} results")
                    
                    # Test with category filter
                    response = self.session.get(f"{API_URL}/tools?category=AI Chat & Assistant")
                    if response.status_code == 200:
                        cat_data = response.json()
                        self.log_result("GET /api/tools (category)", True, f"Category filter returned {len(cat_data['tools'])} results")
                    
                    # Test with pricing filter
                    response = self.session.get(f"{API_URL}/tools?pricing=freemium")
                    if response.status_code == 200:
                        price_data = response.json()
                        self.log_result("GET /api/tools (pricing)", True, f"Pricing filter returned {len(price_data['tools'])} results")
                    
                    # Test with verified filter
                    response = self.session.get(f"{API_URL}/tools?verified=true")
                    if response.status_code == 200:
                        verified_data = response.json()
                        self.log_result("GET /api/tools (verified)", True, f"Verified filter returned {len(verified_data['tools'])} results")
                    
                    # Test with featured filter
                    response = self.session.get(f"{API_URL}/tools?featured=true")
                    if response.status_code == 200:
                        featured_data = response.json()
                        self.log_result("GET /api/tools (featured)", True, f"Featured filter returned {len(featured_data['tools'])} results")
                    
                    # Test with sort parameter
                    response = self.session.get(f"{API_URL}/tools?sort=popular")
                    if response.status_code == 200:
                        sort_data = response.json()
                        self.log_result("GET /api/tools (sort)", True, f"Sort by popular returned {len(sort_data['tools'])} results")
                    
                    # Test pagination
                    response = self.session.get(f"{API_URL}/tools?page=1&limit=5")
                    if response.status_code == 200:
                        page_data = response.json()
                        self.log_result("GET /api/tools (pagination)", True, f"Pagination returned {len(page_data['tools'])} results (limit 5)")
                    
                    return True
                else:
                    self.log_result("GET /api/tools", False, f"Invalid response format: {data}")
            else:
                self.log_result("GET /api/tools", False, f"Status {response.status_code}: {response.text}")
        except Exception as e:
            self.log_result("GET /api/tools", False, f"Error: {str(e)}")
        return False
        
    def test_get_featured_tools(self):
        """Test GET /api/tools/featured"""
        try:
            response = self.session.get(f"{API_URL}/tools/featured")
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_result("GET /api/tools/featured", True, f"Retrieved {len(data)} featured tools")
                    
                    # Test with limit parameter
                    response = self.session.get(f"{API_URL}/tools/featured?limit=3")
                    if response.status_code == 200:
                        limited_data = response.json()
                        self.log_result("GET /api/tools/featured (limit)", True, f"Limited to {len(limited_data)} tools")
                    
                    return True
                else:
                    self.log_result("GET /api/tools/featured", False, f"Invalid response format: {data}")
            else:
                self.log_result("GET /api/tools/featured", False, f"Status {response.status_code}: {response.text}")
        except Exception as e:
            self.log_result("GET /api/tools/featured", False, f"Error: {str(e)}")
        return False
        
    def test_get_latest_tools(self):
        """Test GET /api/tools/latest"""
        try:
            response = self.session.get(f"{API_URL}/tools/latest")
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_result("GET /api/tools/latest", True, f"Retrieved {len(data)} latest tools")
                    
                    # Test with limit parameter
                    response = self.session.get(f"{API_URL}/tools/latest?limit=5")
                    if response.status_code == 200:
                        limited_data = response.json()
                        self.log_result("GET /api/tools/latest (limit)", True, f"Limited to {len(limited_data)} tools")
                    
                    return True
                else:
                    self.log_result("GET /api/tools/latest", False, f"Invalid response format: {data}")
            else:
                self.log_result("GET /api/tools/latest", False, f"Status {response.status_code}: {response.text}")
        except Exception as e:
            self.log_result("GET /api/tools/latest", False, f"Error: {str(e)}")
        return False
        
    def test_get_categories(self):
        """Test GET /api/categories"""
        try:
            response = self.session.get(f"{API_URL}/categories")
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list) and len(data) > 0:
                    self.log_result("GET /api/categories", True, f"Retrieved {len(data)} categories")
                    
                    # Test trending categories
                    response = self.session.get(f"{API_URL}/categories?trending=true")
                    if response.status_code == 200:
                        trending_data = response.json()
                        self.log_result("GET /api/categories (trending)", True, f"Retrieved {len(trending_data)} trending categories")
                    
                    return True
                else:
                    self.log_result("GET /api/categories", False, f"Invalid response format: {data}")
            else:
                self.log_result("GET /api/categories", False, f"Status {response.status_code}: {response.text}")
        except Exception as e:
            self.log_result("GET /api/categories", False, f"Error: {str(e)}")
        return False
        
    def test_user_registration(self):
        """Test POST /api/auth/register"""
        try:
            # Generate unique email for testing
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            test_user = {
                "email": f"testuser_{timestamp}@aixploria.test",
                "password": "SecurePassword123!",
                "name": f"Test User {timestamp}"
            }
            
            response = self.session.post(f"{API_URL}/auth/register", json=test_user)
            if response.status_code == 200:
                data = response.json()
                if "user" in data and "token" in data:
                    self.auth_token = data["token"]
                    self.user_data = data["user"]
                    self.session.headers.update({"Authorization": f"Bearer {self.auth_token}"})
                    self.log_result("POST /api/auth/register", True, f"User registered: {data['user']['email']}")
                    return True
                else:
                    self.log_result("POST /api/auth/register", False, f"Invalid response format: {data}")
            else:
                self.log_result("POST /api/auth/register", False, f"Status {response.status_code}: {response.text}")
        except Exception as e:
            self.log_result("POST /api/auth/register", False, f"Error: {str(e)}")
        return False
        
    def test_user_login(self):
        """Test POST /api/auth/login"""
        if not self.user_data:
            self.log_result("POST /api/auth/login", False, "No user data available for login test")
            return False
            
        try:
            # Clear auth header for login test
            if "Authorization" in self.session.headers:
                del self.session.headers["Authorization"]
                
            login_data = {
                "email": self.user_data["email"],
                "password": "SecurePassword123!"
            }
            
            response = self.session.post(f"{API_URL}/auth/login", json=login_data)
            if response.status_code == 200:
                data = response.json()
                if "user" in data and "token" in data:
                    self.auth_token = data["token"]
                    self.session.headers.update({"Authorization": f"Bearer {self.auth_token}"})
                    self.log_result("POST /api/auth/login", True, f"User logged in: {data['user']['email']}")
                    return True
                else:
                    self.log_result("POST /api/auth/login", False, f"Invalid response format: {data}")
            else:
                self.log_result("POST /api/auth/login", False, f"Status {response.status_code}: {response.text}")
        except Exception as e:
            self.log_result("POST /api/auth/login", False, f"Error: {str(e)}")
        return False
        
    def test_get_current_user(self):
        """Test GET /api/auth/me"""
        if not self.auth_token:
            self.log_result("GET /api/auth/me", False, "No auth token available")
            return False
            
        try:
            response = self.session.get(f"{API_URL}/auth/me")
            if response.status_code == 200:
                data = response.json()
                if "id" in data and "email" in data:
                    self.log_result("GET /api/auth/me", True, f"Current user: {data['email']}")
                    return True
                else:
                    self.log_result("GET /api/auth/me", False, f"Invalid response format: {data}")
            else:
                self.log_result("GET /api/auth/me", False, f"Status {response.status_code}: {response.text}")
        except Exception as e:
            self.log_result("GET /api/auth/me", False, f"Error: {str(e)}")
        return False
        
    def test_upvote_tool(self):
        """Test PUT /api/tools/{id}/upvote"""
        try:
            # First get a tool ID
            response = self.session.get(f"{API_URL}/tools?limit=1")
            if response.status_code == 200:
                data = response.json()
                if data["tools"]:
                    tool_id = data["tools"][0]["id"]
                    original_upvotes = data["tools"][0]["upvotes"]
                    
                    # Upvote the tool
                    response = self.session.put(f"{API_URL}/tools/{tool_id}/upvote")
                    if response.status_code == 200:
                        upvote_data = response.json()
                        if "upvotes" in upvote_data and upvote_data["upvotes"] > original_upvotes:
                            self.log_result("PUT /api/tools/{id}/upvote", True, f"Tool upvoted: {upvote_data['upvotes']} votes")
                            return True
                        else:
                            self.log_result("PUT /api/tools/{id}/upvote", False, f"Upvote count not increased: {upvote_data}")
                    else:
                        self.log_result("PUT /api/tools/{id}/upvote", False, f"Status {response.status_code}: {response.text}")
                else:
                    self.log_result("PUT /api/tools/{id}/upvote", False, "No tools available for upvote test")
            else:
                self.log_result("PUT /api/tools/{id}/upvote", False, "Could not fetch tools for upvote test")
        except Exception as e:
            self.log_result("PUT /api/tools/{id}/upvote", False, f"Error: {str(e)}")
        return False
        
    def test_toggle_favorite(self):
        """Test POST /api/users/favorites/{toolId}"""
        if not self.auth_token:
            self.log_result("POST /api/users/favorites/{toolId}", False, "No auth token available")
            return False
            
        try:
            # First get a tool ID
            response = self.session.get(f"{API_URL}/tools?limit=1")
            if response.status_code == 200:
                data = response.json()
                if data["tools"]:
                    tool_id = data["tools"][0]["id"]
                    
                    # Add to favorites
                    response = self.session.post(f"{API_URL}/users/favorites/{tool_id}")
                    if response.status_code == 200:
                        fav_data = response.json()
                        if fav_data.get("success") and fav_data.get("action") == "added":
                            self.log_result("POST /api/users/favorites/{toolId} (add)", True, f"Tool added to favorites")
                            
                            # Remove from favorites
                            response = self.session.post(f"{API_URL}/users/favorites/{tool_id}")
                            if response.status_code == 200:
                                unfav_data = response.json()
                                if unfav_data.get("success") and unfav_data.get("action") == "removed":
                                    self.log_result("POST /api/users/favorites/{toolId} (remove)", True, f"Tool removed from favorites")
                                    return True
                                else:
                                    self.log_result("POST /api/users/favorites/{toolId} (remove)", False, f"Failed to remove: {unfav_data}")
                            else:
                                self.log_result("POST /api/users/favorites/{toolId} (remove)", False, f"Status {response.status_code}: {response.text}")
                        else:
                            self.log_result("POST /api/users/favorites/{toolId} (add)", False, f"Failed to add: {fav_data}")
                    else:
                        self.log_result("POST /api/users/favorites/{toolId}", False, f"Status {response.status_code}: {response.text}")
                else:
                    self.log_result("POST /api/users/favorites/{toolId}", False, "No tools available for favorite test")
            else:
                self.log_result("POST /api/users/favorites/{toolId}", False, "Could not fetch tools for favorite test")
        except Exception as e:
            self.log_result("POST /api/users/favorites/{toolId}", False, f"Error: {str(e)}")
        return False
        
    def test_newsletter_subscribe(self):
        """Test POST /api/newsletter/subscribe"""
        try:
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            newsletter_data = {
                "email": f"newsletter_{timestamp}@aixploria.test"
            }
            
            response = self.session.post(f"{API_URL}/newsletter/subscribe", json=newsletter_data)
            if response.status_code == 200:
                data = response.json()
                if data.get("success"):
                    self.log_result("POST /api/newsletter/subscribe", True, f"Newsletter subscription: {data.get('message')}")
                    return True
                else:
                    self.log_result("POST /api/newsletter/subscribe", False, f"Subscription failed: {data}")
            else:
                self.log_result("POST /api/newsletter/subscribe", False, f"Status {response.status_code}: {response.text}")
        except Exception as e:
            self.log_result("POST /api/newsletter/subscribe", False, f"Error: {str(e)}")
        return False
        
    def test_get_stats(self):
        """Test GET /api/stats"""
        try:
            response = self.session.get(f"{API_URL}/stats")
            if response.status_code == 200:
                data = response.json()
                if "totalTools" in data and "totalCategories" in data and "totalUsers" in data:
                    self.log_result("GET /api/stats", True, f"Stats: {data['totalTools']} tools, {data['totalCategories']} categories, {data['totalUsers']} users")
                    return True
                else:
                    self.log_result("GET /api/stats", False, f"Invalid response format: {data}")
            else:
                self.log_result("GET /api/stats", False, f"Status {response.status_code}: {response.text}")
        except Exception as e:
            self.log_result("GET /api/stats", False, f"Error: {str(e)}")
        return False
        
    def run_all_tests(self):
        """Run all API tests in sequence"""
        print(f"\n🚀 Starting AIxploria Backend API Tests")
        print(f"Backend URL: {BASE_URL}")
        print(f"API URL: {API_URL}")
        print("=" * 60)
        
        # Test sequence
        tests = [
            ("Root Endpoint", self.test_root_endpoint),
            ("Database Seeding", self.test_seed_database),
            ("Get Tools", self.test_get_tools),
            ("Get Featured Tools", self.test_get_featured_tools),
            ("Get Latest Tools", self.test_get_latest_tools),
            ("Get Categories", self.test_get_categories),
            ("User Registration", self.test_user_registration),
            ("User Login", self.test_user_login),
            ("Get Current User", self.test_get_current_user),
            ("Upvote Tool", self.test_upvote_tool),
            ("Toggle Favorite", self.test_toggle_favorite),
            ("Newsletter Subscribe", self.test_newsletter_subscribe),
            ("Get Stats", self.test_get_stats),
        ]
        
        passed = 0
        failed = 0
        
        for test_name, test_func in tests:
            print(f"\n🧪 Testing {test_name}...")
            if test_func():
                passed += 1
            else:
                failed += 1
        
        print("\n" + "=" * 60)
        print(f"📊 TEST SUMMARY")
        print(f"✅ Passed: {passed}")
        print(f"❌ Failed: {failed}")
        print(f"📈 Success Rate: {(passed/(passed+failed)*100):.1f}%")
        
        return self.test_results

def main():
    """Main test runner"""
    tester = APITester()
    results = tester.run_all_tests()
    
    # Return results for analysis
    return results

if __name__ == "__main__":
    main()