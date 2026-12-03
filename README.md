# Administrador de servicios

Sistema backend de **turnos y reservas** construido con **Node.js, Express y MongoDB (Mongoose)**. Gestiona servicios (nombre, descripción, duración, precio, categoría y disponibilidad), reservas de clientes con sus servicios y mensajes asociados a cada reserva.

El proyecto se basa en el rubro de peluquería, donde las reservas son muy frecuentes y una mala gestión puede causar inconsistencias entre el personal y el cliente. Además de la API REST, incluye vistas renderizadas desde el servidor con Handlebars y actualizaciones en tiempo real con Socket.io.

---

## Tecnologías

- Node.js (ESM, `"type": "module"`)
- Express
- MongoDB Atlas + Mongoose
- Zod (validación de datos)
- Handlebars (`express-handlebars`)
- Socket.io
- dotenv
- Node test runner + Supertest (tests)

---

## Estructura del proyecto

```
src/
  config/
    env.config.js              # Carga y valida las variables de entorno
    db.config.js               # Conexión a MongoDB Atlas con Mongoose
  models/
    service.model.js           # Esquema de servicios
    booking.model.js           # Esquema de reservas
    message.model.js           # Esquema de mensajes
  dao/
    services.dao.js            # Consultas a la colección services
    bookings.dao.js            # Consultas a la colección bookings
    messages.dao.js            # Consultas a la colección messages
  repositories/
    services.repository.js     # Acceso a datos de servicios
    bookings.repository.js
    messages.repository.js
  services/
    services.service.js        # Reglas de negocio de los servicios
    bookings.service.js        # Reglas de negocio de las reservas
    messages.service.js        # Reglas de negocio de los mensajes
  controllers/
    services.controller.js     # Lee req, llama al service y responde con res
    bookings.controller.js
    messages.controller.js
    views.controller.js        # Renderiza las vistas de Handlebars
  routes/
    services.router.js
    bookings.router.js
    messages.router.js
    views.router.js
  schemas/
    services.schema.js         # Esquemas de Zod
    bookings.schema.js
    messages.schema.js
  middleware/
    validate.middleware.js     # Aplica un esquema y responde 400 si no se cumple
    error.middleware.js        # Middleware global de errores (responde con error.status o 500)
  views/
    layouts/main.handlebars    # Layout común
    services.handlebars        # Vista de servicios
    availability.handlebars    # Vista de disponibilidad
  public/
    css/styles.css
    js/socket.js               # Cliente de Socket.io
  app.js                       # Configura la app de Express (middlewares, rutas, vistas)
  server.js                    # Conecta la base, levanta el servidor y Socket.io
tests/
  api.test.js                  # Tests de integración
package.json
.env.example
.gitignore
README.md
```

---

## Instalación

```bash
git clone https://github.com/ciro-serrano/Administrador-de-servicios
cd Administrador-de-servicios
npm install
cp .env.example .env
```

Después completá los valores del `.env` (ver la siguiente sección).

---

## Variables de entorno

| Nombre de variable | Para qué sirve                                                                                   | Ejemplo                                                                 |
| ------------------ | ------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| `PORT`             | Puerto en el que escucha el servidor                                                             | `8080`                                                                  |
| `NODE_ENV`         | Etapa del programa: `development` o `production`                                                 | `development`                                                           |
| `MONGO_URI`        | Cadena de conexión a MongoDB Atlas                                                               | `mongodb+srv://usuario:password@cluster0.xxxxx.mongodb.net/turnos`      |
| `MONGO_URI_TEST`   | Cadena de conexión a una base **solo para tests**. El nombre de la base debe terminar en `_test` | `mongodb+srv://usuario:password@cluster0.xxxxx.mongodb.net/turnos_test` |

Si falta alguna de las variables obligatorias (`PORT`, `NODE_ENV`, `MONGO_URI`) al arrancar, el programa se corta y muestra un mensaje indicando cuál falta.

El archivo `.env` no se sube al repositorio. Usá `.env.example` como plantilla.

---

## Ejecución

```bash
npm start
```

El servidor se conecta a MongoDB Atlas y después queda escuchando en el puerto indicado. Con `PORT=8080`:

```
http://localhost:8080
```

### Base de datos en MongoDB Atlas

Para correr el proyecto hace falta:

1. Un cluster en MongoDB Atlas con un usuario de base de datos.
2. Tu IP habilitada en _Network Access_.
3. La cadena de conexión copiada en `MONGO_URI`.

Las colecciones (`services`, `bookings` y `messages`) se crean automáticamente la primera vez que se guarda un documento.

---

## Tests

```bash
npm test
```

Los tests usan el ejecutor de tests de Node (`node --test`) y `supertest`, y se hacen sobre la app de Express sin levantar el servidor. Están en `tests/api.test.js`.

### Requisitos

1. Instalar las dependencias **incluidas las de desarrollo** (`npm install`), porque `supertest` es una `devDependency`.
2. Definir `MONGO_URI_TEST` en el `.env`, apuntando a una base **exclusiva para tests**, con el nombre de la base en la URI y terminado en `_test`:

   ```
   MONGO_URI_TEST=mongodb+srv://usuario:password@cluster0.xxxxx.mongodb.net/turnos_test?retryWrites=true&w=majority
   ```

### Seguridad

Los tests **vacían la base al empezar y la eliminan al terminar**. Por eso, si el nombre de la base no termina en `_test`, se cancelan antes de tocar nada. Nunca se ejecutan contra la base real. Si `MONGO_URI_TEST` no está definida, los tests de integración se omiten con un aviso, sin fallar.

### Qué cubren (21 tests)

| Recurso                     | Casos                                                                                                                                                                |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `services`                  | Listar, crear, crear con datos inválidos (`400`), obtener por id, id inexistente (`404`), actualización parcial y eliminar                                           |
| Filtros, orden y paginación | Filtro por `category` y por `available`, orden por `price`, paginación (`total`, `totalPages`, `hasPrevPage`, `hasNextPage`) y `sortBy` inválido (`400`)             |
| `bookings`                  | Crear, datos inválidos (`400`), incremento de `quantity` al agregar el mismo servicio, `populate` de servicios, reserva inexistente (`404`) e id mal formado (`400`) |
| `messages`                  | Crear, body vacío (`400`) y reserva inexistente (`404`)                                                                                                              |

---

## Arquitectura en capas

La aplicación está dividida en capas. Cada una tiene una única responsabilidad y solo se comunica con la que tiene inmediatamente debajo:

```
Petición HTTP
   ↓
Router → Controller → Service → Repository → DAO → Model → MongoDB Atlas
```

| Capa           | Qué hace                                                                                          | Qué NO hace                                          |
| -------------- | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| **Router**     | Define los endpoints, aplica la validación (middleware) y los asocia a un controller.             | Ninguna lógica.                                      |
| **Controller** | Lee `req`, llama al service y responde con `res` y el código de estado.                           | No accede a la base ni tiene reglas de negocio.      |
| **Service**    | Aplica reglas de negocio y valida parámetros. Decide cuándo hay un error y con qué código.        | No usa `req`/`res` ni consulta la base directamente. |
| **Repository** | Ofrece al service los métodos de acceso a datos.                                                  | No tiene reglas de negocio.                          |
| **DAO**        | Traduce las operaciones a consultas de Mongoose (`find`, `sort`, `skip`, `limit`, `populate`...). | No tiene lógica de negocio.                          |
| **Model**      | Define el esquema de cada colección.                                                              |                                                      |

### Cómo viaja un error

Los services lanzan errores con la propiedad `status` (por ejemplo `400` o `404`). Los controllers no tienen `try/catch`: en Express 5, si un handler `async` falla, el error llega solo a un **middleware de errores global** (`src/middleware/error.middleware.js`), registrado al final de `app.js`. Ese middleware responde con `error.status || 500`:

- Si el status no es `500`, devuelve `{ "error": "<mensaje>" }`.
- Si es `500`, registra el error en la consola del servidor y responde con un mensaje genérico (`"Error interno del servidor"`), para no filtrar detalles internos al cliente.

Así, el service decide **qué** pasó y el middleware decide **cómo** responderlo, en un único lugar.

### Por qué esta estructura

- Cada archivo tiene una sola responsabilidad, así que es más fácil ubicar un error.
- El service no sabe dónde se guardan los datos. La migración de archivos JSON a MongoDB se resolvió reemplazando los DAOs y agregando los modelos: los controllers y los repositories no cambiaron, y en los services solo se ajustó el manejo de ids.
- Las vistas usan los mismos services que la API, sin duplicar lógica.

---

## Endpoints

| Recurso  | Método   | Ruta                               | Descripción                                      |
| -------- | -------- | ---------------------------------- | ------------------------------------------------ |
| services | `GET`    | `/api/services`                    | Lista servicios con filtros, paginación y orden  |
| services | `GET`    | `/api/services/:sid`               | Devuelve un servicio                             |
| services | `POST`   | `/api/services`                    | Crea un servicio                                 |
| services | `PUT`    | `/api/services/:sid`               | Actualiza un servicio                            |
| services | `DELETE` | `/api/services/:sid`               | Elimina un servicio                              |
| bookings | `POST`   | `/api/bookings`                    | Crea una reserva                                 |
| bookings | `GET`    | `/api/bookings/:bid`               | Devuelve una reserva con sus servicios completos |
| bookings | `POST`   | `/api/bookings/:bid/services/:sid` | Agrega un servicio a una reserva                 |
| messages | `GET`    | `/api/messages`                    | Lista mensajes (filtra por `?booking=`)          |
| messages | `GET`    | `/api/messages/:mid`               | Devuelve un mensaje                              |
| messages | `POST`   | `/api/messages`                    | Crea un mensaje                                  |
| messages | `PUT`    | `/api/messages/:mid`               | Edita el contenido de un mensaje                 |
| messages | `DELETE` | `/api/messages/:mid`               | Elimina un mensaje                               |
| vistas   | `GET`    | `/views/services`                  | Vista con el listado de servicios                |
| vistas   | `GET`    | `/views/availability`              | Vista con servicios disponibles y no disponibles |

Las respuestas de la API son JSON. Las exitosas tienen la forma `{ "message": "...", "payload": ... }` y los errores `{ "error": "..." }`.

### Identificadores

Los recursos se identifican con el `_id` que genera MongoDB, por ejemplo `"6b01ece5a33cf0a7f17bd5fd"`. Ese valor es el que se usa en `:sid`, `:bid` y `:mid`. Un id con formato inválido (por ejemplo `/api/services/abc`) responde `404`, igual que un id inexistente.

---

## Recurso `services`

```json
{
  "_id": "6b01ece5a33cf0a7f17bd5fd",
  "name": "Corte de cabello",
  "description": "Corte clásico con lavado y peinado incluido.",
  "duration": 30,
  "price": 8000,
  "category": "Peluqueria",
  "available": true
}
```

| Campo         | Tipo     | Descripción                        |
| ------------- | -------- | ---------------------------------- |
| `_id`         | ObjectId | Identificador generado por MongoDB |
| `name`        | string   | Nombre del servicio                |
| `description` | string   | Qué incluye el servicio            |
| `duration`    | number   | Duración estimada                  |
| `price`       | number   | Precio                             |
| `category`    | string   | Categoría                          |
| `available`   | boolean  | Si el servicio está disponible     |

### `GET /api/services`: filtros, paginación y orden

Acepta estos query params (todos opcionales y combinables):

| Parámetro   | Valores                                  | Por defecto |
| ----------- | ---------------------------------------- | ----------- |
| `category`  | texto (no distingue mayúsculas)          | sin filtro  |
| `available` | `true` o `false`                         | sin filtro  |
| `page`      | entero mayor a 0                         | `1`         |
| `limit`     | entero mayor a 0                         | `10`        |
| `sortBy`    | `name`, `price`, `duration` o `category` | sin orden   |
| `order`     | `asc` o `desc`                           | `asc`       |

```
GET /api/services?category=peluqueria&available=true
GET /api/services?page=2&limit=5
GET /api/services?sortBy=price&order=desc
GET /api/services?category=peluqueria&sortBy=price&order=desc&page=1&limit=2
```

El filtrado, el orden y la paginación se resuelven en la base de datos. El listado viaja en `payload` y los metadatos de paginación van al lado:

```json
{
  "message": "Servicios obtenidos con exito",
  "payload": [
    {
      "_id": "6b01ece5a33cf0a7f17bd5fd",
      "name": "Corte de cabello",
      "...": "..."
    }
  ],
  "total": 5,
  "page": 1,
  "limit": 2,
  "totalPages": 3,
  "hasPrevPage": false,
  "hasNextPage": true
}
```

Si un parámetro es inválido (`page=0`, `limit=abc`, `sortBy=xyz`, `order=up`, `available=hola`) responde `400` con un mensaje que indica cuál es el problema, por ejemplo:

```json
{ "error": "ERROR: available solamente debe ser true o false" }
```

### `GET /api/services/:sid`

`200` con `"message": "success"` y el servicio en `payload`. Si no existe: `404`, `"no se encontro el servicio seleccionado"`.

### `POST /api/services`

Crea un servicio. Hay que enviar los seis campos (`name`, `description`, `duration`, `price`, `category`, `available`). El `_id` se genera solo: si el body trae uno, se ignora.

`201` con `"servicio creado con exito"`. Si los datos no son válidos: `400` (ver [Validaciones](#validaciones)).

### `PUT /api/services/:sid`

Actualiza los campos enviados y conserva el resto. El `_id` no se puede modificar.

`200` con `"servicio actualizado con exito"`. Si no existe: `404`, `"ningun servicio coincide con el id seleccionado"`.

### `DELETE /api/services/:sid`

`200` con `"servicio eliminado con exito"` y el servicio eliminado en `payload`. Si no existe: `404`, `"no se encontro ningun elemento para eliminar"`.

---

## Recurso `bookings`

Una reserva guarda sus servicios como **referencias**: cada elemento es `{ service: ObjectId, quantity: Number }`.

| Campo         | Tipo     | Descripción                                      |
| ------------- | -------- | ------------------------------------------------ |
| `_id`         | ObjectId | Identificador generado por MongoDB               |
| `clientName`  | string   | Nombre del cliente                               |
| `clientEmail` | string   | Email del cliente                                |
| `date`        | string   | Fecha, formato `YYYY-MM-DD`                      |
| `time`        | string   | Hora, formato `HH:MM`                            |
| `status`      | string   | Estado de la reserva. Por defecto `"pending"`    |
| `services`    | array    | Servicios de la reserva: `{ service, quantity }` |

### `POST /api/bookings`

```json
{
  "clientName": "Ciro",
  "clientEmail": "ciro@gmail.com",
  "date": "2026-12-01",
  "time": "10:00"
}
```

`201` con `"reserva creada con exito"`. La reserva nace con `status: "pending"` (salvo que se envíe otro) y con `services` vacío: los servicios solo se agregan mediante el endpoint de abajo.

### `POST /api/bookings/:bid/services/:sid`

Agrega un servicio a la reserva. **Si el servicio ya estaba, incrementa su `quantity`**; si no, lo agrega con `quantity: 1`.

`200` con `"Servicio agregado a la reserva con exito"`. Errores: `404` con `"Reserva no encontrada"` o `"Servicio no encontrado"` (la reserva se valida primero) y `400` si algún id tiene formato inválido.

### `GET /api/bookings/:bid`: reserva con sus servicios completos

Se usa `populate` para traer los datos completos de cada servicio asociado, junto con los datos de la reserva:

```json
{
  "message": "success",
  "payload": {
    "_id": "6b01ed66a33cf0a7f17bd5fe",
    "clientName": "Ciro",
    "clientEmail": "ciro@gmail.com",
    "date": "2026-12-01",
    "time": "10:00",
    "status": "pending",
    "services": [
      {
        "quantity": 2,
        "service": {
          "_id": "6b01ece5a33cf0a7f17bd5fd",
          "name": "Corte de cabello",
          "description": "Corte clásico con lavado y peinado incluido.",
          "duration": 30,
          "price": 8000,
          "category": "Peluqueria",
          "available": true
        }
      }
    ]
  }
}
```

El `populate` se usa solo para consultar: en la base, la reserva guarda únicamente el id del servicio y la cantidad. Si la reserva no existe: `404`, `"reserva no encontrada"`.

---

## Recurso `messages`

Un mensaje pertenece a una reserva.

| Campo                     | Tipo     | Descripción                          |
| ------------------------- | -------- | ------------------------------------ |
| `_id`                     | ObjectId | Identificador generado por MongoDB   |
| `booking`                 | ObjectId | Reserva a la que pertenece           |
| `content`                 | string   | Texto del mensaje                    |
| `sender`                  | string   | `"client"` (por defecto) o `"staff"` |
| `createdAt` / `updatedAt` | fecha    | Fechas de creación y modificación    |

- `POST /api/messages`: crea un mensaje (`201`). La reserva indicada en `booking` tiene que existir; si no, `404` con `"Reserva no encontrada"`.
- `GET /api/messages`: lista todos los mensajes. Con `?booking=<_id>` devuelve solo los de esa reserva (`400` si el id no es válido).
- `GET /api/messages/:mid`: devuelve un mensaje.
- `PUT /api/messages/:mid`: edita **solo** el `content`.
- `DELETE /api/messages/:mid`: elimina un mensaje.

Si el mensaje no existe: `404` con `"Mensaje no encontrado"`.

---

## Validaciones

Los datos se validan con **Zod**, mediante un middleware (`validate`) que se aplica en los routers y corta el flujo con un `400` **antes** de llegar al controller y a la base de datos. Los esquemas están en `src/schemas/`.

| Endpoint                                | Qué se valida                                                                                                                                                |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `POST /api/services`                    | `name`, `description` y `category` (texto no vacío), `duration` (número mayor a 0), `price` (número no negativo), `available` (booleano). Todos obligatorios |
| `PUT /api/services/:sid`                | Los mismos campos, todos opcionales                                                                                                                          |
| `POST /api/bookings`                    | `clientName` (texto no vacío), `clientEmail` (email válido), `date` (`YYYY-MM-DD`), `time` (`HH:MM`), `status` (opcional)                                    |
| `POST /api/bookings/:bid/services/:sid` | `bid` y `sid` deben ser ids válidos de MongoDB                                                                                                               |
| `POST /api/messages`                    | `booking` (id válido), `content` (texto no vacío), `sender` (opcional: `client` o `staff`)                                                                   |
| `PUT /api/messages/:mid`                | `content` (texto no vacío)                                                                                                                                   |

Si los datos son inválidos, la respuesta es `400`:

```json
{
  "error": "Error de validación",
  "details": ["price: El precio no puede ser negativo"]
}
```

Los campos que no pertenecen al esquema (por ejemplo `_id`) se descartan.

> En `POST /api/bookings/:bid/services/:sid`, un id con formato inválido responde `400`. Un id con formato correcto pero inexistente responde `404`.

---

## Vistas con Handlebars

El servidor también renderiza vistas con **Handlebars**:

| Ruta                      | Qué muestra                                                                             |
| ------------------------- | --------------------------------------------------------------------------------------- |
| `GET /views/services`     | Listado de servicios: nombre, descripción, duración, precio, categoría y disponibilidad |
| `GET /views/availability` | Servicios separados en disponibles y no disponibles                                     |

Las vistas no tienen datos fijos: el controller (`views.controller.js`) los pide al mismo service que usa la API, recorriendo todas las capas, y no contiene lógica de negocio.

Cada servicio se muestra como una **tarjeta** con su categoría, nombre, descripción, duración, precio y una etiqueta de disponibilidad (verde si está disponible, rojiza si no). El estilo está en `src/public/css/styles.css`, hecho solo con CSS: fondo claro, títulos con tipografía serif (Fraunces), texto en Figtree y un efecto suave al pasar el mouse. Las tarjetas que llegan por Socket.io se construyen con la misma estructura y clases que las que renderiza Handlebars, así que se ven idénticas.

---

## Tiempo real con Socket.io

El servidor usa **Socket.io** para actualizar el navegador sin recargar la página. Registra la conexión y desconexión de cada cliente y emite estos eventos cuando se modifica un servicio por la API:

| Evento            | Lo emite                    | Datos                   | Qué hace el cliente                       |
| ----------------- | --------------------------- | ----------------------- | ----------------------------------------- |
| `service:created` | `POST /api/services`        | el servicio creado      | Lo agrega a la lista de `/views/services` |
| `service:updated` | `PUT /api/services/:sid`    | el servicio actualizado | Reemplaza el elemento en la lista         |
| `service:deleted` | `DELETE /api/services/:sid` | `{ _id }`               | Quita el elemento de la lista             |

El cliente (`src/public/js/socket.js`) escucha los tres eventos.

**Cómo probarlo:** abrí `http://localhost:8080/views/services` en dos pestañas y, sin recargar, creá, editá o eliminá un servicio con Postman. Los cambios aparecen al instante en ambas.

---

## Cambios por la migración a MongoDB

Los endpoints, los códigos de estado y los mensajes son los mismos que cuando los datos se guardaban en archivos JSON. Lo que cambia es:

- El identificador de cada recurso es el `_id` que genera MongoDB (en lugar de un número correlativo).
- Los servicios de una reserva se guardan como referencias (`ObjectId`) y se consultan con `populate`.
- Los filtros, el orden y la paginación de servicios se resuelven con consultas a la base de datos.

---

## Códigos de estado utilizados

| Código | Significado                                                                           |
| ------ | ------------------------------------------------------------------------------------- |
| `200`  | La operación se realizó correctamente                                                 |
| `201`  | El recurso se creó correctamente                                                      |
| `400`  | Petición inválida: datos que no cumplen el esquema o parámetros de consulta inválidos |
| `404`  | No existe el recurso con el id indicado                                               |
| `500`  | Error inesperado del servidor                                                         |

---

## Limitaciones conocidas

- Si se elimina un servicio que estaba en una reserva, esa entrada se muestra con `"service": null` al consultar la reserva.
- Si ocurre un error en una vista (`/views/...`), el middleware de errores responde en JSON, no con una página de error.
- La vista `/views/availability` se renderiza con los datos del momento de la carga y todavía no reacciona a los eventos de Socket.io (hay que recargar la página).

---

## Autor

Alan Ciro Serrano — Salta, Argentina.
