from flask import Blueprint, request, jsonify
from service.order_service import OrderService

order_bp = Blueprint("orders", __name__)
order_service = OrderService()

@order_bp.route("/api/orders", methods=["GET"])
def get_orders():
    try:
        user_id = request.args.get("user_id", type=int)
        orders = order_service.list_orders(user_id=user_id)
        return jsonify(orders), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@order_bp.route("/api/orders/<string:order_id>", methods=["GET"])
def get_order(order_id):
    try:
        order, error = order_service.get_order(order_id)
        if error:
            return jsonify({"error": error}), 404
        return jsonify(order), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@order_bp.route("/api/orders", methods=["POST"])
def create_order():
    try:
        data = request.get_json() or {}
        order, error = order_service.create_order(data)
        if error:
            return jsonify({"error": error}), 400
        return jsonify({"message": "Order placed successfully", "order": order}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@order_bp.route("/api/orders/<string:order_id>/status", methods=["PUT", "PATCH"])
def update_order_status(order_id):
    try:
        data = request.get_json() or {}
        order, error = order_service.update_status(order_id, data)
        if error:
            code = 404 if error == "Order not found" else 400
            return jsonify({"error": error}), code
        return jsonify({"message": "Order status updated", "order": order}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500