class LoginView {
    render() {
        return `
        <section class="vh-100 login-background">
            <div class="container py-5 h-100">
                <div class="row d-flex justify-content-center align-items-center h-100">
                    <div class="col-12 col-md-8 col-lg-6 col-xl-5">
                        <div class="card shadow-2-strong" style="border-radius: 1rem;">
                            <div class="card-body p-5 text-center">

                                <h3 class="mb-5">Bienvenido a WeLove</h3>

                                <form id="login-form">
                                    <!-- Username input -->
                                    <div data-mdb-input-init class="form-outline mb-4">
                                        <input type="text" id="username" name="username" class="form-control form-control-lg" required placeholder=" " />
                                        <label class="form-label" for="username">Usuario</label>
                                    </div>

                                    <!-- Password input -->
                                    <div data-mdb-input-init class="form-outline mb-4">
                                        <input type="password" id="password" name="password" class="form-control form-control-lg" required placeholder=" " />
                                        <label class="form-label" for="password">Contraseña</label>
                                    </div>

                                    <button data-mdb-button-init data-mdb-ripple-init class="btn btn-primary btn-lg btn-block" type="submit">Ingresar</button>
                                </form>

                                <p id="login-error" class="text-danger mt-3"></p>

                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
        `;
    }
}
