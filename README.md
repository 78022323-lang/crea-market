# Crea-Market

Aplicación web interactiva desarrollada con **React** y **Vite**, enfocada en ofrecer una interfaz moderna, rápida y fluida para la gestión y exploración de mercado digital.

## Características principales
* **Interfaz moderna y reactiva:** Construida con componentes modulares en React para una navegación ágil sin recargas de página.
* **Diseño adaptable (Responsive):** Optimizada para visualizarse correctamente tanto en computadoras de escritorio como en dispositivos móviles.
* **Entorno de desarrollo ultrarrápido:** Impulsada por Vite con actualización instantánea de cambios en tiempo real (HMR).
* **Código limpio y estandarizado:** Configurada con ESLint para mantener buenas prácticas y calidad en el desarrollo JavaScript/JSX.

## Tecnologías utilizadas
* **React 19** – Biblioteca principal para la construcción de la interfaz de usuario.
* **Vite 8** – Herramienta de compilación y servidor de desarrollo de alto rendimiento.
* **JavaScript (ES Modules)** – Lógica e interactividad de la aplicación.
* **CSS3** – Hojas de estilo personalizadas para el diseño visual.
* **ESLint** – Análisis estático y control de calidad del código.

## Estructura del proyecto
```text
crea-market/
├── public/              # Archivos estáticos e íconos públicos (favicon.svg, icons.svg)
├── src/                 # Código fuente principal de la aplicación
│   ├── assets/          # Recursos gráficos e imágenes (hero.png, react.svg, vite.svg)
│   ├── App.css          # Estilos principales de la aplicación
│   ├── App.jsx          # Componente raíz de la interfaz
│   ├── index.css        # Estilos globales
│   └── main.jsx         # Punto de entrada de React
├── eslint.config.js     # Configuración de reglas de ESLint
├── index.html           # Plantilla HTML principal
├── package.json         # Dependencias y scripts del proyecto
└── vite.config.js       # Configuración de Vite
```

## Instalación y ejecución en local

Sigue estos pasos para ejecutar el proyecto en tu computadora:

1. **Clona el repositorio:**
   ```bash
   git clone https://github.com/78022323-lang/crea-market.git
   ```

2. **Ingresa a la carpeta del proyecto:**
   ```bash
   cd crea-market
   ```

3. **Instala las dependencias:**
   ```bash
   npm install
   ```

4. **Inicia el servidor de desarrollo:**
   ```bash
   npm run dev
   ```

5. Abre tu navegador en la dirección local que indica la terminal (por defecto `http://localhost:5173`).

## Scripts disponibles
* `npm run dev` – Inicia el servidor local en modo desarrollo.
* `npm run build` – Compila y optimiza la aplicación para producción en la carpeta `dist/`.
* `npm run preview` – Previsualiza localmente la versión compilada para producción.
* `npm run lint` – Ejecuta ESLint para revisar errores o advertencias en el código.
