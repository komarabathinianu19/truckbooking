// The website lives inside a shadow root (see SiteShell), where document.getElementById cannot see.
export const siteRoot = () => document.querySelector('[data-site-host]')?.shadowRoot || document;
export const byId = (id) => siteRoot().getElementById(id);
