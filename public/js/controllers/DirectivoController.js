class DirectivoController {
    constructor(view) {
        this.view = view;
        this.container = document.getElementById('page-content');
    }

    init() {
        this.container.innerHTML = this.view.render();
    }
}
