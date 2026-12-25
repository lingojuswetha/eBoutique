from flask import Blueprint, request, jsonify
from service.order_item_service import OrderItemService

order_item_bp = Blueprint("order_items", __name__)
order_item_service = OrderItemService()


@order_item_bp.route("/api/order-items", methods=["GET"])
def get_order_items():
    try:
        order_id = request.args.get("order_id")
        items = order_item_service.list_order_items(order_id=order_id)
        return jsonify(items), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@order_item_bp.route("/api/order-items/<int:order_item_id>", methods=["GET"])
def get_order_item(order_item_id):
    try:
        item, error = order_item_service.get_order_item(order_item_id)
        if error:
            return jsonify({"error": error}), 404
        return jsonify(item), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@order_item_bp.route("/api/order-items", methods=["POST"])
def add_order_item():
    try:
        data = request.get_json() or {}
        item, error = order_item_service.add_order_item(data)
        if error:
            return jsonify({"error": error}), 400
        return jsonify({"message": "Order item added successfully", "order_item": item}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@order_item_bp.route("/api/order-items/<int:order_item_id>", methods=["DELETE"])
def delete_order_item(order_item_id):
    try:
        deleted, error = order_item_service.delete_order_item(order_item_id)
        if error:
            return jsonify({"error": error}), 404
        return jsonify({"message": "Order item deleted successfully"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500