from flask import Blueprint, request, jsonify
from service.catalog_service import CatalogService

catalog_bp = Blueprint("catalog", __name__)
catalog_service = CatalogService()

@catalog_bp.route("/api/catalog", methods=["GET"])
def get_catalog():
    try:
        items = catalog_service.list_items()
        return jsonify(items), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@catalog_bp.route("/api/catalog/<int:item_id>", methods=["GET"])
def get_catalog_item(item_id):
    try:
        item, error = catalog_service.get_item(item_id)
        if error:
            return jsonify({"error": error}), 404
        return jsonify(item), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@catalog_bp.route("/api/catalog", methods=["POST"])
def add_catalog_item():
    try:
        data = request.get_json() or {}
        item, error = catalog_service.add_item(data)
        if error:
            return jsonify({"error": error}), 400
        return jsonify({"message": "Catalog item added successfully", "item": item}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500