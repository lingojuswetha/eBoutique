from flask import Blueprint, request, jsonify
from service.dress_meter_rule_service import DressMeterRuleService

dress_meter_rule_bp = Blueprint("dress_meter_rules", __name__)
dress_meter_rule_service = DressMeterRuleService()


@dress_meter_rule_bp.route("/api/dress-meter-rules", methods=["GET"])
def get_rules():
    try:
        dress_type = request.args.get("dress_type")
        rules = dress_meter_rule_service.list_rules(dress_type=dress_type)
        return jsonify(rules), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@dress_meter_rule_bp.route("/api/dress-meter-rules/<int:rule_id>", methods=["GET"])
def get_rule(rule_id):
    try:
        rule, error = dress_meter_rule_service.get_rule(rule_id)
        if error:
            return jsonify({"error": error}), 404
        return jsonify(rule), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@dress_meter_rule_bp.route("/api/dress-meter-rules", methods=["POST"])
def create_rule():
    try:
        data = request.get_json() or {}
        rule, error = dress_meter_rule_service.create_rule(data)
        if error:
            code = 409 if "already exists" in error else 400
            return jsonify({"error": error}), code
        return jsonify({"message": "Dress meter rule created", "rule": rule}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@dress_meter_rule_bp.route("/api/dress-meter-rules/<int:rule_id>", methods=["PUT", "PATCH"])
def update_rule(rule_id):
    try:
        data = request.get_json() or {}
        rule, error = dress_meter_rule_service.update_rule(rule_id, data)
        if error:
            code = 404 if error == "Dress meter rule not found" else 400
            return jsonify({"error": error}), code
        return jsonify({"message": "Dress meter rule updated", "rule": rule}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@dress_meter_rule_bp.route("/api/dress-meter-rules/<int:rule_id>", methods=["DELETE"])
def delete_rule(rule_id):
    try:
        deleted, error = dress_meter_rule_service.delete_rule(rule_id)
        if error:
            return jsonify({"error": error}), 404
        return jsonify({"message": "Dress meter rule deleted"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500