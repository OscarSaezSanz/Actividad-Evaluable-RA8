# EcoData Solutions - Proyecto Astro + TypeScript

Sistema de Gestión de Indicadores de Digitalización y Sostenibilidad construido con **Astro** y **TypeScript**.

## 🚀 Estructura del Proyecto

```
/
├── public/
├── src/
│   ├── layouts/
│   │   └── Layout.astro       # Layout principal
│   ├── pages/
│   │   ├── index.astro        # Página de inicio
│   │   ├── galeria.astro      # Galería de imágenes
│   │   └── indicadores.astro  # Gestión de indicadores
│   ├── scripts/
│   │   ├── api.ts             # Funciones API REST (TypeScript)
│   │   ├── config.ts          # Configuración (TypeScript)
│   │   └── indicadores.ts     # Lógica indicadores (TypeScript)
│   └── styles/
│       └── styles.css         # Estilos personalizados
├── astro.config.mjs           # Configuración de Astro
└── package.json
```

## 🧞 Comandos

| Comando           | Acción                                       |
| :---------------- | :------------------------------------------- |
| `npm install`     | Instala las dependencias                     |
| `npm run dev`     | Inicia servidor de desarrollo en `localhost:4321` |
| `npm run build`   | Construye el sitio para producción en `./dist/` |
| `npm run preview` | Vista previa de la construcción localmente   |

## 📋 Requisitos

- Node.js 18+ 
- API REST corriendo en `https://localhost:7045`

## ⚙️ Configuración

La URL de la API se configura en `src/scripts/config.ts`:

```typescript
const CONFIG: AppConfig = {
    API_BASE_URL: 'https://localhost:7045/api/indicadores',
    // ...
};
```

## 🎯 Características

- ✅ Páginas construidas con Astro
- ✅ **TypeScript para type-safety**
- ✅ Bootstrap 5 para estilos
- ✅ Integración con API REST
- ✅ CRUD completo de indicadores
- ✅ Filtros y estadísticas
- ✅ Responsive design

## 📝 Migración desde HTML

Este proyecto fue migrado de HTML estático a Astro con TypeScript, manteniendo toda la funcionalidad:

- Layout componentizado y reutilizable
- Páginas dinámicas con componentes Astro
- **Scripts TypeScript con tipos completos**
- Mejor rendimiento y SEO
- Type-safety en todo el código

## 🌐 Despliegue

Para construir el proyecto para producción:

```bash
npm run build
```

Los archivos estáticos se generarán en la carpeta `dist/`.
