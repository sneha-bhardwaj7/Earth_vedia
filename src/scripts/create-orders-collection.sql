-- Firebase Firestore Collection Structure
-- Collection: orders
-- Document structure:

{
  "userId": "string",
  "orderNumber": "string",
  "orderDate": "timestamp",
  "status": "string", // processing, shipped, delivered, cancelled
  "totalAmount": "number",
  "items": [
    {
      "id": "string",
      "name": "string",
      "image": "string",
      "price": "number",
      "quantity": "number",
      "size": "string",
      "color": "string"
    }
  ],
  "shippingAddress": {
    "name": "string",
    "street": "string",
    "city": "string",
    "state": "string",
    "zipCode": "string",
    "phone": "string"
  },
  "paymentMethod": "string",
  "deliveryDate": "timestamp", // for delivered orders
  "expectedDelivery": "timestamp", // for shipped orders
  "trackingNumber": "string"
}
