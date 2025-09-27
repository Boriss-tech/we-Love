class NotificationService {
    constructor() {
        this.initializeToastr();
    }

    initializeToastr() {
        // Configurar toastr con opciones personalizadas
        if (typeof toastr !== 'undefined') {
            toastr.options = {
                closeButton: true,
                debug: false,
                newestOnTop: true,
                progressBar: true,
                positionClass: "toast-top-right",
                preventDuplicates: true,
                onclick: null,
                showDuration: "300",
                hideDuration: "500",
                timeOut: "3000",
                extendedTimeOut: "1000",
                showEasing: "swing",
                hideEasing: "linear",
                showMethod: "fadeIn",
                hideMethod: "fadeOut",
                maxOpened: 1,
                autoDismiss: true
            };
        } else {
            console.warn('Toastr no está disponible. Las notificaciones usarán alert() como fallback.');
        }
    }

    success(message, title = 'Éxito') {
        if (typeof toastr !== 'undefined') {
            // Limpiar notificaciones anteriores del mismo tipo
            toastr.clear();
            toastr.success(message, title);
        } else {
            alert(`${title}: ${message}`);
        }
    }

    error(message, title = 'Error') {
        if (typeof toastr !== 'undefined') {
            // Limpiar notificaciones anteriores del mismo tipo
            toastr.clear();
            toastr.error(message, title);
        } else {
            alert(`${title}: ${message}`);
        }
    }

    warning(message, title = 'Advertencia') {
        if (typeof toastr !== 'undefined') {
            toastr.warning(message, title);
        } else {
            alert(`${title}: ${message}`);
        }
    }

    info(message, title = 'Información') {
        if (typeof toastr !== 'undefined') {
            toastr.info(message, title);
        } else {
            alert(`${title}: ${message}`);
        }
    }

    // Método para limpiar todas las notificaciones
    clear() {
        if (typeof toastr !== 'undefined') {
            toastr.clear();
        }
    }

    // Método para remover una notificación específica
    remove(toast) {
        if (typeof toastr !== 'undefined') {
            toastr.remove(toast);
        }
    }

    // Método para configurar opciones específicas
    configure(options) {
        if (typeof toastr !== 'undefined') {
            Object.assign(toastr.options, options);
        }
    }
}

// Exportar una única instancia
const notificationService = new NotificationService();