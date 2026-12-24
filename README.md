
# Bobbins & Bins

**For every skein, spool & stitch.**

Bobbins & Bins is a full-stack craft supply inventory application designed to help makers organize, track, and find the materials in their collections. The project was inspired by two features that were difficult to find together in existing inventory apps: barcode scanning for faster product entry and the ability to manage multiple types of craft fibers in one place. Built around the needs of makers who work across different fiber crafts, the application brings those supplies together in a single inventory.

## Overview

The application allows users to create an account, manage a personal supply inventory, and keep track of product details such as brand, color, quantity, fiber content, dye lot, and storage location.

A barcode lookup feature connects users to an existing shared product catalog or an external product database, reducing the amount of information they need to enter manually.

## Features

- **User authentication:** Account creation, sign-in, email confirmation, and password recovery using Supabase Auth.
- **Inventory management:** Add, edit, view, and organize individual craft supply entries.
- **Multiple supply categories:** Supports yarn, embroidery floss, crochet thread, and sewing thread.
- **Detailed product information:** Track brand, color, color family, color number, quantity, weight, length, fiber composition, dye lot, storage location, and notes.
- **Barcode scanning and lookup:** Scan product barcodes using a device camera or enter them manually.
- **Shared product catalog:** Look up existing product information and submit new products for review before they are added to the shared catalog.
- **External barcode lookup:** Uses the UPCitemdb API as a fallback when a barcode isn't found in the shared catalog. Retrieved information can be reviewed and corrected before saving.
- **Inventory search and organization:** Search supplies by product, brand, color, barcode, and storage location. Filter by category and customize inventory display preferences.
- **Responsive interface:** Designed for use across desktop and mobile devices.
- **Account and inventory preferences:** Configure visible supply categories and preferred inventory views and sorting.

## Technologies

- **Frontend:** React, TypeScript, Vite
- **Routing:** React Router
- **Backend and database:** Supabase, PostgreSQL
- **Authentication:** Supabase Auth
- **Barcode scanning:** html5-qrcode
- **External product data:** UPCitemdb API
- **Styling:** CSS
- **Deployment:** GitHub Pages and GitHub Actions

## Development Context

Independently designed and developed as a full-stack application, from database structure and authentication through frontend features and deployment.

Development work includes relational database design, SQL migrations, row-level security, Supabase Edge Functions, API integration, form validation, data management, and responsive UI development.

AI-assisted development tools were used as an aid during implementation and troubleshooting, with code reviewed, tested, and validated throughout development.
