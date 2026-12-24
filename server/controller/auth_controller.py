from dataclasses import asdict
from flask import request, jsonify
from app.dto.user_dto import RegisterRequestDTO, LoginRequestDTO
from app.service.auth_service import AuthService
from app.exception.custom_exceptions import AppException

auth_service = AuthService()


def register_controller():
    data = request.get_json() or {}
    required = ["full_name", "email", "phone", "password"]
    if not all(data.get(field) for field in required):
        return jsonify({"status": "error", "message": "full_name, email, phone, and password are required."}), 400

    try:
        dto = RegisterRequestDTO(
            full_name=data["full_name"].strip(),
            email=data["email"].strip(),
            phone=data["phone"].strip(),
            password=data["password"],
        )
        user = auth_service.register(dto)
        return jsonify({"status": "success", "message": "Registration successful!", "user": asdict(user)}), 201
    except AppException as e:
        return jsonify({"status": "error", "message": e.message}), e.status_code


def login_controller():
    data = request.get_json() or {}
    identifier = (data.get("identifier") or data.get("email") or data.get("phone") or data.get("full_name") or "").strip()
    password = data.get("password") or ""

    if not identifier or not password:
        return jsonify({"status": "error", "message": "Email/phone/name and password are required."}), 400

    try:
        dto = LoginRequestDTO(identifier=identifier, password=password)
        user = auth_service.login(dto)
        return jsonify({"status": "success", "message": "Login successful!", "user": asdict(user)}), 200
    except AppException as e:
        return jsonify({"status": "error", "message": e.message}), e.status_code
def get_users_controller():
    users = auth_service.user_repo.get_all_users()
    return jsonify(users), 200