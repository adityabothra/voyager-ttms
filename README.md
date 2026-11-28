# Tour & Travel Management System (TTMS)

**Submitted by:** Aditya Bothra   

## Overview

The **Tour & Travel Management System (TTMS)** is a full-stack, enterprise-grade travel agency and holiday management platform.

## Key Functional Modules Implemented

**| Section | Functional Requirement | Implemented Features & Endpoints |**
| **1.1** | **User Authentication & Role Management** | Role-based authentication (Customer, Agent, Admin, Guide, Driver, Partner), session management, brute-force lockout protection (after 5 failed attempts), account status verification (`/api/auth/login`, `/api/auth/register`). |
| **1.2** | **Customer Account Management** | Customer profiles, contact details, travel preferences (meal types, seat choices, travel pace), verified government/passport documents, and saved family/co-traveler profiles (`/api/auth/profile/:userId`). |
| **1.3** | **Tour Package Management** | Admin & Agent catalog management: Create, Modify, Publish, Unpublish, and Delete tour packages with comprehensive day-by-day itineraries, inclusions/exclusions, pricing tiers, and seat inventory (`/api/packages`). |
| **1.4** | **Search, Browse & Recommendation** | Multi-criteria search (keyword, destination, price budget slider, category, rating filter), recommendation engine (Trending, Featured, Top Rated), detailed view with day-wise schedule accordion and reviews (`/api/packages/recommendations`). |
| **1.5** | **Booking & Reservation Management** | Complete lifecycle following Level 2 & Level 3 DFD: Seat availability check (0.3.1), traveler validation (0.3.2.1), booking confirmation (0.3.2.2), printable e-ticket generation with QR code (0.3.2.3), and cancellation with policy-based refund calculation (`/api/bookings`). |
| **1.6** | **Hotel & Transport Management** | Hotel inventory management (room types, nightly rates, availability), transport fleet dispatch (luxury SUVs, Volvo coaches, high-altitude 4x4s), chauffeur assignment, conflict detection, and partner reservation confirmation portal (`/api/inventory`). |
| **1.7** | **Tour Guide & Staff Management** | Tour guide profiles, languages spoken, specializations, tourist manifest inspection, and driver dispatch console with live trip duty status updates (`/api/staff`). |
| **1.8** | **Billing & Payment Management** | Itemized tax invoices with GST calculation, promotional coupon engine (`ADITYA2026`, `WELCOME10`), simulated payment gateway (UPI/QR, Card, Net Banking), and refund credit tracking (`/api/payments`). |
| **1.9** | **Notifications & Alerts** | Real-time on-screen notification center with unread badges, automated triggers for bookings, receipts, and advisories, plus multi-channel simulation (In-App, SMS, Email) (`/api/notifications`). |
| **1.10** | **Reports & Data Management** | Executive KPI dashboard (Total Bookings, Revenue, Occupancy Rate, Passengers), package performance leaderboard, CSV export, and Data Store D6 security audit log viewer (`/api/reports`). |

##  Demo Role Credentials:
For seamless evaluation, TTMS includes a **Quick Demo Switcher** in the top navigation bar. You can also sign in with any of the accounts below (all passwords are `password123`):

| Role | Username / Email | Password | Primary Perspective |
|---|---|---|---|
| **Customer** | `customer@ttms.com` | `password123` | Search, book tours, view e-tickets, cancel & track refunds |
| **Travel Agent** | `agent@ttms.com` | `password123` | Create & manage tour packages, check availability, view sales |
| **Administrator** | `admin@ttms.com` | `password123` | Executive KPI analytics, audit logs (D6), staff & fleet controls |
| **Tour Guide** | `guide@ttms.com` | `password123` | View assigned tours, passenger manifests, daily itineraries |
| **Driver** | `driver@ttms.com` | `password123` | Pickup schedules, passenger counts, update trip status |
| **Partner** | `partner@ttms.com` | `password123` | Hospitality & transit partner allocation confirmation |

## 🛠️ Tech Stack
- **Backend:** Node.js, Express 5, File-backed JSON Database Engine with transactional consistency, UUID, CORS.
- **Frontend:** React 18, Vite, Tailwind CSS, Lucide Icons, Canvas Confetti.
- **Architecture:** Monolithic Full-Stack Single-Port Deployment (Express serves both REST APIs and the compiled Vite React Single Page Application on `http://localhost:5000`).
## Academic References

1. Pressman, R. S., & Maxim, B. R. (2020). *Software Engineering: A Practitioner's Approach* (9th ed.). McGraw-Hill.
2. Sommerville, I. (2015). *Software Engineering* (10th ed.). Pearson.
3. DeMarco, T. (1979). *Structured Analysis and System Specification*. Prentice-Hall.
4. IEEE Std 830-1998. *IEEE Recommended Practice for Software Requirements Specifications*. IEEE.
