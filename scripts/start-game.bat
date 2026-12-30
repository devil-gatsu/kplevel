@echo off
setlocal
cd /d "%~dp0.."

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js nao foi encontrado.
  echo Instale o Node.js LTS ou use a alternativa com Python descrita no README.
  pause
  exit /b 1
)

echo Iniciando Mundos de Mitos...
start "Servidor Mundos de Mitos" cmd /k "node scripts\serve.js"
timeout /t 2 /nobreak >nul
start "" "http://127.0.0.1:8000"
echo O jogo abriu no navegador. Mantenha a janela do servidor aberta.
