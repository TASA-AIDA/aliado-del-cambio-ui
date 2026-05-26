# Aliado del Cambio - UI (Frontend)

Frontend en Next.js 15 + React 18 + TypeScript + Tailwind para el chatbot **Aliado del Cambio**. Consume el backend Flask via Server-Sent Events para mostrar respuestas en streaming.

## Caracteristicas

- Chat con streaming en tiempo real (SSE).
- Welcome state con quick actions de gestion del cambio.
- Boton para reiniciar la conversacion.
- Banner de error visible cuando el backend o la red fallan.
- Branding "Aliado del Cambio" con paleta sobria (azul corporativo).
- Renderizado de Markdown en mensajes del asistente.
- Layout fijo al viewport, sin scroll de pagina.

## Stack

- Next.js 15 (App Router)
- React 18
- TypeScript
- Tailwind CSS 3
- react-markdown
- lucide-react

## Requisitos

- Node.js 18+
- npm
- Backend `aliado-del-cambio-api` corriendo y accesible.

## Setup local

```bash
npm install
copy .env.example .env.local     # Windows
# cp .env.example .env.local     # Linux/macOS
```

Edita `.env.local` y apunta al backend:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:5000/api
```

Levanta el servidor de desarrollo:

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Build de produccion

```bash
npm run build
npm run start
```

## Estructura

```
aliado-del-cambio-ui/
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.ts
├── postcss.config.mjs
├── .eslintrc.json
├── .env.example
├── public/
│   └── Logo.png
└── src/
    ├── app/
    │   ├── layout.tsx        # metadata + html base
    │   ├── page.tsx          # renderiza <Chat />
    │   └── globals.css       # tailwind + estilos .prose
    ├── components/chat/
    │   ├── Chat.tsx          # estado, quick actions, reset, errores
    │   ├── MessageList.tsx   # burbujas + welcome state + autoscroll
    │   └── ChatInput.tsx     # input texto + enviar
    ├── lib/
    │   └── api.ts            # cliente SSE robusto
    └── types/
        └── chat.ts           # Message, ChatResponse
```

## Personalizacion

- **Quick actions**: edita el arreglo `QUICK_ACTIONS` en [src/components/chat/Chat.tsx](src/components/chat/Chat.tsx).
- **Colores del brand**: edita `theme.extend.colors.brand` en [tailwind.config.ts](tailwind.config.ts).
- **Texto de bienvenida**: edita el bloque `isEmpty` en [src/components/chat/MessageList.tsx](src/components/chat/MessageList.tsx).
- **Logo**: reemplaza [public/Logo.png](public/Logo.png) por el oficial.
- **Titulo del navegador**: edita `metadata` en [src/app/layout.tsx](src/app/layout.tsx).

## Deploy en Vercel

1. Importa este repositorio en Vercel y elige `aliado-del-cambio-ui` como Root Directory si esta dentro de un monorepo.
2. En Settings > Environment Variables agrega:

   ```env
   NEXT_PUBLIC_API_URL=https://tu-backend-publico.com/api
   ```

3. Asegurate de que el backend tenga el dominio de Vercel en `CORS_ALLOWED_ORIGINS`.
4. Deploy.

Nota: nunca uses `http://127.0.0.1` como `NEXT_PUBLIC_API_URL` en produccion. Debe ser una URL publica.

## Notas

- Solo texto por ahora. Si se requiere voz, se puede sumar grabacion + endpoint `/api/transcribe` (Whisper) como en `task-mapper`.
- Si el bot devuelve tablas Markdown, instalar `remark-gfm` y pasarlo a `Markdown` para que renderice tablas correctamente.
