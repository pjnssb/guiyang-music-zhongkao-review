@echo off
cd /d "%~dp0app"
echo Starting Guiyang Music Zhongkao Review App at http://localhost:5173
start "" "http://localhost:5173"
npm run dev
