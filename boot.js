// Written by the harness, never by a model. Mounts one story's page: the shell names it in <body data-page>.
// Only a story page module (src/s<N>_page.js) can be loaded; anything else is refused.
const name = document.body.dataset.page || ''
const root = document.getElementById('app')

function fail(message) {
  root.replaceChildren()
  const box = document.createElement('p')
  box.setAttribute('role', 'alert')
  box.className = 'boot-error'
  box.textContent = `This page could not load: ${message}`
  root.append(box)
  console.error(`page ${name}: ${message}`)
}

if (!/^s[0-9]{1,3}_page$/.test(name)) {
  fail('unknown page')
} else {
  import(`/src/${name}.js`)
    .then(module => {
      if (typeof module.mount !== 'function') throw new Error('the page module has no mount(root)')
      return module.mount(root)
    })
    .catch(error => fail(error?.message || String(error)))
}
