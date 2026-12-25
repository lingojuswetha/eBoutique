from datetime import date, datetime


class BlockedSlot:
    def __init__(
        self,
        block_date,
        time_slot,
        reason="Boutique Busy",
        block_id=None,
        created_at=None,
    ):
        self.block_id = block_id
        self.block_date = block_date
        self.time_slot = time_slot
        self.reason = reason or "Boutique Busy"
        self.created_at = created_at

    def to_dict(self):
        return {
            "block_id": self.block_id,
            "block_date": self.block_date.strftime("%Y-%m-%d")
            if isinstance(self.block_date, (date, datetime))
            else self.block_date,
            "time_slot": self.time_slot,
            "reason": self.reason,
            "created_at": self.created_at.strftime("%Y-%m-%d %H:%M:%S")
            if isinstance(self.created_at, datetime)
            else self.created_at,
        }