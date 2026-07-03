# Library Management System — Backend API

A production-quality **Library Management System** backend built with **FastAPI** and **JSON file storage**. No database server required — all data persists in local JSON files.

## Features

- Full CRUD for Books, Categories, Members, and Borrow Records
- Complete borrow/return workflow with fine calculation
- Search, filter, and pagination on list endpoints
- Dashboard statistics endpoint
- Consistent JSON success/error responses
- Auto-generated Swagger documentation at `/docs`
- Health check endpoint

## Tech Stack

| Technology | Purpose |
|---|---|
| Python 3.12+ | Runtime |
| FastAPI | Web framework |
| Pydantic v2 | Validation & schemas |
| Uvicorn | ASGI server |
| JSON files | Persistent storage |

## Installation

### Prerequisites

- Python 3.12 or higher
- pip

### Setup

```bash
# Clone or navigate to the project directory
cd backend

# Create a virtual environment (recommended)
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

## Run the Server

```bash
uvicorn app.main:app --reload
```

The API will be available at:

- **API Base:** http://127.0.0.1:8000
- **Swagger UI:** http://127.0.0.1:8000/docs
- **ReDoc:** http://127.0.0.1:8000/redoc

## Folder Structure

```
backend/
├── app/
│   ├── api/
│   │   ├── books.py          # Book endpoints
│   │   ├── members.py        # Member endpoints
│   │   ├── borrow.py         # Borrow/return endpoints
│   │   ├── categories.py     # Category endpoints
│   │   ├── dashboard.py      # Dashboard statistics
│   │   └── health.py         # Health check
│   ├── models/
│   │   ├── book.py
│   │   ├── member.py
│   │   ├── borrow.py
│   │   └── category.py
│   ├── schemas/
│   │   ├── book.py
│   │   ├── member.py
│   │   ├── borrow.py
│   │   └── category.py
│   ├── database/
│   │   ├── books.json
│   │   ├── members.json
│   │   ├── borrow_records.json
│   │   └── categories.json
│   ├── services/
│   │   ├── book_service.py
│   │   ├── member_service.py
│   │   ├── borrow_service.py
│   │   ├── category_service.py
│   │   └── dashboard_service.py
│   ├── utils/
│   │   ├── file_manager.py
│   │   ├── validators.py
│   │   ├── responses.py
│   │   └── helpers.py
│   └── main.py
├── requirements.txt
├── README.md
└── .gitignore
```

## API Endpoints

### Health

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Server health check |

### Categories

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/categories` | List all categories (pagination) |
| GET | `/categories/{category_id}` | Get category by ID |
| POST | `/categories` | Create category |
| PUT | `/categories/{category_id}` | Update category |
| DELETE | `/categories/{category_id}` | Delete category |

### Books

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/books` | List books (search, filter, pagination) |
| GET | `/books/{book_id}` | Get book by ID |
| POST | `/books` | Create book |
| PUT | `/books/{book_id}` | Update book |
| DELETE | `/books/{book_id}` | Delete book |

**Search query params:** `title`, `author`, `isbn`, `publisher`  
**Filter query params:** `category_id`, `availability` (`available` / `unavailable`)  
**Pagination:** `page`, `limit`

### Members

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/members` | List members (search, filter, pagination) |
| GET | `/members/{member_id}` | Get member by ID |
| POST | `/members` | Create member |
| PUT | `/members/{member_id}` | Update member |
| DELETE | `/members/{member_id}` | Delete member |

**Search query params:** `name`, `email`  
**Filter query params:** `active`, `membership_type`  
**Pagination:** `page`, `limit`

### Borrow Records

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/borrow` | List borrow records (filter, pagination) |
| GET | `/borrow/{borrow_id}` | Get borrow record by ID |
| POST | `/borrow` | Borrow a book |
| PUT | `/borrow/{borrow_id}` | Update borrow record |
| POST | `/borrow/{borrow_id}/return` | Return a borrowed book |
| DELETE | `/borrow/{borrow_id}` | Delete returned borrow record |

**Filter query params:** `status` (`borrowed`, `returned`, `overdue`)  
**Pagination:** `page`, `limit`

### Dashboard

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/dashboard` | Library statistics overview |

## Example Requests

### Health Check

```bash
curl http://127.0.0.1:8000/health
```

**Response:**

```json
{
  "status": "healthy"
}
```

### Create a Category

```bash
curl -X POST http://127.0.0.1:8000/categories \
  -H "Content-Type: application/json" \
  -d '{"category_name": "Fiction", "description": "Fictional literature"}'
```

**Response:**

```json
{
  "success": true,
  "message": "Category created successfully",
  "data": {
    "category_id": "uuid-here",
    "category_name": "Fiction",
    "description": "Fictional literature"
  }
}
```

### Create a Book

```bash
curl -X POST http://127.0.0.1:8000/books \
  -H "Content-Type: application/json" \
  -d '{
    "title": "The Great Gatsby",
    "author": "F. Scott Fitzgerald",
    "isbn": "9780743273565",
    "category_id": "CATEGORY_UUID",
    "publisher": "Scribner",
    "publication_year": 1925,
    "quantity": 5,
    "shelf": "A-12",
    "language": "English",
    "pages": 180
  }'
```

### Create a Member

```bash
curl -X POST http://127.0.0.1:8000/members \
  -H "Content-Type: application/json" \
  -d '{
    "full_name": "Jane Doe",
    "email": "jane@example.com",
    "phone": "+1234567890",
    "address": "123 Main St",
    "membership_type": "premium",
    "active": true
  }'
```

### Borrow a Book

```bash
curl -X POST http://127.0.0.1:8000/borrow \
  -H "Content-Type: application/json" \
  -d '{
    "member_id": "MEMBER_UUID",
    "book_id": "BOOK_UUID",
    "due_date": "2026-07-15"
  }'
```

### Return a Book

```bash
curl -X POST http://127.0.0.1:8000/borrow/BORROW_UUID/return
```

**Response:**

```json
{
  "success": true,
  "message": "Book returned successfully",
  "data": {
    "borrow_id": "uuid",
    "member_id": "uuid",
    "book_id": "uuid",
    "borrow_date": "2026-07-01",
    "due_date": "2026-07-15",
    "return_date": "2026-07-01",
    "status": "returned",
    "fine": 0.0,
    "late_days": 0
  }
}
```

### Search Books

```bash
curl "http://127.0.0.1:8000/books?title=gatsby&page=1&limit=10"
```

### Filter Members

```bash
curl "http://127.0.0.1:8000/members?active=true&membership_type=premium"
```

### Dashboard

```bash
curl http://127.0.0.1:8000/dashboard
```

**Response:**

```json
{
  "success": true,
  "message": "Dashboard statistics retrieved successfully",
  "data": {
    "total_books": 5,
    "total_members": 1,
    "borrowed_books": 1,
    "available_books": 4,
    "returned_books": 0,
    "overdue_books": 0,
    "categories_count": 1
  }
}
```

### Error Response Example

```json
{
  "success": false,
  "message": "Book not found",
  "data": null
}
```

## Response Format

All API endpoints (except `/health`) return a consistent structure:

```json
{
  "success": true,
  "message": "Description of the result",
  "data": {}
}
```

Paginated list endpoints include pagination metadata inside `data`:

```json
{
  "success": true,
  "message": "Books retrieved successfully",
  "data": {
    "items": [],
    "pagination": {
      "total_items": 0,
      "total_pages": 0,
      "current_page": 1,
      "has_next": false,
      "has_previous": false
    }
  }
}
```

## Validation Rules

- **ISBN:** Must be 10 or 13 digits (hyphens optional)
- **Email:** Valid email format, unique per member
- **Quantity:** Must be a positive integer
- **Duplicate ISBN:** Rejected on create/update
- **Duplicate Email:** Rejected on create/update
- **Foreign keys:** `category_id`, `member_id`, `book_id` must reference existing records

## Fine Calculation

Late returns incur a fine of **$1.00 per day** after the due date.

## License

MIT
