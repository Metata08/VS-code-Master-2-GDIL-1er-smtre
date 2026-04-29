#!/bin/bash

# Configuration
DB_USER="mg4"
DB_PASS="ameth200"
UGB_DB="ugb_db"
UAD_DB="uad_db"
PROJECT_DIR="/home/mg4/Documents/VS code Master 2 GDIL 1er smtre/DB_Distribuees/projet"

echo "Initializing Databases..."

# UGB (PostgreSQL)
echo "Setting up UGB (PostgreSQL)..."
export PGPASSWORD=$DB_PASS
psql -h localhost -U $DB_USER -d postgres -c "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = '$UGB_DB' AND pid <> pg_backend_pid();" 2>/dev/null
if psql -h localhost -U $DB_USER -d postgres -c "DROP DATABASE IF EXISTS $UGB_DB;" 2>/dev/null; then
    psql -h localhost -U $DB_USER -d postgres -c "CREATE DATABASE $UGB_DB;"
    psql -h localhost -U $DB_USER -d $UGB_DB -f "$PROJECT_DIR/Database/ugb_init.sql"
    echo "UGB Database initialized."
else
    echo "Failed to connect to PostgreSQL. Check credentials or service status."
fi

# UAD (MySQL)
echo "Setting up UAD (MySQL)..."
if mysql -h localhost -u $DB_USER -p$DB_PASS -e "DROP DATABASE IF EXISTS $UAD_DB; CREATE DATABASE $UAD_DB;" 2>/dev/null; then
    mysql -h localhost -u $DB_USER -p$DB_PASS $UAD_DB < "$PROJECT_DIR/Database/uad_init.sql"
    echo "UAD Database initialized."
else
    echo "Failed to connect to MySQL. Check credentials or service status."
fi
