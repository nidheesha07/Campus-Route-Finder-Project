# dijkstra.py
# Dijkstra's Algorithm: finds the path with the SHORTEST total distance.
# It considers the actual meters between locations, not just number of stops.

import heapq


def dijkstra_shortest_path(graph, start, end, blocked=None):
    """
    Finds the path from start to end with the smallest total distance.
    'blocked' is an optional set of location names to avoid completely.
    Returns a dictionary with the path, number of stops, and total distance,
    or None if no path exists.
    """
    if blocked is None:
        blocked = set()

    if start in blocked or end in blocked:
        return None

    if start == end:
        return {"path": [start], "stops": 0, "distance": 0}

    # distances[node] = shortest known distance from start to node
    distances = {node: float("inf") for node in graph}
    distances[start] = 0

    # previous[node] = the node we came from on the shortest path
    previous = {}

    # priority queue holds tuples of (distance_so_far, node)
    priority_queue = [(0, start)]
    visited = set()

    while priority_queue:
        current_distance, current_node = heapq.heappop(priority_queue)

        if current_node in visited:
            continue
        visited.add(current_node)

        if current_node == end:
            break

        for neighbor, weight in graph.get(current_node, {}).items():
            if neighbor in blocked:
                continue

            new_distance = current_distance + weight

            if new_distance < distances.get(neighbor, float("inf")):
                distances[neighbor] = new_distance
                previous[neighbor] = current_node
                heapq.heappush(priority_queue, (new_distance, neighbor))

    if distances.get(end, float("inf")) == float("inf"):
        return None  # no path found

    # rebuild the path by walking backwards from end to start
    path = [end]
    while path[-1] != start:
        path.append(previous[path[-1]])
    path.reverse()

    return {
        "path": path,
        "stops": len(path) - 1,
        "distance": distances[end],
    }