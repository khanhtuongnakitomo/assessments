@echo off
rem  Compile and run one lesson.
rem    .\run 1           your exercise file   Lesson1.java
rem    .\run 1 answer    the solved version   answers\Lesson1.java
setlocal
cd /d "%~dp0"

rem If this terminal was opened before Java was installed, it can't see java yet: add it here.
where java >nul 2>nul || set "PATH=C:\Program Files\BellSoft\LibericaJDK-17-Full\bin;%PATH%"

if "%~1"=="" (
    echo Type a lesson number. Example:   .\run 1
    exit /b 1
)
if /i "%~2"=="answer" cd answers

echo ^> javac Lesson%~1.java
javac Lesson%~1.java
if errorlevel 1 (
    echo.
    echo COMPILE ERROR. Read the FIRST error above: it names the line number. Fix it and run again.
    exit /b 1
)
echo ^> java Lesson%~1
echo.
java Lesson%~1
