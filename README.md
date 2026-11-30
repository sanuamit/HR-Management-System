# HR Management System (MERN)

A runnable starter HR panel built with MongoDB, Express, React (Vite), and Node.js.

## Requirements
- Node.js 20.19+ or 22.12+
- npm
- MongoDB Atlas account (or local MongoDB)
- VS Code

## 1. Open the project
Extract the ZIP, then open the `HR-Management-System` folder in VS Code.

## 2. Configure MongoDB
1. Create a free MongoDB Atlas cluster.
2. Create a database user and allow your current IP in Network Access.
3. Copy the Node.js connection string.
4. Copy `server/.env.example` to `server/.env`.
5. Set `MONGO_URI` and replace `JWT_SECRET` with a long random value.

Example:
```env
PORT=5000
MONGO_URI=mongodb+srv://USERNAME:PASSWORD@cluster0.example.mongodb.net/hr_management?retryWrites=true&w=majority
JWT_SECRET=replace-this-with-a-long-random-secret
CLIENT_URL=http://localhost:5173
```
If your password contains special characters, URL-encode them.

## 3. Install dependencies
Open a VS Code terminal at the project root and run:
```powershell
cd server
npm install
cd ../client
npm install
```

## 4. Create the first HR/Admin account
Open a terminal:
```powershell
cd server
npm run seed:admin
```
Default credentials:
- Email: `admin@hr.local`
- Password: `Admin@12345`

Change the password after your first login. The seed command creates the account only if it does not already exist.

## 5. Run the app
Use two VS Code terminals.

Terminal 1:
```powershell
cd server
npm run dev
```

Terminal 2:
```powershell
cd client
npm run dev
```
Open http://localhost:5173

## Included modules
- JWT login and role-based access (Admin, HR, Employee)
- Dashboard overview
- Employee CRUD (create, list, update, delete)
- Department CRUD (create and list)
- Attendance records (HR/Admin can mark attendance)
- Leave requests and HR approval/rejection
- Payroll records and employee payroll view
- Responsive sidebar and dashboard UI

## Important notes
- This is a functional MVP/starter, not a production-certified payroll product.
- Payroll values are manually entered; tax, PF, ESI, statutory compliance and payslip PDF generation are not included.
- Configure HTTPS, secure secrets, backups, audit logs, rate limiting, email verification, and stronger validation before production use.
- Never commit `.env` files or real employee data to GitHub.
