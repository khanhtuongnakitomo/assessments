@echo off
rem Compile and run the in-class test (Candidates) in one step: just type  run
rem Uses the default Java (Liberica 21 Full), which already contains JavaFX.
setlocal
cd /d "%~dp0"

if exist out rmdir /s /q out
for /r %%f in (*.java) do echo %%f>> "%TEMP%\candidates-sources.txt"
javac -d out @"%TEMP%\candidates-sources.txt"
set "RESULT=%errorlevel%"
del "%TEMP%\candidates-sources.txt"
if not "%RESULT%"=="0" exit /b 1

rem "." stays on the class path so /view/*.fxml is found in this folder.
java -cp "out;." com.mycompany.examapp.CandidateApplication
