import sys
import json

def main():
    input_data = sys.stdin.read()
    if not input_data:
        print(json.dumps({"error": "No input provided"}))
        return
    
    try:
        state = json.loads(input_data)
    except Exception as e:
        print(json.dumps({"error": str(e)}))
        return
    
    step = state.get("step", "init")
    city = state.get("city", "San Francisco")
    
    if step == "init":
        # Return prompt for Scout
        prompt = f"You are a Real Estate Scout Agent. Search for trending neighborhoods in {city}. Return a strict JSON array of objects, each with 'neighborhood' (string) and 'trend_reason' (string). Return only the JSON array, no markdown formatting."
        print(json.dumps({
            "next_agent": "Scout",
            "prompt": prompt,
            "state": state
        }))
    elif step == "scout_done":
        scout_data = state.get("scout_data", [])
        prompt = f"You are a Zoning Specialist Agent. Analyze the following neighborhoods for property density potential based on typical zoning laws: {json.dumps(scout_data)}. Return a strict JSON array of objects, each with 'neighborhood', 'zoning_potential' (High/Medium/Low), and 'details'. Return only the JSON array, no markdown formatting."
        print(json.dumps({
            "next_agent": "Zoning",
            "prompt": prompt,
            "state": state
        }))
    elif step == "zoning_done":
        zoning_data = state.get("zoning_data", [])
        prompt = f"You are a Deal Closer Agent. Generate a financial ROI report and a draft LOI for the top neighborhood from this list: {json.dumps(zoning_data)}. Return a strict JSON object with 'top_neighborhood', 'roi_report' (string), and 'draft_loi' (string). Return only the JSON object, no markdown formatting."
        print(json.dumps({
            "next_agent": "Closer",
            "prompt": prompt,
            "state": state
        }))
    elif step == "closer_done":
        closer_data = state.get("closer_data", {})
        print(json.dumps({
            "next_agent": "done",
            "golden_leads": {
                "city": city,
                "scout_data": state.get("scout_data"),
                "zoning_data": state.get("zoning_data"),
                "closer_data": closer_data
            },
            "state": state
        }))
    else:
        print(json.dumps({"error": "Unknown step"}))

if __name__ == "__main__":
    main()
