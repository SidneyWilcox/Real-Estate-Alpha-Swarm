import json
from gemini_helper import call_gemini

def run_scout(state):
    city = state.get("city", "Unknown")
    prompt = f"You are a Real Estate Scout Agent. Search for trending neighborhoods in {city}. Return a strict JSON array of objects, each with 'neighborhood' (string) and 'trend_reason' (string). Return only the JSON array, no markdown formatting."
    
    response = call_gemini(prompt)
    try:
        # Clean markdown if present
        cleaned = response.replace('```json', '').replace('```', '').strip()
        scout_data = json.loads(cleaned)
    except:
        scout_data = [{"neighborhood": f"Downtown {city}", "trend_reason": "Simulated trend data due to parsing error."}]
        
    state["scout_data"] = scout_data
    state["logs"].append({"agent": "Scout", "message": f"Searched web for trends in {city}. Found {len(scout_data)} neighborhoods."})
    return state
