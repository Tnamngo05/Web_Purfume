from fastapi import FastAPI, Depends
from sqlalchemy.orm import Session
from fastapi.middleware.cors import CORSMiddleware
from . import models, crud, schemas
from .database import engine, get_db
from .routers import auth, products, orders, vnpay
from .sample_data import sample_products
import os


# Tạo tất cả các bảng trong database
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="X2TN Perfume API",
    version="1.0.0",
    openapi_url="/x2tn_shop.json"
)

# Cấu hình CORS
origins = [
    "http://localhost:5173", # Địa chỉ của frontend React
    "http://127.0.0.1:5173",
]
 

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/auth", tags=["Đăng nhập"])
app.include_router(products.router, tags=[" Quản lý sản phẩm"])
app.include_router(orders.router, tags=["Liên hệ & Đơn hàng"])
app.include_router(vnpay.router, prefix="/payment", tags=["Thanh toán VNPay"])



@app.on_event("startup")
def on_startup():
    # Tạo user admin mẫu khi khởi động
    db = next(get_db())
    admin_user = crud.get_user_by_username(db, "admin")
    if not admin_user:
        user_in = schemas.UserCreate(username="admin", password="admin123")
        crud.create_user(db=db, user=user_in)
        print("Admin user created with username 'admin' and password 'admin123'")
    
    # Thêm dữ liệu sản phẩm mẫu nếu DB trống
    products = crud.get_products(db)
    if not products:
        print("Database is empty. Seeding with sample products...")
        for p_data in sample_products:
            # Chuyển đổi key cho phù hợp với model
            p_data_model = {
                "name": p_data.get("name"),
                "brand": p_data.get("brand"),
                "price": p_data.get("price"),
                "image_url": p_data.get("image"),
                "category": p_data.get("category"),
                "gender": p_data.get("gender"),
                "description": p_data.get("description"),
                "stock": p_data.get("stock"),
                "is_featured": p_data.get("isFeatured"),
            }
            product_schema = schemas.ProductCreate(**p_data_model)
            crud.create_product(db, product_schema)
        print(f"Seeded {len(sample_products)} products.")

@app.get("/")
def read_root():
    return {"message": "Welcome to X2TN Perfume API"}

    