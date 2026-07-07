# graph.py
# This file stores the campus map as a graph.
# Each location is a "node". Each path between two locations is an "edge"
# with a distance in meters.

CAMPUS_GRAPH = {
    "Hostel": {"Main Gate": 300, "Sports Complex": 400},
    "Main Gate": {"Hostel": 300, "Admin Block": 200, "Parking": 100},
    "Admin Block": {"Main Gate": 200, "Library": 150, "Canteen": 180, "Parking": 150},
    "Parking": {"Main Gate": 100, "Admin Block": 150},
    "Library": {"Admin Block": 150, "APJ Kalam Block": 250, "Sports Complex": 350},
    "Canteen": {"Admin Block": 180, "Auditorium": 220, "Health Center": 300},
    "Auditorium": {"Canteen": 220, "APJ Kalam Block": 200},
    "APJ Kalam Block": {"Library": 250, "Auditorium": 200},
    "Sports Complex": {"Hostel": 400, "Library": 350, "Health Center": 150},
    "Health Center": {"Sports Complex": 150, "Canteen": 300},
}


def get_all_locations():
    """Returns a sorted list of every location name in the campus."""
    return sorted(CAMPUS_GRAPH.keys())


def is_valid_location(name):
    """Checks if a location name actually exists in the graph."""
    return name in CAMPUS_GRAPH