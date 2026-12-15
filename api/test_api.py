import os, unittest
from fastapi.testclient import TestClient

if not os.getenv("TEST_DATABASE_URL"):
    raise RuntimeError("Provide a disposable TEST_DATABASE_URL")
os.environ["DATABASE_URL"] = os.environ["TEST_DATABASE_URL"]
from api.main import app

client = TestClient(app)

class JournalTests(unittest.TestCase):
    def profile(self,name):
        user = {"name":name,"password":"example-only-123"}
        self.assertEqual(client.post("/register",json=user).status_code,200)
        self.assertEqual(client.post("/register",json=user).status_code,409)
        token = client.post("/login",json=user).json()["token"]
        return {"Authorization":"Bearer "+token}

    def test_isolation(self):
        self.assertEqual(client.get("/health").status_code,200)
        a,b = self.profile("runner"),self.profile("jumper")
        for value in [-1,1.5,0]:
            self.assertEqual(client.post("/results",headers=a,json={"kind":"situps","value":value}).status_code,422)
        self.assertEqual(client.post("/results",headers=a,json={"kind":"run","value":1450}).status_code,200)
        self.assertEqual(client.get("/results",headers=a).json()[0]["value"],1450)
        self.assertEqual(client.get("/results",headers=b).json(),[])
        client.post("/logout",headers=a)
        self.assertEqual(client.get("/results",headers=a).status_code,401)
        self.assertEqual(client.get("/results").status_code,401)
