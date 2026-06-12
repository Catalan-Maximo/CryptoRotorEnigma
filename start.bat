@echo off
echo Iniciando backend en puerto 8001...
start cmd /k "python -m uvicorn api.main:app --reload --port 8001"

echo Iniciando frontend y abriendo navegador...
cd frontend
npm run dev
