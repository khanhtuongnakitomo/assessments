@echo off
rem Compile and run Part B (JavaFX) in one step: just type  run
setlocal
cd /d "%~dp0"

rem JDK 17 + the JavaFX 17 jars in lib = the same setup the assignment targets.
set "JDK17=%JAVA17_HOME%\bin"
if exist "%JDK17%\javac.exe" (
    set "JAVAC=%JDK17%\javac.exe"
    set "JAVA=%JDK17%\java.exe"
) else (
    set "JAVAC=javac"
    set "JAVA=java"
)
set "FX=--module-path lib --add-modules javafx.controls,javafx.fxml"

if exist out rmdir /s /q out
"%JAVAC%" -Xlint:all %FX% -d out questionbank\*.java questionbank\model\*.java questionbank\controller\*.java
if errorlevel 1 exit /b 1

rem "." stays on the class path so the .fxml views and data\questions.txt are found.
"%JAVA%" %FX% -cp "out;." questionbank.Launcher
