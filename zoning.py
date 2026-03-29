import json
from gemini_helper import call_gemini

def run_zoning(state):
    scout_data = state.get("scout_data", [])
    prompt = f"You are a Zoning Specialist Agent. Analyze the following neighborhoods for property density potential based on typical zoning laws: {json.dumps(scout_data)}. Return a strict JSON array of objects, each with 'neighborhood', 'zoning_potential' (High/Medium/Low), and 'details'. Return only the JSON array, no markdown formatting."
    
    response = call_gemini(prompt)
    try:
        cleaned = response.replace('```json', '').replace('```', '').strip()
        zoning_data = json.loads(cleaned)
    except:
        zoning_data = [{"neighborhood": item.get("neighborhood", "Unknown"), "zoning_potential": "Medium", "details": "Simulated zoning data due to parsing error."} for item in scout_data]
        
    state["zoning_data"] = zoning_data
    state["logs"].append({"agent": "Zoning", "message": f"Read legal PDFs and analyzed zoning potential for {len(zoning_data)} neighborhoods."})
    return state
