const $ = id => document.getElementById(id);
const form = $('reservation');
const packages = { exterior: 'Lavado exterior', interior: 'Limpieza profunda interior' };
const day = 86400000;
const key = 'master-masaya-reservas-v1';
const session = 'master-masaya-agenda-demo';
const dateInput = date => {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};
const ago = days => dateInput(new Date(Date.now() - days * day));
const seeds = [
  { id: 'seed1', name: 'Lucía Demo', plate: 'DEMO030', phone: '00000003', package: 'interior', date: ago(42), time: '10:00', consent: true, state: 'completed' },
  { id: 'seed2', name: 'Nicolás Demo', plate: 'DEMO040', phone: '', package: 'exterior', date: ago(37), time: '09:00', consent: true, state: 'completed' },
  { id: 'seed3', name: 'Sofía Demo', plate: 'DEMO010', phone: '', package: 'exterior', date: ago(10), time: '11:00', consent: true, state: 'completed' },
  { id: 'seed4', name: 'Mario Demo', plate: 'DEMO060', phone: '', package: 'interior', date: ago(60), time: '14:00', consent: false, state: 'completed' },
];
const read = () => JSON.parse(localStorage.getItem(key) ?? JSON.stringify(seeds));
const write = records => localStorage.setItem(key, JSON.stringify(records));
const active = () => sessionStorage.getItem(session) === '1';
const plateKey = value => value.toUpperCase().replace(/[^A-Z0-9]/g, '');
const digits = value => value.replace(/\D/g, '');
const phoneKey = value => digits(value).replace(/^505(?=\d{8}$)/, '');
const packageParam = new URLSearchParams(location.search).get('paquete');
const selectedPackage = Object.hasOwn(packages, packageParam) ? packageParam : '';
form.elements.package.value = selectedPackage;
form.elements.date.min = ago(0);

$('fill-example').addEventListener('click', () => {
  const { elements } = form;
  elements.package.value ||= selectedPackage || 'exterior';
  elements.date.value = dateInput(new Date(Date.now() + day));
  elements.time.value = '10:00';
  elements.name.value = 'Ana Demo';
  elements.plate.value = 'DEMO123';
  elements.phone.value = '0000 0001';
  elements.consent.checked = true;
});

form.addEventListener('submit', event => {
  event.preventDefault();
  const entry = Object.fromEntries(new FormData(form));
  entry.name = entry.name.trim();
  entry.plate = plateKey(entry.plate);
  entry.phone = phoneKey(entry.phone);
  const status = $('reservation-status');
  if (!entry.name || !entry.plate || !Object.hasOwn(packages, entry.package) ||
      new Date(entry.date + 'T' + entry.time) <= new Date()) {
    status.textContent = 'Revisá el nombre, la placa, el paquete y la fecha y hora futuras.';
    return;
  }
  if (entry.phone && !/^0\d{7}$/.test(entry.phone)) {
    status.textContent = 'Usá un número ficticio de ocho dígitos que empiece por 0.';
    return;
  }
  try {
    const records = read();
    if (records.some(record => !['completed','cancelled'].includes(record.state) && record.plate === entry.plate &&
        record.package === entry.package && record.date === entry.date && record.time === entry.time)) {
      status.textContent = 'Ya existe esa solicitud en la agenda.';
      return;
    }
    write([...records, { ...entry, id: crypto.randomUUID(), consent: Boolean(entry.consent), state: 'pending' }]);
    status.textContent = 'Solicitud pendiente en agenda para ' + entry.plate + '.';
    form.reset();
    form.elements.package.value = selectedPackage;

  } catch {
    status.textContent = 'El navegador no pudo guardar la solicitud.';
  }
});


document.querySelectorAll('[data-package]').forEach(a=>a.addEventListener('click',()=>form.elements.package.value=a.dataset.package));