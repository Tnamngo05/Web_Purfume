from sqlalchemy import Boolean, Column, Integer, String, Float, Text
from .database import Base

class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True, nullable=False)
    brand = Column(String, index=True)
    price = Column(Float, nullable=False)
    image_url = Column(String)
    category = Column(String, default="Nước hoa")
    gender = Column(String, default="Unisex")
    description = Column(Text)
    stock = Column(Integer, default=0)
    is_featured = Column(Boolean, default=False)

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    is_active = Column(Boolean, default=True)

class Order(Base):
    __tablename__ = "orders"
    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String, nullable=False)
    email = Column(String, nullable=False)
    phone = Column(String, nullable=False)
    address = Column(String, nullable=False)
    city = Column(String, nullable=False)
    district = Column(String, nullable=False)
    ward = Column(String, nullable=False)
    note = Column(Text)
    payment_method = Column(String, nullable=False)
    cart_items = Column(Text) # Lưu cart dưới dạng chuỗi JSON cho đơn giản
    total_price = Column(Float, nullable=False)

class ContactMessage(Base):
    __tablename__ = "contact_messages"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, nullable=False)
    phone = Column(String)
    subject = Column(String, nullable=False)
    message = Column(Text, nullable=False)