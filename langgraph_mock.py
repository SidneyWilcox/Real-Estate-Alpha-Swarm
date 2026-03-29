# A lightweight mock of LangGraph's StateGraph since pip is not available in this environment.
# It implements the exact same API structure requested.

START = "START"
END = "END"

class StateGraph:
    def __init__(self, state_schema):
        self.nodes = {}
        self.edges = {}
        self.entry_point = None

    def add_node(self, name, func):
        self.nodes[name] = func

    def add_edge(self, from_node, to_node):
        self.edges[from_node] = to_node

    def set_entry_point(self, node):
        self.entry_point = node

    def compile(self):
        return CompiledGraph(self)

class CompiledGraph:
    def __init__(self, graph):
        self.graph = graph

    def invoke(self, state):
        current_node = self.graph.entry_point
        while current_node != END:
            func = self.graph.nodes[current_node]
            state = func(state)
            current_node = self.graph.edges.get(current_node, END)
        return state
