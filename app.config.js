// The app's identity. vite.config.js, index.html and src/ all read it from here.
export default {
  // Lowercase kebab-case. Prefixes everything the app stores in the browser, so
  // two apps on the same domain (you.github.io/a and /b) don't share data.
  // Don't change it after people use the app: they would be signed out.
  id: 'simpleapp',
  name: 'Simple App',
  shortName: 'SimpleApp',
  description: 'A small web app built from simpleapp-template.',
  // Keep in step with --color-brand and --color-page in src/index.css.
  themeColor: '#1f3a5f',
  backgroundColor: '#f7f8fa',
}
