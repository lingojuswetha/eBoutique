from flask import Blueprint, request, jsonify
from service.fabric_rate_service import FabricRateService

fabric_rate_bp = Blueprint("fabric_rates", __name__)
fabric_rate_service = FabricRateService()


@fabric_rate_bp.route("/api/fabric-rates", methods=["GET"])
def get_fabrics():
    try:
        fabric_name = request.args.get("fabric_name")
        fabrics = fabric_rate_service.list_fabrics(fabric_name=fabric_name)
        return jsonify(fabrics), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@fabric_rate_bp.route("/api/fabric-rates/<int:fabric_id>", methods=["GET"])
def get_fabric(fabric_id):
    try:
        fabric, error = fabric_rate_service.get_fabric(fabric_id)
        if error:
            return jsonify({"error": error}), 404
        return jsonify(fabric), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@fabric_rate_bp.route("/api/fabric-rates", methods=["POST"])
def create_fabric():
    try:
        data = request.get_json() or {}
        fabric, error = fabric_rate_service.create_fabric(data)
        if error:
            code = 409 if "already exists" in error else 400
            return jsonify({"error": error}), code
        return jsonify({"message": "Fabric rate created", "fabric": fabric}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@fabric_rate_bp.route("/api/fabric-rates/<int:fabric_id>", methods=["PUT", "PATCH"])
def update_fabric(fabric_id):
    try:
        data = request.get_json() or {}
        fabric, error = fabric_rate_service.update_fabric(fabric_id, data)
        if error:
            code = 404 if error == "Fabric rate not found" else 400
            return jsonify({"error": error}), code
        return jsonify({"message": "Fabric rate updated", "fabric": fabric}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@fabric_rate_bp.route("/api/fabric-rates/<int:fabric_id>", methods=["DELETE"])
def delete_fabric(fabric_id):
    try:
        deleted, error = fabric_rate_service.delete_fabric(fabric_id)
        if error:
            return jsonify({"error": error}), 404
        return jsonify({"message": "Fabric rate deleted"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500