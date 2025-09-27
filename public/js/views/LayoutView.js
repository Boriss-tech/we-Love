class LayoutView {
    render(user) {
        const username = user ? user.name : 'Invitado';
        const userInitial = username.charAt(0).toUpperCase();

        return `
            <!--Main Navigation-->
            <header>
                <!-- Sidebar -->
                <nav id="sidebarMenu" class="collapse d-lg-block sidebar collapse bg-white">
                    <div class="position-sticky">
                        <div class="list-group list-group-flush mx-3 mt-4" id="main-nav">
                            <!-- Dynamic links will be inserted here -->
                        </div>
                    </div>
                </nav>
                <!-- Sidebar -->

                <!-- Navbar -->
                <nav id="main-navbar" class="navbar navbar-expand-lg navbar-light bg-white fixed-top">
                    <div class="container-fluid">
                        <button data-mdb-button-init class="navbar-toggler" type="button" data-mdb-collapse-init data-mdb-target="#sidebarMenu" aria-controls="sidebarMenu" aria-expanded="false" aria-label="Toggle navigation">
                            <i class="fas fa-bars"></i>
                        </button>

                        <a class="navbar-brand" href="#">
                            <strong>WeLove</strong>
                        </a>

                        <ul class="navbar-nav ms-auto d-flex flex-row">
                            <!-- User dropdown -->
                            <li class="nav-item dropdown">
                                <a class="nav-link dropdown-toggle d-flex align-items-center" 
                                   href="#" 
                                   id="navbarDropdownMenuLink" 
                                   role="button" 
                                   data-mdb-dropdown-init 
                                   data-mdb-auto-close="outside" 
                                   aria-expanded="false">
                                    <div class="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center me-2" 
                                         style="width: 32px; height: 32px; font-size: 14px;">${userInitial}</div>
                                    <span class="d-none d-sm-block">${username}</span>
                                </a>
                                <ul class="dropdown-menu dropdown-menu-end" aria-labelledby="navbarDropdownMenuLink">
                                    <li>
                                        <span class="dropdown-item-text">
                                            <div class="d-flex align-items-center">
                                                <div class="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center me-2" 
                                                     style="width: 24px; height: 24px; font-size: 12px;">${userInitial}</div>
                                                <div>
                                                    <div class="fw-bold">${username}</div>
                                                    <small class="text-muted">Usuario activo</small>
                                                </div>
                                            </div>
                                        </span>
                                    </li>
                                    <li><hr class="dropdown-divider"></li>
                                    <li>
                                        <a class="dropdown-item" href="#" id="logout-btn">
                                            <i class="fas fa-sign-out-alt me-2"></i>Cerrar Sesión
                                        </a>
                                    </li>
                                </ul>
                            </li>
                        </ul>
                    </div>
                </nav>
                <!-- Navbar -->
            </header>
            <!--Main Navigation-->

            <!--Main layout-->
            <main style="margin-top: 58px;">
                <div class="container-fluid pt-4" id="page-content">
                    <!-- Page content will be inserted here -->
                </div>
            </main>
            <!--Main layout-->
        `;
    }
}
