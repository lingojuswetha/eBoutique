from flask import Flask, jsonify, request
from flask_cors import CORS
import mysql.connector
from controller.catalog_controller import catalog_bp

app = Flask(__name__)
CORS(app)

# Register Catalog blueprint (uses catalog_items table)
app.register_blueprint(catalog_bp)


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


# ---------------- APPOINTMENTS ROUTES ----------------
@app.route('/api/appointments', methods=['GET'])
def get_appointments():
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM appointments ORDER BY id DESC")
        appointments = cursor.fetchall()
        cursor.close()
        conn.close()
        return jsonify(appointments), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/api/appointments', methods=['POST'])
def book_appointment():
    data = request.get_json()
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            """INSERT INTO appointments (appt_id, customer_name, appt_type, appt_date, slot, notes, fee, payment_mode, payment_status, status)
               VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)""",
            (
                data.get('apptId'), data.get('customerName'), data.get('type'),
                data.get('date'), data.get('slot'), data.get('notes'),
                data.get('fee', 99), data.get('paymentMode'),
                data.get('paymentStatus', 'Paid ₹99'), data.get('status', 'Upcoming')
            )
        )
        conn.commit()
        cursor.close()
        conn.close()
        return jsonify({"message": "Appointment booked!"}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == '__main__':
    app.run(debug=True, port=5000, use_reloader=False)