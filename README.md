# Lanna Brew Coffee App

Repository: `pun-cafe-shop-app` | Course: `FullStack-169`

เว็บแอปพลิเคชันร้านกาแฟแบบ Full-Stack พัฒนาตามแนวทาง **DTI201 Full-Stack Web Development (Lab 01–10)** ครอบคลุมตั้งแต่ Semantic HTML, Responsive CSS & Accessibility, Client-side Validation, React Service Layer ไปจนถึง Express REST API และ JSON Data Storage

## สถาปัตยกรรมและเทคโนโลยี

- **Frontend:** React 19, TypeScript, Vite, React Router DOM, Semantic HTML5 & CSS Variables (Responsive + Accessible)
- **Backend:** Node.js, Express 5 (MVC: Routes, Middlewares, Controllers), JSON file storage

## การติดตั้งและเริ่มต้นใช้งาน

### 1. ตั้งค่า Environment

**Backend** (`backend/.env` คัดลอกจาก `backend/.env.example`):
```env
MONGODB_URI="mongodb+srv://<DB_USER>:<ENCODED_PASSWORD>@<YOUR_HOST>/lanna_brew?retryWrites=true&w=majority"
PORT=3001
ALLOWED_ORIGINS="http://localhost:3000,http://127.0.0.1:3000"
```

**Frontend** (`frontend/.env` คัดลอกจาก `frontend/.env.example` หากต้องการเปลี่ยนพอร์ต API):
```env
SERVER_URI="http://localhost:3001"
```

### 2. ติดตั้ง Dependencies และ Seed ข้อมูลเริ่มต้น

```bash
cd backend
npm install
npm run seed
npm run dev
```

เปิดอีก Terminal สำหรับ Frontend:
```bash
cd frontend
npm install
npm run dev
```

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:3001` (`GET /health` สำหรับตรวจสถานะ)

---

## API Endpoints

| Method | Endpoint | คำอธิบาย |
| :--- | :--- | :--- |
| `GET` | `/health` | ตรวจสอบสถานะการทำงานของเซิร์ฟเวอร์ |
| `GET` | `/api/products` | ดึงรายการสินค้า (รองรับ `limit`, `offset`, `search`, `filterCategory`) |
| `POST` | `/api/products` | เพิ่มเมนูสินค้าใหม่ |
| `GET` | `/api/products/:name` | ดูข้อมูลสินค้าตามชื่อภาษาอังกฤษ |
| `PATCH` | `/api/products/:name` | แก้ไขข้อมูลสินค้าบางฟิลด์ |
| `DELETE` | `/api/products/:name` | ลบสินค้าตามชื่อภาษาอังกฤษ (คืน `204 No Content`) |
| `GET` | `/api/orders` | ดึงรายการบิลทั้งหมด (รองรับ `limit`, `offset`, `search` ชื่อลูกค้า) |
| `POST` | `/api/orders` | สร้างบิลคำสั่งซื้อใหม่พร้อมรายการสินค้า |
| `GET` | `/api/orders/:orderListId` | ดูรายละเอียดบิลและรายการสินค้าภายในบิล |
| `GET` | `/api/orders/items/:orderId` | ดูรายละเอียดรายการสั่งซื้อรายชิ้น |

### ตัวอย่างการทดสอบด้วย `curl` (Lab 05)

```bash
# 1. ตรวจสอบสถานะเซิร์ฟเวอร์
curl -s http://localhost:3001/health

# 2. ดึงรายการเครื่องดื่มทั้งหมด
curl -s "http://localhost:3001/api/products?filterCategory=beverage&limit=10&offset=0"

# 3. เพิ่มสินค้าใหม่
curl -i -X POST http://localhost:3001/api/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Cold Brew","thaiName":"โคลด์บรูว์","description":"กาแฟสกัดเย็น หอมนุ่ม","category":"beverage","price":70}'

# 4. สร้างคำสั่งซื้อ (แทน <PRODUCT_ID> ด้วย id จากขั้นตอนที่ 2 หรือ 3)
curl -i -X POST http://localhost:3001/api/orders \
  -H "Content-Type: application/json" \
  -d '{"customerName":"สมชาย","orders":[{"product":"<PRODUCT_ID>","quantity":2}]}'
```

---

## Data Dictionary (Lab 10)

### 1. Collection: `products` (`Product`)
| Field | Type | Required | Constraints / Notes | Example |
| :--- | :--- | :--- | :--- | :--- |
| `_id` (`id`) | ObjectId | Auto | Primary Key (แปลงเป็น `id` ใน JSON response) | `"665f1a2b3c4d5e6f78901234"` |
| `name` | String | Yes | Unique, trimmed, non-empty (ชื่อภาษาอังกฤษ) | `"Latte"` |
| `thaiName` | String | Yes | Unique, trimmed, non-empty (ชื่อภาษาไทย) | `"ลาเต้"` |
| `description` | String | Yes | Trimmed, non-empty | `"กาแฟนุ่มละมุน กลมกล่อม"` |
| `category` | String | Yes | Enum: `"beverage"` \| `"bakery"` | `"beverage"` |
| `price` | Number | Yes | Finite number `>= 0` (หน่วย: บาท) | `60` |
| `createdAt` | Date | Auto | Mongoose timestamp | `"2026-12-15T07:00:00.000Z"` |
| `updatedAt` | Date | Auto | Mongoose timestamp | `"2026-12-15T07:00:00.000Z"` |

### 2. Collection: `orderlists` (`OrderList`)
| Field | Type | Required | Constraints / Notes | Example |
| :--- | :--- | :--- | :--- | :--- |
| `_id` (`id`) | ObjectId | Auto | Primary Key (หัวบิล) | `"665f1a2b3c4d5e6f78901235"` |
| `customerName` | String | Yes | Trimmed, non-empty | `"สมชาย"` |
| `createdAt` | Date | Auto | เวลาที่ออกบิล | `"2026-12-15T07:10:00.000Z"` |
| `updatedAt` | Date | Auto | Mongoose timestamp | `"2026-12-15T07:10:00.000Z"` |

### 3. Collection: `orders` (`OrderItem`)
| Field | Type | Required | Constraints / Notes | Example |
| :--- | :--- | :--- | :--- | :--- |
| `_id` (`id`) | ObjectId | Auto | Primary Key (รายการในบิล) | `"665f1a2b3c4d5e6f78901236"` |
| `orderList` | ObjectId | Yes | Ref -> `OrderList` | `"665f1a2b3c4d5e6f78901235"` |
| `product` | ObjectId | Yes | Ref -> `Product` (populate ใน response) | `"665f1a2b3c4d5e6f78901234"` |
| `price` | Number | Yes | Snapshot ราคาสินค้า ณ เวลาสั่งซื้อ (`>= 0`) | `60` |
| `quantity` | Number | Yes | Integer `>= 1` | `2` |
| `createdAt` | Date | Auto | Mongoose timestamp | `"2026-12-15T07:10:00.000Z"` |
| `updatedAt` | Date | Auto | Mongoose timestamp | `"2026-12-15T07:10:00.000Z"` |
