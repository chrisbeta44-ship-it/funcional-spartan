'use strict';
const byId = id => document.getElementById(id);
const config = window.SPARTAN_PUBLIC_CONFIG || {};
const menuToggle = byId('menuToggle');
const primaryNav = byId('primaryNav');

function setMenu(open) {
  menuToggle?.setAttribute('aria-expanded', String(open));
  menuToggle?.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  primaryNav?.classList.toggle('open', open);
  document.body.classList.toggle('menu-open', open);
}

menuToggle?.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') !== 'true'));
primaryNav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', event => { if (event.key === 'Escape') setMenu(false); });
byId('currentYear').textContent = new Date().getFullYear();

const whatsappNumber = String(config.whatsappNumber || '').replace(/\D/g, '');
if (whatsappNumber) {
  const whatsapp = byId('whatsappLink');
  whatsapp.href = `https://wa.me/${whatsappNumber}`;
  whatsapp.removeAttribute('aria-disabled');
  whatsapp.target = '_blank';
  whatsapp.rel = 'noopener noreferrer';
  whatsapp.innerHTML = 'Falar no WhatsApp <span aria-hidden="true">↗</span>';
  document.querySelectorAll('[data-contact-action]').forEach(link => {
    link.href = `https://wa.me/${whatsappNumber}`;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.innerHTML = 'Consultar matrícula <span aria-hidden="true">↗</span>';
  });
}

if (config.mapsUrl && config.address) {
  const maps = byId('mapsLink');
  maps.href = config.mapsUrl;
  maps.removeAttribute('aria-disabled');
  maps.target = '_blank';
  maps.rel = 'noopener noreferrer';
  maps.textContent = config.address;
  byId('contactTitle').insertAdjacentHTML('afterend', `<p class="public-address"></p>`);
  document.querySelector('.public-address').textContent = config.address;
}

if (config.instagramUrl) {
  const instagram = byId('instagramLink');
  instagram.href = config.instagramUrl;
  instagram.target = '_blank';
  instagram.rel = 'noopener noreferrer';
  instagram.hidden = false;
}
