#!/bin/bash
# .specify/scripts/bash/check-deps.sh
# Enforces architectural boundaries and circular dependency checks.

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
NC='\033[0m' # No Color

echo "--- Architectural Dependency Check ---"

# 1. Check for Circular Dependencies across the workspace
echo "Checking for circular dependencies..."
if pnpm madge --circular --extensions ts apps/ packages/; then
    echo -e "${GREEN}✓ No circular dependencies found.${NC}"
else
    echo -e "${RED}✗ Circular dependencies detected!${NC}"
    exit 1
fi

# 2. Enforce Boundary: Worker MUST NOT import from API
# The worker should be decoupled. Shared logic must live in /packages.
echo "Checking boundary: apps/worker -> apps/api..."
ILLEGAL_IMPORTS=$(pnpm madge --extensions ts apps/worker/src | grep "apps/api")

if [ -z "$ILLEGAL_IMPORTS" ]; then
    echo -e "${GREEN}✓ No illegal imports from apps/api found in apps/worker.${NC}"
else
    echo -e "${RED}✗ ARCHITECTURAL BREACH: apps/worker is importing from apps/api.${NC}"
    echo "Shared logic should be moved to a package in /packages/ instead."
    echo "$ILLEGAL_IMPORTS"
    exit 1
fi

# 3. Enforce Boundary: Packages MUST NOT import from Apps
echo "Checking boundary: packages/* -> apps/*..."
ILLEGAL_PKG_IMPORTS=$(pnpm madge --extensions ts packages/*/src | grep "apps/")

if [ -z "$ILLEGAL_PKG_IMPORTS" ]; then
    echo -e "${GREEN}✓ No illegal imports from apps/ found in packages/.${NC}"
else
    echo -e "${RED}✗ ARCHITECTURAL BREACH: A package is importing from an app.${NC}"
    echo "Packages must be standalone and independent of application-level code."
    echo "$ILLEGAL_PKG_IMPORTS"
    exit 1
fi

echo -e "${GREEN}--- All dependency checks passed! ---${NC}"
exit 0
