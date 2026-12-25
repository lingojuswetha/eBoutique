from entity.dress_meter_rule import DressMeterRule
from repository.dress_meter_rule_repository import DressMeterRuleRepository


class DressMeterRuleService:
    def __init__(self):
        self.repo = DressMeterRuleRepository()

    def list_rules(self, dress_type=None):
        if dress_type:
            rule = self.repo.get_by_dress_type(dress_type)
            return [rule.to_dict()] if rule else []
        rules = self.repo.get_all()
        return [r.to_dict() for r in rules]

    def get_rule(self, rule_id):
        rule = self.repo.get_by_id(rule_id)
        if not rule:
            return None, "Dress meter rule not found"
        return rule.to_dict(), None

    def create_rule(self, data):
        dress_type = (data.get("dress_type") or "").strip()
        required_meters = data.get("required_meters")
        base_stitching_fee = data.get("base_stitching_fee")

        if not dress_type or required_meters is None or base_stitching_fee is None:
            return None, "dress_type, required_meters, and base_stitching_fee are required"

        try:
            required_meters = float(required_meters)
            base_stitching_fee = float(base_stitching_fee)
            if required_meters <= 0 or base_stitching_fee < 0:
                return None, "required_meters must be > 0 and base_stitching_fee must be >= 0"
        except (ValueError, TypeError):
            return None, "required_meters and base_stitching_fee must be valid numbers"

        existing = self.repo.get_by_dress_type(dress_type)
        if existing:
            return None, f"Rule for '{dress_type}' already exists"

        saved = self.repo.create(
            DressMeterRule(
                dress_type=dress_type,
                required_meters=required_meters,
                base_stitching_fee=base_stitching_fee,
            )
        )
        return saved.to_dict(), None

    def update_rule(self, rule_id, data):
        existing = self.repo.get_by_id(rule_id)
        if not existing:
            return None, "Dress meter rule not found"

        required_meters = data.get("required_meters", existing.required_meters)
        base_stitching_fee = data.get("base_stitching_fee", existing.base_stitching_fee)

        try:
            required_meters = float(required_meters)
            base_stitching_fee = float(base_stitching_fee)
            if required_meters <= 0 or base_stitching_fee < 0:
                return None, "required_meters must be > 0 and base_stitching_fee must be >= 0"
        except (ValueError, TypeError):
            return None, "required_meters and base_stitching_fee must be valid numbers"

        updated = self.repo.update(rule_id, required_meters, base_stitching_fee)
        return updated.to_dict(), None

    def delete_rule(self, rule_id):
        deleted = self.repo.delete(rule_id)
        if not deleted:
            return False, "Dress meter rule not found"
        return True, None