from pydantic import BaseModel
from typing import Optional, List

# Product Schemas
class ProductBase(BaseModel):
    name: str
    brand: Optional[str] = None
    price: float
    image_url: Optional[str] = None
    category: Optional[str] = "Nước hoa"
    gender: Optional[str] = "Unisex"
    description: Optional[str] = None
    stock: int
    is_featured: bool = False

class ProductCreate(ProductBase):
    pass

class ProductUpdate(ProductBase):
    pass

class Product(ProductBase):
    id: int

    class Config:
        from_attributes = True


# User & Token Schemas
class UserBase(BaseModel):
    username: str

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: int
    is_active: bool

    class Config:
        orm_mode = True


class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None


# -------------------------
# Order Schemas
# -------------------------

# Item trong giỏ hàng
class OrderItem(BaseModel):
    product_id: int
    quantity: int
    price: float


# Dùng khi tạo đơn hàng
class OrderCreate(BaseModel):
    fullName: str
    email: str
    phone: str
    address: str
    city: str
    district: str
    ward: str
    paymentMethod: str
    note: Optional[str] = None
    cart: List[dict]   # hoặc List[OrderItem] tuỳ CRUD
    total: float


# Schema trả về cho FE
class Order(BaseModel):
    id: int
    status: Optional[str] = "pending"
    total: float
    message: Optional[str] = "Order created successfully"

    class Config:
        from_attributes = True


# Contact Schemas
class ContactMessageCreate(BaseModel):
    name: str
    email: str
    phone: Optional[str] = None
    subject: str
    message: str
