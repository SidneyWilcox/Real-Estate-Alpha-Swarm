import json
from gemini_helper import call_gemini

def run_closer(state):
    zoning_data = state.get("zoning_data", [])
    
    prompt = f"You are a Deal Closer Agent. Generate a financial ROI report and a draft LOI for the top neighborhood from this list: {json.dumps(zoning_data)}. Return a strict JSON object with 'top_neighborhood', 'roi_report' (string), and 'draft_loi' (string). Return only the JSON object, no markdown formatting."
    
    response = call_gemini(prompt)
    try:
        cleaned = response.replace('```json', '').replace('```', '').strip()
        closer_data = json.loads(cleaned)
    except:
        closer_data = {
            "top_neighborhood": zoning_data[0]["neighborhood"] if zoning_data else "Unknown",
            "roi_report": "Simulated ROI report due to parsing error.",
            "draft_loi": "Simulated LOI due to parsing error."
        }
        
    state["closer_data"] = closer_data
    state["logs"].append({"agent": "Closer", "message": f"Generated ROI report and draft LOI for {closer_data.get('top_neighborhood', 'Unknown')}."})
    return state
