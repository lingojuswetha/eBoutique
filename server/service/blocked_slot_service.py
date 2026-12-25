from entity.blocked_slot import BlockedSlot
from repository.blocked_slot_repository import BlockedSlotRepository


class BlockedSlotService:
    def __init__(self):
        self.repo = BlockedSlotRepository()

    def list_blocked_slots(self, block_date=None):
        if block_date:
            slots = self.repo.get_by_date(block_date)
        else:
            slots = self.repo.get_all()
        return [s.to_dict() for s in slots]

    def add_blocked_slot(self, data):
        block_date = (data.get("block_date") or "").strip()
        time_slot = (data.get("time_slot") or "").strip()
        reason = (data.get("reason") or "Boutique Busy").strip()

        if not block_date or not time_slot:
            return None, "block_date and time_slot are required"

        saved = self.repo.create(
            BlockedSlot(block_date=block_date, time_slot=time_slot, reason=reason)
        )
        return saved.to_dict(), None

    def remove_blocked_slot(self, block_id):
        deleted = self.repo.delete(block_id)
        if not deleted:
            return False, "Blocked slot not found"
        return True, None