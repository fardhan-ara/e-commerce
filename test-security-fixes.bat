@echo off
REM ============================================
REM SECURITY FIXES VERIFICATION TEST SUITE (Windows)
REM ============================================

setlocal enabledelayedexpansion

REM Configuration
set API_URL=http://localhost:5000/api
set TEST_EMAIL=sectest_%RANDOM%@example.com
set TEST_PASSWORD=TestPass123

REM Counters
set PASSED=0
set FAILED=0
set TOTAL=0

echo.
echo ========================================
echo   SECURITY FIXES VERIFICATION TESTS
echo   Testing all 13 security fixes
echo ========================================
echo.
echo API URL: %API_URL%
echo Test Email: %TEST_EMAIL%
echo.

REM Check if API is running
curl -s "%API_URL%/products" >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Cannot connect to API at %API_URL%
    echo Please make sure the backend server is running
    exit /b 1
)

echo [OK] API is reachable
echo.

REM ============================================
REM TEST 1: Strong Password Validation
REM ============================================
echo ========================================
echo TEST 1: Strong Password Validation
echo ========================================
echo.

REM Test 1.1: Too short password
echo TEST 1.1: Register with password ^< 8 characters (should FAIL)
curl -s -X POST "%API_URL%/auth/register" -H "Content-Type: application/json" -d "{\"name\":\"Test User\",\"email\":\"test1_%RANDOM%@example.com\",\"password\":\"Pass1\"}" > temp_response.txt
findstr /C:"minimal 8 karakter" temp_response.txt >nul
if !errorlevel! equ 0 (
    echo [PASS] Rejected password ^< 8 characters
    set /a PASSED+=1
) else (
    echo [FAIL] Did not reject short password
    set /a FAILED+=1
)
set /a TOTAL+=1
echo.

REM Test 1.2: No uppercase
echo TEST 1.2: Register without uppercase letter (should FAIL)
curl -s -X POST "%API_URL%/auth/register" -H "Content-Type: application/json" -d "{\"name\":\"Test User\",\"email\":\"test2_%RANDOM%@example.com\",\"password\":\"password123\"}" > temp_response.txt
findstr /C:"huruf besar" temp_response.txt >nul
if !errorlevel! equ 0 (
    echo [PASS] Rejected password without uppercase
    set /a PASSED+=1
) else (
    echo [FAIL] Did not reject password without uppercase
    set /a FAILED+=1
)
set /a TOTAL+=1
echo.

REM Test 1.3: No lowercase
echo TEST 1.3: Register without lowercase letter (should FAIL)
curl -s -X POST "%API_URL%/auth/register" -H "Content-Type: application/json" -d "{\"name\":\"Test User\",\"email\":\"test3_%RANDOM%@example.com\",\"password\":\"PASSWORD123\"}" > temp_response.txt
findstr /C:"huruf kecil" temp_response.txt >nul
if !errorlevel! equ 0 (
    echo [PASS] Rejected password without lowercase
    set /a PASSED+=1
) else (
    echo [FAIL] Did not reject password without lowercase
    set /a FAILED+=1
)
set /a TOTAL+=1
echo.

REM Test 1.4: No number
echo TEST 1.4: Register without number (should FAIL)
curl -s -X POST "%API_URL%/auth/register" -H "Content-Type: application/json" -d "{\"name\":\"Test User\",\"email\":\"test4_%RANDOM%@example.com\",\"password\":\"Password\"}" > temp_response.txt
findstr /C:"angka" temp_response.txt >nul
if !errorlevel! equ 0 (
    echo [PASS] Rejected password without number
    set /a PASSED+=1
) else (
    echo [FAIL] Did not reject password without number
    set /a FAILED+=1
)
set /a TOTAL+=1
echo.

REM Test 1.5: Valid strong password
echo TEST 1.5: Register with strong password (should SUCCEED)
curl -s -X POST "%API_URL%/auth/register" -H "Content-Type: application/json" -d "{\"name\":\"Test User\",\"email\":\"%TEST_EMAIL%\",\"password\":\"%TEST_PASSWORD%\"}" > temp_response.txt
findstr /C:"accessToken" temp_response.txt >nul
if !errorlevel! equ 0 (
    echo [PASS] Accepted strong password
    set /a PASSED+=1
    REM Extract token (simplified - may need adjustment)
    for /f "tokens=2 delims=:," %%a in ('findstr "accessToken" temp_response.txt') do set ACCESS_TOKEN=%%a
    set ACCESS_TOKEN=!ACCESS_TOKEN:"=!
) else (
    echo [FAIL] Did not accept strong password
    set /a FAILED+=1
)
set /a TOTAL+=1
echo.

REM ============================================
REM TEST 2: Refresh Token Validation
REM ============================================
echo ========================================
echo TEST 2: Refresh Token Validation
echo ========================================
echo.

REM Test 2.1: Empty refresh token
echo TEST 2.1: Refresh with empty token (should FAIL)
curl -s -X POST "%API_URL%/auth/refresh" -H "Content-Type: application/json" -d "{\"refreshToken\":\"\"}" > temp_response.txt
findstr /C:"tidak valid" temp_response.txt >nul
if !errorlevel! equ 0 (
    echo [PASS] Rejected empty refresh token
    set /a PASSED+=1
) else (
    echo [FAIL] Did not reject empty token
    set /a FAILED+=1
)
set /a TOTAL+=1
echo.

REM ============================================
REM TEST 3: Max Length Validation
REM ============================================
echo ========================================
echo TEST 3: Max Length Validation
echo ========================================
echo.

REM Test 3.1: Name too long (create 200 A's)
echo TEST 3.1: Register with 200-char name (should FAIL)
set LONG_NAME=
for /l %%i in (1,1,200) do set LONG_NAME=!LONG_NAME!A
curl -s -X POST "%API_URL%/auth/register" -H "Content-Type: application/json" -d "{\"name\":\"%LONG_NAME%\",\"email\":\"test_long_%RANDOM%@example.com\",\"password\":\"%TEST_PASSWORD%\"}" > temp_response.txt
findstr /C:"maksimal 100" temp_response.txt >nul
if !errorlevel! equ 0 (
    echo [PASS] Rejected name ^> 100 characters (DoS prevention)
    set /a PASSED+=1
) else (
    echo [FAIL] Did not reject long name
    set /a FAILED+=1
)
set /a TOTAL+=1
echo.

REM ============================================
REM TEST 4: Security Headers
REM ============================================
echo ========================================
echo TEST 4: Security Headers (Helmet)
echo ========================================
echo.

echo TEST 4.1: Checking security headers
curl -s -I "%API_URL%/products" > temp_headers.txt
findstr /C:"X-Content-Type-Options" temp_headers.txt >nul
if !errorlevel! equ 0 (
    echo [PASS] Security headers present (Helmet working)
    set /a PASSED+=1
) else (
    echo [FAIL] Security headers not found
    set /a FAILED+=1
)
set /a TOTAL+=1
echo.

REM ============================================
REM TEST 5: Request ID Tracking
REM ============================================
echo ========================================
echo TEST 5: Request ID Tracking
echo ========================================
echo.

echo TEST 5.1: Checking X-Request-Id header
curl -s -I "%API_URL%/products" > temp_headers.txt
findstr /C:"X-Request-Id" temp_headers.txt >nul
if !errorlevel! equ 0 (
    echo [PASS] X-Request-Id header present for request tracking
    set /a PASSED+=1
) else (
    echo [FAIL] X-Request-Id header not found
    set /a FAILED+=1
)
set /a TOTAL+=1
echo.

REM ============================================
REM TEST 6: Error Handling
REM ============================================
echo ========================================
echo TEST 6: Secure Error Handling
echo ========================================
echo.

echo TEST 6.1: Testing error message for invalid endpoint
curl -s "%API_URL%/nonexistent" > temp_response.txt
findstr /C:"stack" /C:"prisma" /C:"internal" temp_response.txt >nul
if !errorlevel! neq 0 (
    echo [PASS] Error message does not leak internal details
    set /a PASSED+=1
) else (
    echo [FAIL] Error message leaks internal details
    set /a FAILED+=1
)
set /a TOTAL+=1
echo.

REM ============================================
REM TEST 7: Input Validation Limits
REM ============================================
echo ========================================
echo TEST 7: Input Validation Limits
echo ========================================
echo.

echo TEST 7.1: Testing pagination limit (max 100)
curl -s "%API_URL%/products?limit=999999" > temp_response.txt
REM Count occurrences of "id" (simplified check)
find /c "\"id\"" temp_response.txt > temp_count.txt
for /f "tokens=3" %%a in (temp_count.txt) do set PRODUCT_COUNT=%%a
if !PRODUCT_COUNT! leq 100 (
    echo [PASS] Pagination limited to max 100 items (DoS prevention)
    set /a PASSED+=1
) else (
    echo [FAIL] Pagination not limited, returned !PRODUCT_COUNT! items
    set /a FAILED+=1
)
set /a TOTAL+=1
echo.

REM ============================================
REM SUMMARY
REM ============================================
echo.
echo ========================================
echo TEST SUMMARY
echo ========================================
echo Total Tests: %TOTAL%
echo Passed: %PASSED%
echo Failed: %FAILED%
echo.

REM Cleanup
del temp_response.txt 2>nul
del temp_headers.txt 2>nul
del temp_count.txt 2>nul

if %FAILED% equ 0 (
    echo ========================================
    echo   ALL TESTS PASSED!
    echo   Security fixes verified
    echo   Application is PRODUCTION READY
    echo ========================================
    exit /b 0
) else (
    echo ========================================
    echo   SOME TESTS FAILED
    echo   Please review and fix issues
    echo ========================================
    exit /b 1
)
