from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from .. import crud, schemas
from ..database import get_db

router = APIRouter()

@router.post("/orders")
def create_new_order(order: schemas.OrderCreate, db: Session = Depends(get_db)):
    created_order = crud.create_order(db=db, order_data=order)

    return {
        "order_id": created_order.id,   # ✔ FE hiểu
        "total": created_order.total_price,
        "message": "Order created successfully"
    }


@router.post("/contact")
def create_contact_form_entry(message: schemas.ContactMessageCreate, db: Session = Depends(get_db)):
    crud.create_contact_message(db=db, message=message)
    return {"message": "Contact message received"}