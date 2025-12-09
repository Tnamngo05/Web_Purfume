from fastapi import APIRouter
from fastapi.responses import JSONResponse
from datetime import datetime
import urllib.parse
import hmac, hashlib

router = APIRouter()

VNPAY_TMN_CODE = "BW35LAIR"
VNPAY_HASH_SECRET = "70UYQR5HV5S0OQCYAPYCR6EFUGEW2471"
VNPAY_RETURN_URL = "http://localhost:5173/payment-success"
VNPAY_PAYMENT_URL = "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html"


@router.post("/create")
async def create_payment(data: dict):
    amount = int(data.get("total", 0))
    order_id = data.get("orderId", "0")


    params = {
        "vnp_Version": "2.1.0",
        "vnp_Command": "pay",
        "vnp_TmnCode": VNPAY_TMN_CODE,
        "vnp_Amount": amount * 100, 
        "vnp_CurrCode": "VND",
        "vnp_TxnRef": datetime.now().strftime("%Y%m%d%H%M%S"),
        "vnp_OrderInfo": "Thanh toan don hang",
        "vnp_OrderType": "other",
        "vnp_Locale": "vn",
        "vnp_ReturnUrl": VNPAY_RETURN_URL,
        "vnp_IpAddr": "127.0.0.1",
        "vnp_CreateDate": datetime.now().strftime("%Y%m%d%H%M%S"),
        "vnp_OrderInfo": f"Thanh toan don hang {order_id}",

    }

    # Sort params
    sorted_params = sorted(params.items())
    query = urllib.parse.urlencode(sorted_params)

    # Hash
    hash_value = hmac.new(
        VNPAY_HASH_SECRET.encode("utf-8"),
        query.encode("utf-8"),
        hashlib.sha512
    ).hexdigest()

    payment_url = f"{VNPAY_PAYMENT_URL}?{query}&vnp_SecureHash={hash_value}"

    return JSONResponse({"payment_url": payment_url})
