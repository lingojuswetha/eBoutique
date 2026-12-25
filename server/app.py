from flask import Flask, jsonify, request
from flask_cors import CORS
import mysql.connector
from controller.catalog_controller import catalog_bp
from controller.appointment_controller import appointment_bp
from controller.order_controller import order_bp
from controller.order_item_controller import order_item_bp
from controller.wishlist_controller import wishlist_bp
from controller.blocked_slot_controller import blocked_slot_bp
from controller.dress_meter_rule_controller import dress_meter_rule_bp
from controller.fabric_rate_controller import fabric_rate_bp

app = Flask(__name__)
CORS(app)

# Register Catalog blueprint (uses catalog_items table)
app.register_blueprint(catalog_bp)
app.register_blueprint(appointment_bp)
app.register_blueprint(order_bp)
app.register_blueprint(order_item_bp)
app.register_blueprint(wishlist_bp)
app.register_blueprint(blocked_slot_bp)
app.register_blueprint(dress_meter_rule_bp)
app.register_blueprint(fabric_rate_bp)


def get_db_connection():
    return mysql.connector.connect(
        host="localhost",
        user="root",
        password="Lingoju",
        database="eboutique_db"
    )


@app.route('/')
def home():
    return jsonify({"message": "eBoutique Flask server is running!"})


@app.route('/api/test-db')
def test_db():
    try:
        conn = get_db_connection()
        conn.close()
        return jsonify({"status": "success", "message": "MySQL connected successfully!"})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500


# ---------------- AUTH ROUTES ----------------
@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json() or {}
    full_name = data.get('full_name')
    email = data.get('email')
    phone = data.get('phone', '')
    password = data.get('password')

    if not full_name or not email or not password:
        return jsonify({"error": "All fields are required"}), 400

    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO users (full_name, email, phone, password_hash, role) VALUES (%s, %s, %s, %s, %s)",
            (full_name, email, phone, password, 'customer')
        )
        conn.commit()
        cursor.close()
        conn.close()
        return jsonify({"message": "Registration successful!"}), 201
    except mysql.connector.IntegrityError:
        return jsonify({"error": "Email or phone already registered"}), 409
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    identifier = data.get('identifier') or data.get('email') or data.get('phone') or data.get('full_name')
    password = data.get('password')

    if not identifier or not password:
        return jsonify({"error": "Email/phone and password are required"}), 400

    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute(
            """SELECT user_id, full_name, email, phone, role
               FROM users
               WHERE (email = %s OR phone = %s OR full_name = %s) AND password_hash = %s""",
            (identifier, identifier, identifier, password)
        )
        user = cursor.fetchone()
        cursor.close()
        conn.close()

        if user:
            return jsonify({"message": "Login successful!", "user": user}), 200
        return jsonify({"error": "Invalid email/phone or password"}), 401
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ---------------- USERS ROUTE ----------------
@app.route('/users', methods=['GET'])
def get_users():
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT user_id, full_name, email, phone, role, created_at FROM users")
        users = cursor.fetchall()
        cursor.close()
        conn.close()
        return jsonify(users), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == '__main__':
    app.run(debug=True, port=5000, use_reloader=False)