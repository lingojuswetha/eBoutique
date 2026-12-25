from datetime import date, datetime

class Appointment:
    def __init__(
        self,
        appt_id,
        customer_name,
        appt_type,
        appt_date,
        time_slot,
        user_id=None,
        notes=None,
        fee=99.00,
        payment_mode="Online UPI",
        upi_ref=None,
        status="Upcoming",
        cancel_reason=None,
        created_at=None,
    ):
        self.appt_id = appt_id
        self.user_id = user_id
        self.customer_name = customer_name
        self.appt_type = appt_type
        self.appt_date = appt_date
        self.time_slot = time_slot
        self.notes = notes
        self.fee = float(fee) if fee is not None else 99.00
        self.payment_mode = payment_mode or "Online UPI"
        self.upi_ref = upi_ref
        self.status = status or "Upcoming"
        self.cancel_reason = cancel_reason
        self.created_at = created_at

    def to_dict(self):
        return {
            "appt_id": self.appt_id,
            "user_id": self.user_id,
            "customer_name": self.customer_name,
            "appt_type": self.appt_type,
            "appt_date": self.appt_date.isoformat() if isinstance(self.appt_date, date) else str(self.appt_date),
            "time_slot": self.time_slot,
            "notes": self.notes,
            "fee": float(self.fee),
            "payment_mode": self.payment_mode,
            "upi_ref": self.upi_ref,
            "status": self.status,
            "cancel_reason": self.cancel_reason,
            "created_at": self.created_at.strftime("%Y-%m-%d %H:%M:%S")
            if isinstance(self.created_at, datetime)
            else self.created_at,
        }