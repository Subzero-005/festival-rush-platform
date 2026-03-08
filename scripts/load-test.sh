#!/usr/bin/env bash
# =======================================================
# Festival Rush Platform - Load Testing Script
# Tests API endpoints using curl/ab (Apache Bench)
# Usage: bash scripts/load-test.sh [BASE_URL]
# =======================================================

BASE_URL="${1:-http://localhost:5000}"
TOTAL_REQUESTS=100
CONCURRENT=10

echo "🔥 Festival Rush - Load Testing"
echo "================================"
echo "Target: $BASE_URL"
echo "Requests per test: $TOTAL_REQUESTS"
echo "Concurrency: $CONCURRENT"
echo ""

# Check if ab (Apache Bench) is available
if command -v ab &> /dev/null; then
    AB_AVAILABLE=true
    echo "✅ Apache Bench (ab) detected."
else
    AB_AVAILABLE=false
    echo "⚠️  Apache Bench not found. Using curl for basic tests."
fi

# ---- Health Check ----
echo ""
echo "1️⃣  Testing Health Endpoint..."
HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/health")
if [ "$HTTP_STATUS" = "200" ]; then
    echo "   ✅ Health check passed (HTTP $HTTP_STATUS)"
else
    echo "   ❌ Health check failed (HTTP $HTTP_STATUS)"
    echo "   Make sure the server is running at $BASE_URL"
fi

# ---- Products Endpoint ----
echo ""
echo "2️⃣  Testing Products Endpoint..."
if [ "$AB_AVAILABLE" = true ]; then
    echo "   Running $TOTAL_REQUESTS requests with $CONCURRENT concurrent users..."
    ab -n "$TOTAL_REQUESTS" -c "$CONCURRENT" -q "$BASE_URL/api/products" 2>&1 | \
        grep -E "Requests per second|Time per request|Failed requests|Complete requests"
else
    # Simple curl test
    START_TIME=$(date +%s%N)
    PASS=0
    FAIL=0
    for i in $(seq 1 10); do
        STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/api/products")
        if [ "$STATUS" = "200" ]; then
            PASS=$((PASS + 1))
        else
            FAIL=$((FAIL + 1))
        fi
    done
    END_TIME=$(date +%s%N)
    DURATION=$(( (END_TIME - START_TIME) / 1000000 ))
    echo "   Results: ${PASS}/10 passed, ${FAIL}/10 failed, total time: ${DURATION}ms"
fi

# ---- Featured Products ----
echo ""
echo "3️⃣  Testing Featured Products Endpoint..."
STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/api/products/featured")
echo "   HTTP Status: $STATUS"

# ---- Auth Registration Load Test ----
echo ""
echo "4️⃣  Testing Auth Rate Limiting (5 rapid login attempts)..."
for i in $(seq 1 5); do
    STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X POST \
        -H "Content-Type: application/json" \
        -d '{"email":"test@test.com","password":"wrongpass"}' \
        "$BASE_URL/api/auth/login")
    echo "   Attempt $i: HTTP $STATUS"
done

# ---- Summary ----
echo ""
echo "📊 Load Test Summary"
echo "===================="
echo "Target URL: $BASE_URL"
echo ""
echo "For more comprehensive load testing, consider:"
echo "  - Apache JMeter: https://jmeter.apache.org/"
echo "  - k6: https://k6.io/"
echo "  - Artillery: https://artillery.io/"
echo ""
echo "Example k6 test:"
echo "  k6 run --vus 100 --duration 30s scripts/k6-test.js"
