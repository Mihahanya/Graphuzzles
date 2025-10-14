
class SiteHeader extends HTMLElement {
    connectedCallback() {
        this.innerHTML = `
        <div class="header">
            <div class="logo-wrapper">
                <div class="title-container">
                    <span class="app-title">Graphuzzles</span>
                    <span class="title-expanded"><a href="index.html">Graph Puzzles</a></span>
                </div>
            </div>
            <div>
                <a style="margin-right: 0px;" href="leaderboard.html">Leaderboard /</a>
                <span class="account">Amogus (1000)</span>
            </div>
        </div>
        `;
    }
}

customElements.define('site-header', SiteHeader)
