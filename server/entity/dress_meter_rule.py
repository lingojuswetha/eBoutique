class DressMeterRule:
    def __init__(self, dress_type, required_meters, base_stitching_fee, rule_id=None):
        self.rule_id = rule_id
        self.dress_type = dress_type
        self.required_meters = float(required_meters)
        self.base_stitching_fee = float(base_stitching_fee)

    def to_dict(self):
        return {
            "rule_id": self.rule_id,
            "dress_type": self.dress_type,
            "required_meters": self.required_meters,
            "base_stitching_fee": self.base_stitching_fee,
        }