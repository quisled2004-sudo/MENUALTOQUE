# MenúAlToque by ChiquiApp

Carpeta lista para subir a GitHub y publicar en Vercel. No hay nada que compilar.

## 1. Subir a GitHub
1. Entra a github.com y crea un repositorio nuevo (botón **New**). Ponle un nombre y créalo.
2. En el repositorio nuevo toca **uploading an existing file**.
3. Abre esta carpeta y arrastra **todo lo que hay adentro** (no arrastres la carpeta misma ni el zip). Deben verse `index.html`, `package.json`, la carpeta `api`, etc. directamente en la raíz del repositorio.
4. Toca **Commit changes**.

Si ya tenías esta app en un repositorio: borra primero lo viejo (sobre todo la carpeta `api`) y sube estos archivos en el mismo repositorio, así se mantiene el mismo enlace.

## 2. Publicar en Vercel
1. En vercel.com toca **Add New → Project** y elige el repositorio.
2. No cambies nada de la configuración y toca **Deploy**.

## 3. Conectar la base de datos (una sola vez)
1. En el proyecto de Vercel entra a **Storage** (o **Integrations**) y conecta una base **Neon**. Se agrega sola la variable `DATABASE_URL`.
   Si la creaste en neon.tech, copia su "Connection string" y guárdala en **Settings → Environment Variables** con el nombre `DATABASE_URL`.
2. En **Settings → Environment Variables** agrega `ADMIN_KEY` con la contraseña que quieras para tu panel.
   (Opcional) `MAX_DEVICES` con `1` si quieres un solo celular por código. Por defecto son 2.
3. Ve a **Deployments**, abre los tres puntos del último y toca **Redeploy**.

Usa una base Neon distinta para cada app, así los códigos no se mezclan.

## 4. Crear códigos para tus clientes
Abre `tu-enlace.vercel.app/panel.html`, escribe tu `ADMIN_KEY` y el nombre del cliente, y toca **Crear código**. Envíaselo por WhatsApp. En **Ver todos** puedes **Liberar** (si el cliente cambia de celular) o **Anular** un código.

## Personalizar (opcional)
En `index.html`, al final, busca:
- `var WHATSAPP='';` Escribe tu número con código de país (por ejemplo `51999888777`) y aparecerá "Pedir mi código por WhatsApp".
