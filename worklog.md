---
Task ID: 1
Agent: Main Agent
Task: Build "تطبيق الخروج الذكي للطالبات" (Smart Student Checkout System)

Work Log:
- Updated Prisma schema with CheckoutRequest model (id, studentName, parentImage, status, createdAt, updatedAt)
- Pushed schema to SQLite database
- Created public/uploads directory for image storage
- Updated layout.tsx with Arabic RTL support (Cairo font, dir="rtl", lang="ar")
- Created API route POST /api/requests - submit new checkout request with image upload
- Created API route GET /api/requests - fetch all requests
- Created API route PATCH /api/requests - update request status (approved/rejected)
- Created API route GET /api/requests/status - search requests by student name
- Built complete frontend page with 3 tabs:
  1. Submit Request - form with student name + image upload with drag/drop preview
  2. Track Request - search by name with status results
  3. Admin Dashboard - stats cards, filterable table, accept/reject actions
- Image security: file type validation (JPG/PNG/WebP/GIF), size limit (5MB), unique filenames
- Professional Arabic UI with responsive design, RTL support, gradient background
- All lint checks pass, dev server running successfully

Stage Summary:
- Complete fullstack application built with Next.js 16 + Prisma + Tailwind CSS + shadcn/ui
- All 3 interfaces (parent, status check, admin) working in single page with tab navigation
- API routes handle CRUD operations with proper validation and error handling
- Images uploaded to public/uploads with unique filenames
