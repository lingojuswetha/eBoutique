import random
import string
from entity.order import Order
from repository.order_repository import OrderRepository

VALID_DELIVERY_MODES = {"Home Delivery", "Store Pickup"}
VALID_CANCELLED_BY = {"Customer", "Owner"}

class OrderService:
    def __init__(self):
        self.repo = OrderRepository()

    def _generate_order_id(self):
        suffix = "".join(random.choices(string.digits, k=6))
        return f"ORD-{suffix}"

    def list_orders(self, user_id=None):
        if user_id is not None:
            orders = self.repo.get_by_user(user_id)
        else:
            orders = self.repo.get_all()
        return [o.to_dict() for o in orders]

    def get_order(self, order_id):
        order = self.repo.get_by_id(order_id)
        if not order:
            return None, "Order not found"
        return order.to_dict(), None

    def create_order(self, data):
        customer_name = (data.get("customer_name") or "").strip()
        delivery_mode = (data.get("delivery_mode") or "").strip()
        payment_mode = (data.get("payment_mode") or "").strip()
        total_amount = data.get("total_amount")

        if not customer_name or not delivery_mode or not payment_mode or total_amount is None:
            return None, "customer_name, delivery_mode, payment_mode, and total_amount are required"

        if delivery_mode not in VALID_DELIVERY_MODES:
            return None, f"Invalid delivery_mode. Allowed: {', '.join(sorted(VALID_DELIVERY_MODES))}"

        try:
            total_amount = float(total_amount)
            if total_amount < 0:
                return None, "total_amount must be greater than or equal to 0"
        except ValueError:
            return None, "total_amount must be a valid number"

        try:
            fabric_advance_paid = float(data.get("fabric_advance_paid", 0.00))
        except ValueError:
            return None, "fabric_advance_paid must be a valid number"

        cancelled_by = data.get("cancelled_by")
        if cancelled_by and cancelled_by not in VALID_CANCELLED_BY:
            return None, f"Invalid cancelled_by. Allowed: {', '.join(sorted(VALID_CANCELLED_BY))}"

        order_id = (data.get("order_id") or "").strip() or self._generate_order_id()

        new_order = Order(
            order_id=order_id,
            user_id=data.get("user_id"),
            customer_name=customer_name,
            delivery_mode=delivery_mode,
            payment_mode=payment_mode,
            upi_ref=data.get("upi_ref"),
            delivery_address=data.get("delivery_address"),
            status=data.get("status") or "Order Placed",
            cancelled_by=cancelled_by,
            cancel_reason=data.get("cancel_reason"),
            fabric_advance_paid=fabric_advance_paid,
            total_amount=total_amount,
            store_cash_received=data.get("store_cash_received", False),
            via_appointment=data.get("via_appointment", False),
            appointment_ref=data.get("appointment_ref"),
            appt_credit_approved=data.get("appt_credit_approved", False),
        )
        saved = self.repo.create(new_order)
        return saved.to_dict(), None

    def update_status(self, order_id, data):
        existing = self.repo.get_by_id(order_id)
        if not existing:
            return None, "Order not found"

        status = (data.get("status") or "").strip()
        if not status:
            return None, "status is required"

        cancelled_by = data.get("cancelled_by")
        if cancelled_by and cancelled_by not in VALID_CANCELLED_BY:
            return None, f"Invalid cancelled_by. Allowed: {', '.join(sorted(VALID_CANCELLED_BY))}"

        cancel_reason = data.get("cancel_reason")
        updated = self.repo.update_status(order_id, status, cancelled_by, cancel_reason)
        return updated.to_dict(), None