# app.py
# This is the Flask web server. It connects our HTML/JS frontend
# to our Python graph, BFS, and Dijkstra backend code.

from flask import Flask, render_template, request, jsonify

from graph import CAMPUS_GRAPH, get_all_locations, is_valid_location
from bfs import bfs_shortest_path
from dijkstra import dijkstra_shortest_path

app = Flask(__name__)


@app.route("/")
def home():
    """Shows the main webpage."""
    return render_template("index.html")


@app.route("/api/locations")
def locations():
    """Sends the full list of campus locations to the frontend."""
    return jsonify(get_all_locations())


@app.route("/api/route", methods=["POST"])
def find_route():
    """
    Receives a start location, end location, algorithm choice,
    and optional blocked location. Returns the calculated route.
    """
    data = request.get_json()

    start = data.get("start")
    end = data.get("end")
    algorithm = data.get("algorithm", "bfs")
    blocked_name = data.get("blocked")

    if not is_valid_location(start) or not is_valid_location(end):
        return jsonify({"error": "Invalid start or destination."}), 400

    blocked = set()
    if blocked_name and is_valid_location(blocked_name):
        blocked.add(blocked_name)

    if algorithm == "dijkstra":
        result = dijkstra_shortest_path(CAMPUS_GRAPH, start, end, blocked)
    else:
        result = bfs_shortest_path(CAMPUS_GRAPH, start, end, blocked)

    if result is None:
        return jsonify({"error": "No route found between these locations."}), 404

    result["algorithm"] = "Dijkstra" if algorithm == "dijkstra" else "BFS"
    return jsonify(result)


@app.route("/api/compare", methods=["POST"])
def compare_routes():
    """Runs BOTH BFS and Dijkstra and returns both results, for comparison."""
    data = request.get_json()

    start = data.get("start")
    end = data.get("end")
    blocked_name = data.get("blocked")

    if not is_valid_location(start) or not is_valid_location(end):
        return jsonify({"error": "Invalid start or destination."}), 400

    blocked = set()
    if blocked_name and is_valid_location(blocked_name):
        blocked.add(blocked_name)

    bfs_result = bfs_shortest_path(CAMPUS_GRAPH, start, end, blocked)
    dijkstra_result = dijkstra_shortest_path(CAMPUS_GRAPH, start, end, blocked)

    return jsonify({
        "bfs": bfs_result,
        "dijkstra": dijkstra_result,
    })


@app.route("/api/reachable", methods=["POST"])
def reachable_locations():
    """
    Returns every location reachable from a given start point,
    optionally avoiding a blocked location.
    """
    data = request.get_json()
    start = data.get("start")
    blocked_name = data.get("blocked")

    if not is_valid_location(start):
        return jsonify({"error": "Invalid start location."}), 400

    blocked = set()
    if blocked_name and is_valid_location(blocked_name):
        blocked.add(blocked_name)

    reachable = []
    for location in get_all_locations():
        if location == start or location in blocked:
            continue
        result = bfs_shortest_path(CAMPUS_GRAPH, start, location, blocked)
        if result is not None:
            reachable.append(location)

    return jsonify(reachable)


if __name__ == "__main__":
    app.run(debug=True)