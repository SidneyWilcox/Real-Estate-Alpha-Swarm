import sys
import json
from langgraph_mock import StateGraph, START, END
from scout import run_scout
from zoning import run_zoning
from closer import run_closer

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
        
    if "logs" not in state:
        state["logs"] = []

    # Build LangGraph
    workflow = StateGraph(dict)
    
    workflow.add_node("scout", run_scout)
    workflow.add_node("zoning", run_zoning)
    workflow.add_node("closer", run_closer)
    
    workflow.add_edge("scout", "zoning")
    workflow.add_edge("zoning", "closer")
    workflow.add_edge("closer", END)
    
    workflow.set_entry_point("scout")
    
    app = workflow.compile()
    
    final_state = app.invoke(state)
    
    print(json.dumps({
        "golden_leads": {
            "city": final_state.get("city"),
            "scout_data": final_state.get("scout_data"),
            "zoning_data": final_state.get("zoning_data"),
            "closer_data": final_state.get("closer_data")
        },
        "logs": final_state.get("logs")
    }))

if __name__ == "__main__":
    main()
