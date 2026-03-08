# GestContratos

Plataforma web de gestión de leads, ventas y contratos con inteligencia artificial integrada. Orientada a equipos comerciales que necesitan llevar seguimiento de clientes potenciales, calificar oportunidades automáticamente y generar contratos personalizados en PDF a partir de plantillas.

---

## Descripcion general

GestContratos centraliza el ciclo de ventas completo en una sola herramienta:

1. **Captacion de leads** — registro de clientes potenciales con datos de contacto, empresa, etapa comercial y notas.
2. **Pipeline visual** — tablero Kanban con arrastrar y soltar para mover leads entre etapas del funnel.
3. **Scoring con IA** — puntuacion automatica de cada lead mediante GPT-4o-mini (API de OpenAI), con fallback a reglas si el servicio no esta disponible.
4. **Base de conocimiento RAG** — el equipo puede subir documentos internos (PDF, DOCX, TXT) que el agente IA indexa para responder preguntas contextualizadas sobre productos, precios y servicios.
5. **Generacion de contratos** — a partir de plantillas con placeholders dinamicos, el sistema genera contratos en PDF personalizados con los datos del lead y los sube a Cloudinary.

---

## Objetivo del proyecto

Reemplazar hojas de calculo y herramientas desconectadas con una plataforma unificada que:

- Reduzca el tiempo de seguimiento de oportunidades comerciales.
- Automatice la calificacion de leads con IA para priorizar esfuerzos.
- Permita generar contratos en segundos reutilizando plantillas.
- Provea al equipo de ventas un asistente IA entrenado con el conocimiento propio de la empresa.

---

## Tecnologias utilizadas

### Backend

| Tecnologia | Version | Por que se uso |
|---|---|---|
| **NestJS** | 11 | Framework Node.js estructurado en modulos, ideal para APIs REST escalables. Inyeccion de dependencias nativa y decoradores facilitan mantener el codigo organizado. |
| **Fastify** | — | Adaptador HTTP de NestJS. Mas rapido que Express, con soporte nativo para multipart/form-data necesario para la subida de documentos. |
| **Prisma** | 7 | ORM moderno con tipado fuerte generado desde el schema. Simplifica migraciones y queries complejas sin escribir SQL a mano. |
| **PostgreSQL** | 16 | Base de datos relacional robusta. Soporta los modelos de datos del proyecto (leads, actividades, contratos, documentos, chunks de texto). |
| **JWT + bcrypt** | — | Autenticacion sin estado mediante tokens. bcrypt para hasheo seguro de contrasenas. |
| **pdf-parse / mammoth** | — | Extraccion de texto de archivos PDF y DOCX respectivamente, para construir la base de conocimiento del agente RAG. |
| **pdfkit** | — | Generacion de contratos en PDF en memoria (sin escribir en disco), listos para subir a Cloudinary. |
| **Cloudinary** | — | Almacenamiento de archivos en la nube. Se usa para documentos subidos (resource_type: raw) y PDFs de contratos generados. |
| **OpenAI API (GPT-4o-mini)** | — | Modelo de lenguaje usado para scoring de leads y respuestas del agente RAG. Se eligio GPT-4o-mini por su balance entre calidad, velocidad y costo (muy bajo por token). |

### Frontend

| Tecnologia | Version | Por que se uso |
|---|---|---|
| **React** | 19 | Libreria UI con componentes reutilizables. Version 19 con mejoras de rendimiento en renderizado. |
| **Vite** | 7 | Bundler extremadamente rapido en desarrollo. Hot Module Replacement instantaneo durante el desarrollo. |
| **Tailwind CSS** | v4 | Utilidades CSS inline que permiten construir interfaces consistentes sin escribir CSS personalizado. v4 usa variables CSS nativas. |
| **React Router** | v6 | Enrutamiento del lado del cliente con rutas protegidas mediante `PrivateRoute`. |
| **react-toastify** | — | Notificaciones no invasivas para feedback de acciones (exito, error). |
| **react-icons** | — | Iconos SVG como componentes React, sin dependencias de fuentes externas. |
| **i18next** | — | Internacionalizacion. La app tiene traducciones en espanol e ingles. |

### Infraestructura

| Tecnologia | Por que se uso |
|---|---|
| **Docker Compose** | Orquesta los servicios (backend, frontend, postgres) con perfiles `dev` y `prod`. Garantiza que el entorno sea identico en cualquier maquina. |
| **Docker** | Contenedores independientes para cada servicio, evitando conflictos de versiones y simplificando el despliegue. |

---

## Arquitectura general

```
frontend (React + Vite)  →  HTTP/REST  →  backend (NestJS + Fastify)
                                                    |
                              +---------------------+---------------------+
                              |                     |                     |
                         PostgreSQL           Cloudinary          OpenAI API
                         (via Prisma)       (archivos/PDFs)    (scoring/RAG chat)
```

Todas las respuestas del backend se envuelven en `{ data: ... }`. Los errores retornan `{ error: { message, status, ... } }`.

---

## Como correr el proyecto

### Con Docker (recomendado)

```bash
docker compose --profile dev up --build
```

Esto levanta PostgreSQL, el backend en modo watch y el frontend con Vite.

### Sin Docker

**Backend:**
```bash
cd backend
cp .env.example .env   # configurar variables
npx prisma migrate dev
npm run start:dev
```

**Frontend:**
```bash
cd frontend
npm run dev
```

El frontend corre en `http://localhost:5173` y el backend en `http://localhost:8000/api`.

---

## Variables de entorno

### Backend (`backend/.env`)

```env
DATABASE_URL=postgresql://admin:admin123@127.0.0.1:5432/gestcontratos
JWT_SECRET=tu_secreto
JWT_EXPIRES_IN=1d
PORT=8000
NODE_ENV=development
OPENAI_API_KEY=sk-...
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
```

### Frontend (`frontend/.env`)

```env
VITE_API_URL=http://localhost:8000/api
```

---

## Pantallas de la aplicacion

### Login (`/login`)

Pantalla de inicio de sesion. El usuario ingresa su nombre de usuario y contrasena. Al autenticarse correctamente, el token JWT se guarda en `localStorage` y el usuario es redirigido al dashboard. Si las credenciales son incorrectas se muestra un mensaje de error via toast.

![Login](readme/images/image-1.png)

---

### Registro (`/register`)

Formulario para crear una cuenta nueva con nombre de usuario, email y contrasena. Tras el registro exitoso se inicia sesion automaticamente y se redirige al dashboard.

---

### Dashboard (`/dashboard`)

![Dashboard](readme/images/image-2.png)

Vista principal con metricas globales del negocio:

- **Total de leads** registrados en el sistema.
- **Leads activos** (excluyendo ganados y perdidos).
- **Leads ganados** (etapa CLOSED_WON).
- **Tasa de conversion** (porcentaje de leads ganados sobre el total).
- **Funnel por etapa** — barra de progreso horizontal para cada etapa del pipeline mostrando cuantos leads hay en cada una.
- **Leads recientes** — lista de los ultimos 8 leads con nombre, empresa, etapa y score.
- Accesos rapidos a: crear lead, ver pipeline, agente IA, documentos y contratos.

---

### Leads (`/leads`)

Tabla paginada con todos los leads del sistema. Funcionalidades:

- **Busqueda** en tiempo real por nombre, empresa o email (con debounce de 400ms).
- **Filtro por etapa** (Nuevo, Contactado, Calificado, etc.).
- **Crear lead** mediante un modal con campos: nombre, empresa, email, telefono y notas.
- **Eliminar lead** con confirmacion (soft delete — el lead no se borra de la base de datos).
- Cada fila muestra: nombre (link al detalle), empresa, email, etapa, score y fecha de creacion.

---

### Detalle de lead (`/leads/:id`)

![Detalle de lead](readme/images/image-3.png)

Vista completa de un lead individual con dos columnas:

**Columna izquierda — Datos de contacto y notas:**
- Email, telefono, empresa y fecha de creacion.
- Notas editables en linea con boton de guardar/cancelar.

**Columna derecha — Actividades:**
- Formulario para registrar actividades: Nota, Llamada, Email o Reunion, con descripcion.
- Timeline cronologico de todas las actividades registradas con icono, tipo, fecha y contenido.

**Acciones:**
- **Score IA** — llama al endpoint de scoring que evalua el lead con GPT-4o-mini y retorna un porcentaje (0-100) con una justificacion. Si la API no esta disponible, usa scoring por reglas basado en la etapa y cantidad de actividades.
- **Generar contrato** — si hay una sola plantilla activa, la usa directamente. Si hay varias, muestra un selector para elegir cual usar. Reemplaza los placeholders con los datos del lead, genera el PDF y lo sube a Cloudinary. Queda disponible en la seccion Contratos.

---

### Pipeline (`/pipeline`)

![Pipeline](readme/images/image-4.png)

Tablero Kanban visual con las 7 etapas del funnel de ventas:

`Nuevo → Contactado → Calificado → Propuesta → Negociacion → Ganado → Perdido`

- Cada columna muestra las tarjetas de los leads en esa etapa con nombre, empresa, score y numero de actividades.
- **Arrastrar y soltar** (drag & drop nativo HTML5) para mover leads entre etapas. El cambio se aplica de forma optimista en la UI y se confirma en el backend. Si falla, se hace rollback automatico.
- Al mover un lead se registra automaticamente una actividad de tipo `STAGE_CHANGE` en su historial.

---

### Base de Conocimiento / Documentos (`/documents`)

![Documentos](readme/images/image-5.png)

Gestion de la base de conocimiento del agente IA:

- **Zona de upload** con soporte para arrastrar y soltar o seleccion manual. Formatos aceptados: PDF, DOCX y TXT (maximo 10 MB).
- El documento se procesa en segundo plano: se extrae el texto, se divide en fragmentos (chunks) y se indexa en la base de datos para busqueda por palabras clave.
- **Estado del documento** visible en tiempo real: Pendiente, Procesando, Listo o Error.
- **Eliminar documento** — elimina el documento y todos sus fragmentos del indice.

---

### Agente IA (`/agent`)

![Agente IA](readme/images/image-9.png)

Interfaz de chat conversacional con el agente de ventas:

- El agente recibe la pregunta del usuario junto con el historial de la conversacion.
- Busca en los fragmentos indexados de los documentos subidos los mas relevantes para la pregunta usando busqueda por palabras clave (RAG — Retrieval Augmented Generation).
- Construye un prompt con el contexto encontrado (hasta 4 fragmentos) y lo envia a GPT-4o-mini junto con el historial del chat.
- Responde con informacion basada en los documentos propios de la empresa (precios, productos, condiciones, etc.). Si no encuentra contexto relevante, lo indica explicitamente.
- El chat mantiene historial de la sesion actual.
- Indicador de escritura animado (tres puntos pulsantes) mientras el agente procesa.

**Limitacion actual:** la busqueda de fragmentos es por coincidencia de palabras clave. Si la pregunta usa sinonimos o vocabulario diferente al del documento, puede no encontrar contexto relevante. Se puede mejorar usando embeddings semanticos (OpenAI Embeddings API).

---

### Contratos (`/contracts`)

![Contratos](readme/images/image-6.png)

Listado de todos los contratos generados:

- Tabla con: ID, lead asociado (con link), plantilla usada, estado (Borrador, Generado, Enviado, Firmado) y fecha de creacion.
- **Descarga de PDF** directamente desde la tabla para contratos que ya tienen PDF generado en Cloudinary.
- Link rapido a la gestion de plantillas.

![PDF generado](readme/images/image-10.png)

---

### Plantillas de contratos (`/contracts/templates`)

Gestion de las plantillas usadas para generar contratos:

- **Crear plantilla** con nombre, descripcion opcional y contenido de texto.
- El contenido soporta **placeholders dinamicos** que se reemplazan con datos reales al generar:
  - `{{lead.fullName}}` — nombre completo del lead
  - `{{lead.company}}` — empresa del lead
  - `{{lead.email}}` — email del lead
  - `{{lead.phone}}` — telefono del lead
  - `{{fecha}}` — fecha actual en formato largo
  - `{{year}}` — ano actual
- **Editar** plantillas existentes.
- **Desactivar** plantillas (se ocultan del listado sin eliminarse de la base de datos).
- Vista previa del contenido (primeros 300 caracteres) en cada tarjeta.

![Plantillas](readme/images/image-7.png)

![Nueva plantilla](readme/images/image-8.png)

---

### Configuracion (`/settings`)

Perfil del usuario autenticado:

- Muestra nombre de usuario, email y fecha de registro.
- Boton de cerrar sesion que limpia el token y redirige al login.

---

### Usuarios (`/users`)

![Usuarios](readme/images/image-11.png)

Panel de administracion de usuarios del sistema:

- Tabla paginada con todos los usuarios registrados.
- Informacion por usuario: nombre, email, fechas de creacion y actualizacion, estado de baneo.
- Accion para **banear o desbanear** usuarios. Los usuarios baneados no pueden iniciar sesion.

---

## Modelo de datos principal

```
User
 ├── Lead (assignedUser)
 │    ├── LeadActivity
 │    └── Contract
 ├── Document
 │    └── DocumentChunk
 └── ContractTemplate
```

Los leads tienen 7 etapas posibles: `NEW`, `CONTACTED`, `QUALIFIED`, `PROPOSAL`, `NEGOTIATION`, `CLOSED_WON`, `CLOSED_LOST`.

Las actividades tienen 5 tipos: `NOTE`, `CALL`, `EMAIL`, `MEETING`, `STAGE_CHANGE`.

---

## Comandos utiles

```bash
# Migraciones
cd backend && npx prisma migrate dev       # crear y aplicar migracion
cd backend && npx prisma studio            # abrir UI de base de datos

# Compilacion
cd backend && npm run build                # compilar TypeScript
cd frontend && npm run build               # build de produccion

# Tests backend
cd backend && npm run test                 # tests unitarios
cd backend && npm run test:e2e             # tests end-to-end
```
