import random
import string
from entity.appointment import Appointment
from repository.appointment_repository import AppointmentRepository

class AppointmentService:
    def __init__(self):
        self.repo = AppointmentRepository()

    def _generate_appt_id(self):
        suffix = "".join(random.choices(string.digits, k=6))
        return f"APT-{suffix}"

    def list_appointments(self, user_id=None):
        if user_id is not None:
            appts = self.repo.get_by_user(user_id)
        else:
            appts = self.repo.get_all()
        return [a.to_dict() for a in appts]

    def get_appointment(self, appt_id):
        appt = self.repo.get_by_id(appt_id)
        if not appt:
            return None, "Appointment not found"
        return appt.to_dict(), None

    def book_appointment(self, data):
        customer_name = (data.get("customer_name") or "").strip()
        appt_type = (data.get("appt_type") or "").strip()
        appt_date = (data.get("appt_date") or "").strip()
        time_slot = (data.get("time_slot") or "").strip()

        if not customer_name or not appt_type or not appt_date or not time_slot:
            return None, "customer_name, appt_type, appt_date, and time_slot are required"

        appt_id = (data.get("appt_id") or "").strip() or self._generate_appt_id()
        fee = data.get("fee", 99.00)
        try:
            fee = float(fee)
            if fee < 0:
                return None, "fee must be greater than or equal to 0"
        except ValueError:
            return None, "fee must be a valid number"

        new_appt = Appointment(
            appt_id=appt_id,
            user_id=data.get("user_id"),
            customer_name=customer_name,
            appt_type=appt_type,
            appt_date=appt_date,
            time_slot=time_slot,
            notes=data.get("notes"),
            fee=fee,
            payment_mode=data.get("payment_mode") or "Online UPI",
            upi_ref=data.get("upi_ref"),
            status=data.get("status") or "Upcoming",
            cancel_reason=data.get("cancel_reason"),
        )
        saved = self.repo.create(new_appt)
        return saved.to_dict(), None

    def update_status(self, appt_id, data):
        existing = self.repo.get_by_id(appt_id)
        if not existing:
            return None, "Appointment not found"

        status = (data.get("status") or "").strip()
        if not status:
            return None, "status is required"

        cancel_reason = data.get("cancel_reason")
        updated = self.repo.update_status(appt_id, status, cancel_reason)
        return updated.to_dict(), None