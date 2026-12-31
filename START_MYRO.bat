@echo off
title Myro Educational Platform
cd /d "%~dp0"
echo ===================================================================
echo   MYRO EDUCATIONAL PLATFORM (KENYA & AFRICAN CBC)
echo ===================================================================
echo.
echo   Starting local server kernel on port 3030...
echo.
echo   Platform URLs:
echo     - Public Homepage:        http://localhost:3030
echo     - School Student App:     http://localhost:3030/app
echo     - Independent Learner:    http://localhost:3030/independent
echo     - Teacher Portal:         http://localhost:3030/teacher
echo     - School Administrator:   http://localhost:3030/admin
echo     - Parent Portal:          http://localhost:3030/parent
echo     - Owner Control Centre:   http://localhost:3030/owner
echo.
echo   Owner Credentials:
echo     Username: kingmo
echo     Password: Password123!
echo.
echo ===================================================================
echo   Press Ctrl+C to stop the server at any time.
echo ===================================================================
echo.
node server.js
pause
