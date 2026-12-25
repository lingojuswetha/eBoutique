from flask import Blueprint, request, jsonify
from service.wishlist_service import WishlistService

wishlist_bp = Blueprint("wishlist", __name__)
wishlist_service = WishlistService()


@wishlist_bp.route("/api/wishlist", methods=["GET"])
def get_wishlist():
    try:
        user_id = request.args.get("user_id", type=int)
        items = wishlist_service.list_wishlist(user_id=user_id)
        return jsonify(items), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@wishlist_bp.route("/api/wishlist", methods=["POST"])
def add_to_wishlist():
    try:
        data = request.get_json() or {}
        item, error = wishlist_service.add_to_wishlist(data)
        if error == "Item is already in wishlist":
            return jsonify({"message": error, "wishlist_item": item}), 200
        if error:
            return jsonify({"error": error}), 400
        return jsonify({"message": "Added to wishlist", "wishlist_item": item}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@wishlist_bp.route("/api/wishlist/<int:wishlist_id>", methods=["DELETE"])
def remove_from_wishlist(wishlist_id):
    try:
        deleted, error = wishlist_service.remove_from_wishlist(wishlist_id)
        if error:
            return jsonify({"error": error}), 404
        return jsonify({"message": "Removed from wishlist"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500