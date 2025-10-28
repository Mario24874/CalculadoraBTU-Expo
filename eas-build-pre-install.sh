#!/usr/bin/env bash

set -euo pipefail

echo "🔧 EAS Pre-Install Hook - Forzando uso de npm"

# Eliminar yarn.lock si existe
if [ -f "yarn.lock" ]; then
  echo "⚠️  Eliminando yarn.lock..."
  rm -f yarn.lock
fi

# Verificar que package-lock.json existe
if [ ! -f "package-lock.json" ]; then
  echo "❌ Error: package-lock.json no encontrado"
  exit 1
fi

# Verificar que npm está disponible
if ! command -v npm &> /dev/null; then
  echo "❌ Error: npm no está instalado"
  exit 1
fi

echo "✅ npm está configurado correctamente"
echo "📦 Versión de npm: $(npm --version)"
echo "📦 Versión de node: $(node --version)"

# Instalar dependencias con npm
echo "📥 Instalando dependencias con npm..."
npm ci --legacy-peer-deps

echo "✅ Pre-install completado exitosamente"
