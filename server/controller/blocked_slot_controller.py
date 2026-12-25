from flask import Blueprint, request, jsonify
from service.blocked_slot_service import BlockedSlotService

blocked_slot_bp = Blueprint("blocked_slots", __name__)
blocked_slot_service = BlockedSlotService()


@blocked_slot_bp.route("/api/blocked-slots", methods=["GET"])
def get_blocked_slots():
    try:
        block_date = request.args.get("block_date")
        slots = blocked_slot_service.list_blocked_slots(block_date=block_date)
        return jsonify(slots), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@blocked_slot_bp.route("/api/blocked-slots", methods=["POST"])
def add_blocked_slot():
    try:
        data = request.get_json() or {}
        slot, error = blocked_slot_service.add_blocked_slot(data)
        if error:
            return jsonify({"error": error}), 400
        return jsonify({"message": "Blocked slot added", "blocked_slot": slot}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@blocked_slot_bp.route("/api/blocked-slots/<int:block_id>", methods=["DELETE"])
def remove_blocked_slot(block_id):
    try:
        deleted, error = blocked_slot_service.remove_blocked_slot(block_id)
        if error:
            return jsonify({"error": error}), 404
        return jsonify({"message": "Blocked slot removed"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500