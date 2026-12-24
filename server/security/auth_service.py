from app.dto.user_dto import RegisterRequestDTO, LoginRequestDTO, UserResponseDTO
from app.entity.user import User
from app.repository.user_repository import UserRepository
from app.security.security import hash_password, verify_password
from app.exception.custom_exceptions import UserAlreadyExistsError, InvalidCredentialsError


class AuthService:
    def __init__(self):
        self.user_repo = UserRepository()

    def register(self, dto: RegisterRequestDTO) -> UserResponseDTO:
        if self.user_repo.find_by_identifier(dto.email) or self.user_repo.find_by_identifier(dto.phone):
            raise UserAlreadyExistsError("User already exists with this email or phone.")

        new_user = User(
            full_name=dto.full_name,
            email=dto.email,
            phone=dto.phone,
            password_hash=hash_password(dto.password),
            role="customer",
        )
        user_id = self.user_repo.create_user(new_user)
        return UserResponseDTO(
            user_id=user_id,
            full_name=new_user.full_name,
            email=new_user.email,
            phone=new_user.phone,
            role=new_user.role,
        )

    def login(self, dto: LoginRequestDTO) -> UserResponseDTO:
        user = self.user_repo.find_by_identifier(dto.identifier)
        if not user or not verify_password(dto.password, user.password_hash):
            raise InvalidCredentialsError()

        return UserResponseDTO(
            user_id=user.user_id,
            full_name=user.full_name,
            email=user.email,
            phone=user.phone,
            role=user.role,
            created_at=user.created_at,
        )