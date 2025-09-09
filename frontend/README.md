# AI Engineer Challenge - Frontend

Una aplicación de chat moderna y responsiva powered by OpenAI GPT-4.1-nano, construida con Next.js 14 y Tailwind CSS.

## 🚀 Características

- **Chat en tiempo real** con streaming de respuestas
- **Interfaz moderna** con diseño responsivo y modo oscuro
- **Configuración de API Key** segura con modal de configuración
- **Mensajes del desarrollador** personalizables para controlar el comportamiento del asistente
- **Historial de conversación** con timestamps
- **Integración completa** con el backend FastAPI

## 🛠️ Tecnologías Utilizadas

- **Next.js 14** - Framework de React con App Router
- **TypeScript** - Tipado estático
- **Tailwind CSS** - Framework de CSS utilitario
- **Lucide React** - Iconos modernos
- **Axios** - Cliente HTTP para la API

## 📋 Prerrequisitos

- Node.js 18+ 
- npm o yarn
- Backend FastAPI ejecutándose en `http://localhost:8000`

## 🚀 Instalación y Configuración

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Configurar la API Key de OpenAI:**
   - La aplicación te pedirá tu API Key al iniciar
   - Puedes obtenerla en [platform.openai.com/api-keys](https://platform.openai.com/api-keys)
   - La clave se guarda localmente en tu navegador

3. **Ejecutar el servidor de desarrollo:**
   ```bash
   npm run dev
   ```

4. **Abrir en el navegador:**
   - Ve a [http://localhost:3000](http://localhost:3000)

## 🔧 Configuración del Backend

Asegúrate de que el backend FastAPI esté ejecutándose:

```bash
cd ../api
pip install -r requirements.txt
python app.py
```

El frontend está configurado para conectarse automáticamente al backend en `http://localhost:8000`.

## 📱 Uso de la Aplicación

### Configuración Inicial
1. Al abrir la aplicación por primera vez, se te pedirá configurar tu API Key de OpenAI
2. Ingresa tu clave API (debe comenzar con "sk-")
3. La clave se guardará localmente para futuras sesiones

### Chat
1. **Escribir mensajes:** Usa el área de texto en la parte inferior
2. **Enviar:** Presiona Enter o haz clic en el botón "Enviar"
3. **Nueva línea:** Presiona Shift+Enter para agregar saltos de línea

### Configuración del Asistente
- **Mensaje del desarrollador:** Personaliza el comportamiento del asistente modificando el texto en el área de configuración
- **Ejemplos:**
  - "Eres un asistente de IA útil y amigable."
  - "Eres un experto en programación que responde de manera técnica."
  - "Eres un tutor de matemáticas que explica conceptos paso a paso."

### Funciones Adicionales
- **Limpiar chat:** Botón para borrar todo el historial
- **Configurar API Key:** Botón para cambiar tu clave API
- **Ejemplos rápidos:** Botones con preguntas de ejemplo para empezar

## 🎨 Personalización

### Temas
La aplicación soporta modo claro y oscuro automáticamente basado en las preferencias del sistema.

### Estilos
Los estilos están definidos en:
- `app/globals.css` - Estilos globales y variables CSS
- `tailwind.config.js` - Configuración de Tailwind CSS
- Componentes individuales usan clases de Tailwind

## 🚀 Despliegue

### Vercel (Recomendado)
1. Conecta tu repositorio a Vercel
2. Configura las variables de entorno si es necesario
3. Despliega automáticamente

### Otros Proveedores
La aplicación es compatible con cualquier proveedor que soporte Next.js:
- Netlify
- Railway
- Render
- AWS Amplify

## 🔧 Scripts Disponibles

```bash
# Desarrollo
npm run dev

# Construcción para producción
npm run build

# Ejecutar en producción
npm start

# Linting
npm run lint
```

## 🐛 Solución de Problemas

### Error de Conexión con la API
- Verifica que el backend esté ejecutándose en `http://localhost:8000`
- Revisa la consola del navegador para errores de CORS

### Error de API Key
- Asegúrate de que tu API Key sea válida y comience con "sk-"
- Verifica que tengas créditos disponibles en tu cuenta de OpenAI

### Problemas de Rendimiento
- La aplicación usa streaming para respuestas largas
- Los mensajes se renderizan de forma optimizada con React

## 📝 Estructura del Proyecto

```
frontend/
├── app/
│   ├── globals.css          # Estilos globales
│   ├── layout.tsx           # Layout principal
│   └── page.tsx             # Página principal
├── components/
│   ├── ApiKeyModal.tsx      # Modal para configurar API Key
│   └── ChatMessage.tsx      # Componente de mensaje individual
├── types/
│   └── chat.ts              # Tipos TypeScript
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── README.md
```

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto es parte del AI Engineer Challenge. Ver el archivo de licencia del proyecto principal para más detalles.

## 🙏 Agradecimientos

- [AI Maker Space](https://github.com/AI-Maker-Space) por el desafío
- [OpenAI](https://openai.com) por la API
- [Next.js](https://nextjs.org) por el framework
- [Tailwind CSS](https://tailwindcss.com) por los estilos