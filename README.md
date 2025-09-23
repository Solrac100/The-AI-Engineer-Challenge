# 🤖 AI Engineer Challenge - RAG PDF Chat System

> **¡Hola, futuro ingeniero de IA!** 👋 Este proyecto es tu boleto dorado para dominar el mundo del RAG (Retrieval-Augmented Generation) con PDFs. ¡Prepárate para impresionar a todos con tu sistema de chat inteligente! 🚀

## 🎯 ¿Qué hace esta cosa genial?

Imagínate poder subir cualquier PDF y hacerle preguntas como si fuera tu asistente personal súper inteligente. ¡Eso es exactamente lo que hace esta aplicación! 

- 📄 **Sube PDFs** con drag & drop súper fácil
- 🧠 **Indexa el contenido** usando embeddings de OpenAI
- 💬 **Chatea con tus documentos** y obtén respuestas precisas
- 🎨 **Interfaz hermosa** con pestañas para chat general y chat con PDFs
- ⚡ **Súper rápido** y responsive

## 🛠️ Stack Tecnológico (Las herramientas geniales)

### Backend - El Cerebro 🧠
- **FastAPI** - Porque es súper rápido y moderno
- **OpenAI API** - Para embeddings y chat inteligente
- **aimakerspace** - Librería custom para RAG
- **PyPDF2** - Para procesar PDFs como un pro
- **NumPy** - Para matemáticas vectoriales geniales

### Frontend - La Belleza 🎨
- **Next.js 14** - El framework de React más cool
- **TypeScript** - Porque nos gusta el código seguro
- **Tailwind CSS** - Para estilos súper elegantes
- **Lucide React** - Iconos hermosos y consistentes

## 🚀 Instalación Rápida (5 minutos y listo)

### 1. Clona el repositorio
```bash
git clone https://github.com/tu-usuario/ai-engineer-challenge.git
cd ai-engineer-challenge
```

### 2. Backend - Configura el cerebro
```bash
cd api
pip install -r requirements.txt
python app.py
```
¡Boom! 🎉 Tu API estará corriendo en `http://localhost:8000`

### 3. Frontend - Activa la magia visual
```bash
cd frontend
npm install
npm run dev
```
¡Presto! ✨ Tu app estará en `http://localhost:3000`

### 4. Configura tu API Key de OpenAI
1. Ve a [OpenAI Platform](https://platform.openai.com/api-keys)
2. Crea una nueva API key
3. Pégala en la aplicación cuando te la pida

## 🎮 Cómo Usar (Es súper fácil)

### Paso 1: Configura tu API Key
- Abre la app en tu navegador
- Haz clic en el ícono de la llave 🔑
- Pega tu API key de OpenAI
- ¡Listo!

### Paso 2: Sube un PDF
- Ve a la pestaña "Chat con PDFs"
- Arrastra tu PDF al área de carga
- ¡Espera a que se suba! (verás un checkmark ✅)

### Paso 3: Indexa el contenido
- Haz clic en "Indexar PDFs"
- Espera a que termine (verás un mensaje de éxito 🎉)

### Paso 4: ¡Chatea con tu PDF!
- Escribe cualquier pregunta sobre el contenido
- ¡El AI responderá basándose en tu documento!

## 🔧 API Endpoints (Para los desarrolladores curiosos)

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/api/health` | GET | ¿Está vivo? ✅ |
| `/api/upload-pdf` | POST | Sube un PDF 📄 |
| `/api/index-pdfs` | POST | Indexa el contenido 🧠 |
| `/api/query-pdf` | POST | Haz preguntas 💬 |
| `/api/rag-status` | GET | Estado del sistema 📊 |
| `/api/clear-rag` | POST | Limpia todo 🧹 |

## 🚀 Despliegue en Vercel (Para impresionar a todos)

### Opción 1: Vercel CLI (Súper rápido)
```bash
npm i -g vercel
vercel login
vercel
```

### Opción 2: GitHub + Vercel Dashboard
1. Sube tu código a GitHub
2. Conecta con Vercel
3. Configura `OPENAI_API_KEY` en las variables de entorno
4. ¡Deploy! 🚀

**Guía completa**: Mira `DEPLOY.md` para todos los detalles

## 🧪 Testing (Para asegurar que todo funciona)

```bash
# Prueba el backend
curl http://localhost:8000/api/health

# Prueba subir un PDF
curl -X POST -F "file=@test_document.pdf" -F "api_key=tu_key" http://localhost:8000/api/upload-pdf
```

## 🎨 Características Geniales

### ✨ Interfaz Dual
- **Chat General**: Para conversaciones normales con GPT
- **Chat con PDFs**: Para preguntas específicas sobre documentos

### 🎯 RAG Inteligente
- **Búsqueda semántica**: Encuentra contenido relevante automáticamente
- **Contexto preciso**: Solo responde basándose en tus PDFs
- **Chunks optimizados**: Divide el contenido de manera inteligente

### 🎨 UX Súper Cool
- **Drag & Drop**: Arrastra PDFs fácilmente
- **Estados visuales**: Sabes exactamente qué está pasando
- **Mensajes de error claros**: No más misterios
- **Responsive**: Funciona en cualquier dispositivo

## 🐛 Solución de Problemas (Cuando las cosas se ponen raras)

### "PDFs no indexados"
- ✅ Verifica que tu API key sea válida
- ✅ Asegúrate de tener cuota en OpenAI
- ✅ Revisa la consola para errores

### "Error 500"
- ✅ Verifica que todas las dependencias estén instaladas
- ✅ Asegúrate de que el backend esté corriendo
- ✅ Revisa los logs del servidor

### "No puedo subir PDFs"
- ✅ Verifica que el archivo sea un PDF válido
- ✅ Asegúrate de que el backend esté funcionando
- ✅ Revisa el tamaño del archivo

## 🤝 Contribuir (¡Únete a la diversión!)

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📝 Licencia

Este proyecto está bajo la Licencia MIT - mira el archivo `LICENSE` para más detalles.

## 🙏 Agradecimientos

- **OpenAI** - Por hacer la IA accesible
- **FastAPI** - Por ser súper rápido
- **Next.js** - Por hacer React aún mejor
- **aimakerspace** - Por la librería RAG genial

## 📞 Contacto

¿Tienes preguntas? ¿Sugerencias? ¿Quieres colaborar?

- **GitHub Issues**: Para bugs y feature requests
- **Discussions**: Para preguntas generales
- **Email**: tu-email@ejemplo.com

---

**¡Hecho con ❤️ y mucho café ☕ por un ingeniero de IA apasionado!**

*¿Listo para dominar el mundo del RAG? ¡Vamos! 🚀*