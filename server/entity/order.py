from datetime import datetime

class Order:
    def __init__(
        self,
        order_id,
        customer_name,
        delivery_mode,
        payment_mode,
        total_amount,
        user_id=None,
        upi_ref=None,
        delivery_address=None,
        status="Order Placed",
        cancelled_by=None,
        cancel_reason=None,
        fabric_advance_paid=0.00,
        store_cash_received=False,
        via_appointment=False,
        appointment_ref=None,
        appt_credit_approved=False,
        order_date=None,
    ):
        self.order_id = order_id
        self.user_id = user_id
        self.customer_name = customer_name
        self.delivery_mode = delivery_mode
        self.payment_mode = payment_mode
        self.upi_ref = upi_ref
        self.delivery_address = delivery_address
        self.status = status or "Order Placed"
        self.cancelled_by = cancelled_by
        self.cancel_reason = cancel_reason
        self.fabric_advance_paid = float(fabric_advance_paid) if fabric_advance_paid is not None else 0.00
        self.total_amount = float(total_amount)
        self.store_cash_received = bool(store_cash_received)
        self.via_appointment = bool(via_appointment)
        self.appointment_ref = appointment_ref
        self.appt_credit_approved = bool(appt_credit_approved)
        self.order_date = order_date

    def to_dict(self):
        return {
            "order_id": self.order_id,
            "user_id": self.user_id,
            "customer_name": self.customer_name,
            "delivery_mode": self.delivery_mode,
            "payment_mode": self.payment_mode,
            "upi_ref": self.upi_ref,
            "delivery_address": self.delivery_address,
            "status": self.status,
            "cancelled_by": self.cancelled_by,
            "cancel_reason": self.cancel_reason,
            "fabric_advance_paid": self.fabric_advance_paid,
            "total_amount": self.total_amount,
            "store_cash_received": self.store_cash_received,
            "via_appointment": self.via_appointment,
            "appointment_ref": self.appointment_ref,
            "appt_credit_approved": self.appt_credit_approved,
            "order_date": self.order_date.strftime("%Y-%m-%d %H:%M:%S")
            if isinstance(self.order_date, datetime)
            else self.order_date,
        }