import requests
import sys
import json
from datetime import datetime
import os

class RomanticChatAPITester:
    def __init__(self):
        # Use the public backend URL from frontend .env
        with open('/app/frontend/.env', 'r') as f:
            for line in f:
                if line.startswith('REACT_APP_BACKEND_URL='):
                    self.base_url = line.split('=', 1)[1].strip()
                    break
        
        self.api_url = f"{self.base_url}/api"
        self.tokens = {}
        self.tests_run = 0
        self.tests_passed = 0
        self.message_id = None
        self.poll_id = None

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED {details}")
        else:
            print(f"❌ {name} - FAILED {details}")
        return success

    def test_login_accounts(self):
        """Test login for both potato and tomato accounts"""
        print("\n🔐 Testing Login Functionality...")
        
        accounts = [
            ("potato", "1"),
            ("tomato", "1")
        ]
        
        all_passed = True
        for username, password in accounts:
            try:
                response = requests.post(f"{self.api_url}/auth/login", 
                    json={"username": username, "password": password},
                    timeout=10
                )
                
                if response.status_code == 200:
                    data = response.json()
                    if data.get('success') and data.get('token'):
                        self.tokens[username] = data['token']
                        self.log_test(f"Login {username}", True, f"Token: {data['token'][:20]}...")
                    else:
                        self.log_test(f"Login {username}", False, "Invalid response format")
                        all_passed = False
                else:
                    self.log_test(f"Login {username}", False, f"Status: {response.status_code}")
                    all_passed = False
                    
            except Exception as e:
                self.log_test(f"Login {username}", False, f"Error: {str(e)}")
                all_passed = False
        
        # Test invalid credentials
        try:
            response = requests.post(f"{self.api_url}/auth/login", 
                json={"username": "invalid", "password": "wrong"},
                timeout=10
            )
            success = response.status_code == 401
            self.log_test("Invalid login rejection", success, f"Status: {response.status_code}")
            if not success:
                all_passed = False
        except Exception as e:
            self.log_test("Invalid login rejection", False, f"Error: {str(e)}")
            all_passed = False
            
        return all_passed

    def test_messages_api(self):
        """Test message-related endpoints"""
        print("\n💬 Testing Messages API...")
        
        all_passed = True
        
        # Test get messages (should work without auth for now)
        try:
            response = requests.get(f"{self.api_url}/messages", timeout=10)
            success = response.status_code == 200
            if success:
                messages = response.json()
                self.log_test("Get messages", True, f"Found {len(messages)} messages")
            else:
                self.log_test("Get messages", False, f"Status: {response.status_code}")
                all_passed = False
        except Exception as e:
            self.log_test("Get messages", False, f"Error: {str(e)}")
            all_passed = False
        
        return all_passed

    def test_message_reactions(self):
        """Test message reaction functionality"""
        print("\n❤️ Testing Message Reactions...")
        
        if not self.tokens.get('potato'):
            self.log_test("Message reactions", False, "No potato token available")
            return False
        
        # First, we need a message ID. Let's try to get existing messages
        try:
            response = requests.get(f"{self.api_url}/messages", timeout=10)
            if response.status_code == 200:
                messages = response.json()
                if messages:
                    self.message_id = messages[0].get('id')
                    
                    if self.message_id:
                        # Test adding a reaction
                        reaction_response = requests.post(
                            f"{self.api_url}/messages/{self.message_id}/react",
                            params={"emoji": "❤️", "username": "potato"},
                            timeout=10
                        )
                        
                        success = reaction_response.status_code == 200
                        if success:
                            data = reaction_response.json()
                            self.log_test("Add message reaction", True, f"Reactions: {data.get('reactions', {})}")
                        else:
                            self.log_test("Add message reaction", False, f"Status: {reaction_response.status_code}")
                        return success
                    else:
                        self.log_test("Message reactions", False, "No message ID found")
                        return False
                else:
                    self.log_test("Message reactions", False, "No messages available to react to")
                    return False
            else:
                self.log_test("Message reactions", False, f"Failed to get messages: {response.status_code}")
                return False
                
        except Exception as e:
            self.log_test("Message reactions", False, f"Error: {str(e)}")
            return False

    def test_photo_upload(self):
        """Test photo upload functionality"""
        print("\n📸 Testing Photo Upload...")
        
        try:
            # Create a simple test image file
            test_image_content = b"fake_image_data_for_testing"
            
            files = {
                'file': ('test.jpg', test_image_content, 'image/jpeg')
            }
            data = {'username': 'potato'}
            
            response = requests.post(f"{self.api_url}/upload/photo", 
                files=files, data=data, timeout=10)
            
            if response.status_code == 200:
                result = response.json()
                if result.get('success') and result.get('url'):
                    self.log_test("Photo upload", True, f"URL: {result['url']}")
                    
                    # Test accessing the uploaded file
                    file_url = f"{self.base_url}{result['url']}"
                    file_response = requests.get(file_url, timeout=10)
                    file_success = file_response.status_code == 200
                    self.log_test("Photo access", file_success, f"Status: {file_response.status_code}")
                    
                    return True
                else:
                    self.log_test("Photo upload", False, "Invalid response format")
                    return False
            else:
                self.log_test("Photo upload", False, f"Status: {response.status_code}")
                return False
                
        except Exception as e:
            self.log_test("Photo upload", False, f"Error: {str(e)}")
            return False

    def test_polls_api(self):
        """Test poll-related endpoints"""
        print("\n📊 Testing Polls API...")
        
        all_passed = True
        
        # Test get polls
        try:
            response = requests.get(f"{self.api_url}/polls", timeout=10)
            success = response.status_code == 200
            if success:
                polls = response.json()
                self.log_test("Get polls", True, f"Found {len(polls)} polls")
                
                # If there are existing polls, test voting
                if polls:
                    poll = polls[0]
                    self.poll_id = poll.get('id')
                    
                    if self.poll_id and poll.get('options'):
                        vote_response = requests.post(
                            f"{self.api_url}/polls/{self.poll_id}/vote",
                            params={"option": poll['options'][0], "username": "potato"},
                            timeout=10
                        )
                        
                        vote_success = vote_response.status_code == 200
                        if vote_success:
                            vote_data = vote_response.json()
                            self.log_test("Poll voting", True, f"Votes: {vote_data.get('votes', {})}")
                        else:
                            self.log_test("Poll voting", False, f"Status: {vote_response.status_code}")
                            all_passed = False
            else:
                self.log_test("Get polls", False, f"Status: {response.status_code}")
                all_passed = False
                
        except Exception as e:
            self.log_test("Get polls", False, f"Error: {str(e)}")
            all_passed = False
        
        return all_passed

    def test_games_api(self):
        """Test games-related endpoints"""
        print("\n🎮 Testing Games API...")
        
        try:
            response = requests.get(f"{self.api_url}/games", timeout=10)
            success = response.status_code == 200
            if success:
                games = response.json()
                self.log_test("Get games", True, f"Found {len(games)} games")
            else:
                self.log_test("Get games", False, f"Status: {response.status_code}")
            return success
        except Exception as e:
            self.log_test("Get games", False, f"Error: {str(e)}")
            return False

    def test_websocket_endpoint(self):
        """Test WebSocket endpoint availability (basic connectivity)"""
        print("\n🔌 Testing WebSocket Endpoint...")
        
        try:
            # We can't easily test WebSocket in this simple script, 
            # but we can check if the endpoint exists by making an HTTP request
            # WebSocket endpoints typically return 426 Upgrade Required for HTTP requests
            ws_url = f"{self.base_url}/api/ws?username=potato"
            response = requests.get(ws_url, timeout=5)
            
            # WebSocket endpoints should return 426 or similar for HTTP requests
            success = response.status_code in [426, 400, 405]  # Expected for WebSocket endpoints
            self.log_test("WebSocket endpoint", success, f"Status: {response.status_code} (expected non-200)")
            return success
            
        except Exception as e:
            self.log_test("WebSocket endpoint", False, f"Error: {str(e)}")
            return False

    def run_all_tests(self):
        """Run all backend API tests"""
        print(f"🚀 Starting Romantic Chat API Tests")
        print(f"📡 Backend URL: {self.base_url}")
        print("=" * 60)
        
        # Test each component
        results = []
        results.append(self.test_login_accounts())
        results.append(self.test_messages_api())
        results.append(self.test_message_reactions())
        results.append(self.test_photo_upload())
        results.append(self.test_polls_api())
        results.append(self.test_games_api())
        results.append(self.test_websocket_endpoint())
        
        # Print summary
        print("\n" + "=" * 60)
        print(f"📊 Test Summary: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All backend tests PASSED!")
            return 0
        else:
            print(f"⚠️  {self.tests_run - self.tests_passed} tests FAILED")
            return 1

def main():
    tester = RomanticChatAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())