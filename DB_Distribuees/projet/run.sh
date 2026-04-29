#!/bin/bash
echo "Starting Distributed Library System..."
echo "--------------------------------------"
echo "Serving application at http://localhost:8000"
echo "  - UGB App:   http://localhost:8000/UGB_App/"
echo "  - UAD App:   http://localhost:8000/UAD_App/"
echo "  - Admin DB:  http://localhost:8000/Admin_App/"
echo "  - API:     http://localhost:8000/Biblio/"
echo ""
echo "Press Ctrl+C to stop."
php -S localhost:8000
