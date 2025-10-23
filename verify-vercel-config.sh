#!/bin/bash

# Script de verificación para configuración de Vercel
# Ejecuta esto antes de hacer deploy

echo "🔍 Verificando configuración de Vercel..."
echo ""

# Colores para output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Contador de errores
ERRORS=0

# Verificar runtime.txt en la raíz
echo "1. Verificando runtime.txt..."
if [ -f "runtime.txt" ]; then
    if grep -q "python-3.11" runtime.txt; then
        echo -e "${GREEN}✅ runtime.txt existe y usa Python 3.11${NC}"
    else
        echo -e "${RED}❌ runtime.txt no especifica Python 3.11${NC}"
        ERRORS=$((ERRORS + 1))
    fi
else
    echo -e "${RED}❌ runtime.txt no existe en la raíz${NC}"
    ERRORS=$((ERRORS + 1))
fi

# Verificar requirements.txt en la raíz
echo ""
echo "2. Verificando requirements.txt..."
if [ -f "requirements.txt" ]; then
    if grep -q "pydantic==2.9.0" requirements.txt; then
        echo -e "${GREEN}✅ requirements.txt existe con pydantic 2.9.0${NC}"
    else
        echo -e "${YELLOW}⚠️  requirements.txt existe pero pydantic no es versión 2.9.0${NC}"
    fi
else
    echo -e "${RED}❌ requirements.txt no existe en la raíz${NC}"
    ERRORS=$((ERRORS + 1))
fi

# Verificar vercel.json en la raíz
echo ""
echo "3. Verificando vercel.json principal..."
if [ -f "vercel.json" ]; then
    if grep -q "python3.11" vercel.json; then
        echo -e "${GREEN}✅ vercel.json existe y especifica runtime python3.11${NC}"
    else
        echo -e "${RED}❌ vercel.json no especifica runtime python3.11${NC}"
        ERRORS=$((ERRORS + 1))
    fi
else
    echo -e "${RED}❌ vercel.json no existe en la raíz${NC}"
    ERRORS=$((ERRORS + 1))
fi

# Verificar archivos vercel.json conflictivos
echo ""
echo "4. Verificando archivos conflictivos..."
CONFLICTS=0
if [ -f "api/vercel.json" ]; then
    echo -e "${YELLOW}⚠️  api/vercel.json existe (puede causar conflictos)${NC}"
    CONFLICTS=$((CONFLICTS + 1))
fi
if [ -f "frontend/vercel.json" ]; then
    echo -e "${YELLOW}⚠️  frontend/vercel.json existe (puede causar conflictos)${NC}"
    CONFLICTS=$((CONFLICTS + 1))
fi
if [ $CONFLICTS -eq 0 ]; then
    echo -e "${GREEN}✅ No hay archivos vercel.json conflictivos${NC}"
fi

# Verificar estructura aimakerspace
echo ""
echo "5. Verificando módulo aimakerspace..."
if [ -d "aimakerspace" ]; then
    if [ -f "aimakerspace/__init__.py" ]; then
        echo -e "${GREEN}✅ aimakerspace/__init__.py existe${NC}"
    else
        echo -e "${YELLOW}⚠️  aimakerspace/__init__.py no existe (creándolo...)${NC}"
        touch aimakerspace/__init__.py
    fi
    
    if [ -f "aimakerspace/text_utils.py" ]; then
        echo -e "${GREEN}✅ aimakerspace/text_utils.py existe${NC}"
    else
        echo -e "${RED}❌ aimakerspace/text_utils.py no existe${NC}"
        ERRORS=$((ERRORS + 1))
    fi
else
    echo -e "${RED}❌ Directorio aimakerspace no existe${NC}"
    ERRORS=$((ERRORS + 1))
fi

# Verificar archivos API
echo ""
echo "6. Verificando archivos API..."
if [ -f "api/app.py" ]; then
    echo -e "${GREEN}✅ api/app.py existe${NC}"
else
    echo -e "${RED}❌ api/app.py no existe${NC}"
    ERRORS=$((ERRORS + 1))
fi

if [ -f "api/rag_system.py" ]; then
    echo -e "${GREEN}✅ api/rag_system.py existe${NC}"
else
    echo -e "${RED}❌ api/rag_system.py no existe${NC}"
    ERRORS=$((ERRORS + 1))
fi

# Verificar frontend
echo ""
echo "7. Verificando frontend..."
if [ -f "frontend/package.json" ]; then
    echo -e "${GREEN}✅ frontend/package.json existe${NC}"
else
    echo -e "${RED}❌ frontend/package.json no existe${NC}"
    ERRORS=$((ERRORS + 1))
fi

# Resumen
echo ""
echo "============================================"
if [ $ERRORS -eq 0 ]; then
    echo -e "${GREEN}✅ ¡Todo listo para desplegar!${NC}"
    echo ""
    echo "Siguiente paso:"
    echo "  git add -A"
    echo "  git commit -m 'fix: Configuración completa para Vercel'"
    echo "  git push origin challenge"
    echo "  vercel --prod"
else
    echo -e "${RED}❌ Se encontraron $ERRORS errores${NC}"
    echo -e "${YELLOW}Por favor, corrige los errores antes de desplegar${NC}"
fi
echo "============================================"

exit $ERRORS

