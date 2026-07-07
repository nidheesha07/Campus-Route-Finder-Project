# bfs.py
# Breadth-First Search: finds the path with the FEWEST number of stops.
# It does NOT consider distance, only hops between locations.

from collections import deque


def bfs_shortest_path(graph, start, end, blocked=None):
    """
    Finds the path from start to end using the fewest stops.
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

    visited = {start}
    queue = deque([[start]])  # queue holds full paths, not just nodes

    while queue:
        path = queue.popleft()
        current = path[-1]

        for neighbor in graph.get(current, {}):
            if neighbor in blocked or neighbor in visited:
                continue

            new_path = path + [neighbor]

            if neighbor == end:
                total_distance = calculate_path_distance(graph, new_path)
                return {
                    "path": new_path,
                    "stops": len(new_path) - 1,
                    "distance": total_distance,
                }

            visited.add(neighbor)
            queue.append(new_path)

    return None  # no path found


def calculate_path_distance(graph, path):
    """Adds up the real distance (in meters) along a given path."""
    total = 0
    for i in range(len(path) - 1):
        current_node = path[i]
        next_node = path[i + 1]
        total += graph[current_node][next_node]
    return total