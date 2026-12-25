from entity.fabric_rate import FabricRate
from repository.fabric_rate_repository import FabricRateRepository


class FabricRateService:
    def __init__(self):
        self.repo = FabricRateRepository()

    def list_fabrics(self, fabric_name=None):
        if fabric_name:
            fabric = self.repo.get_by_name(fabric_name)
            return [fabric.to_dict()] if fabric else []
        fabrics = self.repo.get_all()
        return [f.to_dict() for f in fabrics]

    def get_fabric(self, fabric_id):
        fabric = self.repo.get_by_id(fabric_id)
        if not fabric:
            return None, "Fabric rate not found"
        return fabric.to_dict(), None

    def create_fabric(self, data):
        fabric_name = (data.get("fabric_name") or "").strip()
        price_per_meter = data.get("price_per_meter")

        if not fabric_name or price_per_meter is None:
            return None, "fabric_name and price_per_meter are required"

        try:
            price_per_meter = float(price_per_meter)
            if price_per_meter < 0:
                return None, "price_per_meter must be >= 0"
        except (ValueError, TypeError):
            return None, "price_per_meter must be a valid number"

        existing = self.repo.get_by_name(fabric_name)
        if existing:
            return None, f"Fabric '{fabric_name}' already exists"

        saved = self.repo.create(
            FabricRate(fabric_name=fabric_name, price_per_meter=price_per_meter)
        )
        return saved.to_dict(), None

    def update_fabric(self, fabric_id, data):
        existing = self.repo.get_by_id(fabric_id)
        if not existing:
            return None, "Fabric rate not found"

        price_per_meter = data.get("price_per_meter", existing.price_per_meter)

        try:
            price_per_meter = float(price_per_meter)
            if price_per_meter < 0:
                return None, "price_per_meter must be >= 0"
        except (ValueError, TypeError):
            return None, "price_per_meter must be a valid number"

        updated = self.repo.update(fabric_id, price_per_meter)
        return updated.to_dict(), None

    def delete_fabric(self, fabric_id):
        deleted = self.repo.delete(fabric_id)
        if not deleted:
            return False, "Fabric rate not found"
        return True, None