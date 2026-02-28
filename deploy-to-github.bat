@echo off
REM DOT Certificate Platform - GitHub Deployment Script (Windows)
REM This script helps you push your code to GitHub

echo.
echo ========================================
echo DOT Certificate Platform - GitHub Deploy
echo ========================================
echo.

REM Check if git is initialized
if not exist .git (
    echo [*] Initializing Git repository...
    git init
    echo [+] Git initialized
    echo.
)

REM Add files
echo [*] Adding files to Git...
git add .
echo [+] Files added
echo.

REM Create commit
echo [*] Creating commit...
git commit -m "Initial commit: DOT Certificate Platform"
echo [+] Commit created
echo.

REM Check if remote exists
git remote | findstr /C:"origin" >nul
if errorlevel 1 (
    echo [?] Please enter your GitHub repository URL:
    echo     Example: https://github.com/username/dot-certificate-platform.git
    set /p REPO_URL="    URL: "
    
    if "%REPO_URL%"=="" (
        echo [-] No URL provided. Exiting.
        pause
        exit /b 1
    )
    
    git remote add origin %REPO_URL%
    echo [+] Remote added
    echo.
)

REM Rename branch to main
echo [*] Setting branch to main...
git branch -M main
echo [+] Branch set to main
echo.

REM Push to GitHub
echo [*] Pushing to GitHub...
git push -u origin main

if errorlevel 0 (
    echo.
    echo [+] Successfully pushed to GitHub!
    echo.
    echo Next Steps:
    echo   1. Go to https://vercel.com
    echo   2. Click 'Add New Project'
    echo   3. Import your GitHub repository
    echo   4. Follow GITHUB_VERCEL_DEPLOY.md for complete guide
    echo.
) else (
    echo.
    echo [-] Push failed. Please check:
    echo     - Your GitHub repository URL is correct
    echo     - You have access to the repository
    echo     - You're logged into GitHub
    echo.
    echo     Try running: git push -u origin main
    echo.
)

pause
