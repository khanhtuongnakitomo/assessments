@echo off
rem Compile and run Part A in one step.
rem   run          compile, then run and type by hand
rem   run input    compile, then run with input.txt fed in
setlocal
cd /d "%~dp0"

set "JDK17=%JAVA17_HOME%\bin"
if exist "%JDK17%\javac.exe" (
    set "JAVAC=%JDK17%\javac.exe"
    set "JAVA=%JDK17%\java.exe"
) else (
    set "JAVAC=javac"
    set "JAVA=java"
)

if exist out rmdir /s /q out
"%JAVAC%" -Xlint:all -d out *.java
if errorlevel 1 exit /b 1

if /i "%~1"=="input" (
    "%JAVA%" -cp out App < input.txt
) else (
    "%JAVA%" -cp out App
)
