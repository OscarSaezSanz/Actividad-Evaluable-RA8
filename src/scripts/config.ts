// Tipos de configuración
interface AppConfig {
    API_BASE_URL: string;
    SWAGGER_URL: string;
    ALERT_TIMEOUT: number;
    APP_NAME: string;
    APP_VERSION: string;
}

// Configuración centralizada de la aplicación
const CONFIG: AppConfig = {
    // URL de la API - Cambiar aquí si la API corre en otro puerto
    API_BASE_URL: 'https://localhost:7045/api/indicadores',
    
    // URL de Swagger
    SWAGGER_URL: 'https://localhost:7045/swagger',
    
    // Configuración de alertas
    ALERT_TIMEOUT: 5000, // 5 segundos
    
    // Configuración de la aplicación
    APP_NAME: 'EcoData Solutions',
    APP_VERSION: '1.0.0'
};

// Exportar configuración (para usar en otros archivos)
declare global {
    interface Window {
        CONFIG: AppConfig;
    }
}

window.CONFIG = CONFIG;

export default CONFIG;
