import requests
import time

BASE_URL = "http://localhost:5000"

def test_operational_scenarios():
    print("Starting verification of operational scenarios...")

    # 1. Setup Food Counter and Tag
    print("\n[SCENARIO 15: Tag Registration]")
    tag_id = "TAG_TEST_001"
    res = requests.post(f"{BASE_URL}/api/tags", json={"id": tag_id, "name": "Test User Tray"})
    print(f"Tag Registered: {res.status_code}")

    res = requests.post(f"{BASE_URL}/api/food-counters", json={"id": 1, "name": "Counter 1", "type": "SINGLE"})
    print(f"Food Counter Registered: {res.status_code}")

    # 2. Simulate Transaction (Scenario 1)
    print("\n[SCENARIO 1: Normal Transaction]")
    txn_data = {
        "counter": 1,
        "tag": tag_id,
        "items": [{"type": "Main Item", "weight": 150.0}]
    }
    res = requests.post(f"{BASE_URL}/api/transaction", json=txn_data)
    print(f"Transaction Result: {res.json()}")
    assert res.json()["tag_name"] == "Test User Tray"

    # 3. Simulate Negative Weight / Return (Scenario 8)
    print("\n[SCENARIO 8: Negative Weight / Return]")
    err_data = {
        "counter": 1,
        "message": f"Negative weight/Return detected for tag: {tag_id}"
    }
    res = requests.post(f"{BASE_URL}/api/error", json=err_data)
    print(f"Error Logged: {res.status_code}")

    # 4. Check Command Queue (Scenario 10)
    print("\n[SCENARIO 10: Remote Reset Command]")
    res = requests.post(f"{BASE_URL}/api/counter/1/reset", json={"command": "RESET"})
    print(f"Command Queued: {res.status_code}")
    
    res = requests.get(f"{BASE_URL}/api/counter/1/command")
    print(f"Command Polled: {res.json()}")
    assert res.json()["command"] == "RESET"

    # 5. Check Maintenance Mode (Scenario 9)
    print("\n[SCENARIO 9: Maintenance Mode]")
    res = requests.post(f"{BASE_URL}/api/counter/1/reset", json={"command": "MAINTENANCE"})
    print(f"Maintenance Command Queued: {res.status_code}")
    
    res = requests.get(f"{BASE_URL}/api/counter/1/command")
    print(f"Maintenance Command Polled: {res.json()}")
    assert res.json()["command"] == "MAINTENANCE"

    print("\nVerification completed successfully!")

if __name__ == "__main__":
    try:
        test_operational_scenarios()
    except Exception as e:
        print(f"Verification failed: {e}")
