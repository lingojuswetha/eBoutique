from flask import Blueprint, request, jsonify
from service.appointment_service import AppointmentService

appointment_bp = Blueprint("appointments", __name__)
appointment_service = AppointmentService()

@appointment_bp.route("/api/appointments", methods=["GET"])
def get_appointments():
    try:
        user_id = request.args.get("user_id", type=int)
        appts = appointment_service.list_appointments(user_id=user_id)
        return jsonify(appts), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@appointment_bp.route("/api/appointments/<string:appt_id>", methods=["GET"])
def get_appointment(appt_id):
    try:
        appt, error = appointment_service.get_appointment(appt_id)
        if error:
            return jsonify({"error": error}), 404
        return jsonify(appt), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@appointment_bp.route("/api/appointments", methods=["POST"])
def book_appointment():
    try:
        data = request.get_json() or {}
        appt, error = appointment_service.book_appointment(data)
        if error:
            return jsonify({"error": error}), 400
        return jsonify({"message": "Appointment booked successfully", "appointment": appt}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@appointment_bp.route("/api/appointments/<string:appt_id>/status", methods=["PUT", "PATCH"])
def update_appointment_status(appt_id):
    try:
        data = request.get_json() or {}
        appt, error = appointment_service.update_status(appt_id, data)
        if error:
            code = 404 if error == "Appointment not found" else 400
            return jsonify({"error": error}), code
        return jsonify({"message": "Appointment status updated", "appointment": appt}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500