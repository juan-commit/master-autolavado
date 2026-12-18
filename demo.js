const $ = id => document.getElementById(id);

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
const when = record => new Date(record.date + 'T' + record.time).toLocaleString('es-NI', { dateStyle: 'medium', timeStyle: 'short' });
const stateNames = { pending: 'Pendiente', confirmed: 'Confirmada', completed: 'Completada', cancelled: 'Cancelada' };
function item(title, detail) {
  const row = document.createElement('li');
  const heading = document.createElement('strong');
  heading.textContent = title;
  const description = document.createElement('p');
  description.textContent = detail;
  row.append(heading, description);
  return row;
}

function action(row, label, handler, primary = false) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = primary ? 'button' : 'outline';
  button.textContent = label;
  button.addEventListener('click', handler);
  row.append(button);
}

function preview(record, kind) {
  if(!active()) return;
  const returning = kind === true;
  const url = new URL('./index.html', location.href);
  url.searchParams.set('paquete', record.package);
  url.hash = 'reserva';
  const liveLink = $('local-return');
  liveLink.href = url.href;
  liveLink.hidden = !returning;
  const messageUrl = url.protocol === 'file:' ? 'https://autolavado.example/index.html' + url.search + url.hash : url.href;
  const greeting = 'Hola, ' + record.name + '. Te saludamos de ' + modernBusiness.name + '.';
  const appointment = packages[record.package] + ' para el ' + when(record) + '.';
  const texts = {
    pending: 'Recibimos tu solicitud de ' + appointment + ' Te avisaremos cuando confirmemos el turno.',
    confirmed: 'Te confirmamos tu reserva de ' + appointment,
    reminder: 'Te recordamos tu cita de ' + appointment + ' ¿Nos confirmás tu asistencia?',
    change: '¿Podemos reprogramar tu cita de ' + appointment.slice(0,-1) + '? Contanos qué día y hora te convienen.',
    ready: 'Tu vehículo con placa ' + record.plate + ' ya está listo para retirar. ¡Gracias por elegirnos!',
    cancelled: 'Se canceló tu reserva de ' + appointment + ' Si querés elegir otro horario, escribinos.',
    thanks: 'Gracias por confiar en nosotros para el servicio de ' + packages[record.package].toLowerCase() + '. ¿Cómo fue tu experiencia?',
  };
  const message = returning
    ? greeting + ' ¿Querés volver a reservar ' + packages[record.package].toLowerCase() + '? Elegí tu próxima cita aquí: ' + messageUrl
    : greeting + ' ' + texts[kind];
  const recipient = /^0[0-9]{7}$/.test(record.phone) ? '505'+record.phone : '';
  $('preview-title').textContent = 'Mensaje de WhatsApp';
  $('preview-recipient').textContent = recipient ? 'Número ficticio de prueba +'+recipient+' · No enviar.' : 'Elegí un contacto de prueba. No enviar.';
  $('message').textContent = message;
  $('open-whatsapp').href = 'https://wa.me/' + recipient + '?text=' + encodeURIComponent(message);
  $('preview').showModal();
}

function transition(id, from, to) {
  if (!active()) return;
  try {
    const records = read();
    const record = records.find(entry => entry.id === id);
    if (record?.state !== from) return render();
    if (to === 'confirmed' && records.some(entry => entry.id !== id && entry.state === 'confirmed' && entry.date === record.date && entry.time === record.time)) {
      $('agenda-status').textContent = 'Ya hay una cita confirmada para esa fecha y hora.';
      return;
    }
    record.state = to;
    if (to === 'completed') record.completedDate = ago(0);
    write(records);
    render();
    $('agenda-status').textContent = record.plate + ' · ' + stateNames[to] + '.';
  } catch {
    $('agenda-status').textContent = 'El navegador no pudo actualizar la agenda.';
  }
}

function lastVisits(records) {
  const latest = new Map();
  const sorted = records.filter(record => record.state === 'completed')
    .sort((a, b) => ((b.completedDate || b.date) + b.time).localeCompare((a.completedDate || a.date) + a.time));
  for (const record of sorted) {
    if (!latest.has(record.plate)) latest.set(record.plate, record);
  }
  return [...latest.values()];
}

function render() {
  const signedIn = active();
  $('enter').hidden = signedIn;
  $('admin').hidden = !signedIn;
  $('follow-up').hidden = !signedIn;
  if (!signedIn) return;
  const records = read();
  const agenda = records.filter(record => !record.id.startsWith('seed')).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  $('appointments').replaceChildren(...agenda.map(record => {
    const row = item(packages[record.package] + ' · ' + stateNames[record.state], when(record) + ' · ' + record.name + ' · ' + record.plate);
    if (record.state === 'pending') action(row, 'Confirmar turno', () => transition(record.id, 'pending', 'confirmed'), true);
    if (record.state === 'confirmed') action(row, 'Completar visita', () => transition(record.id, 'confirmed', 'completed'), true);
    const options = {pending:['pending','change'],confirmed:['confirmed','reminder','change','ready'],completed:['ready','thanks'],cancelled:['cancelled']};
    const labels = {pending:'Solicitud recibida',confirmed:'Confirmación',reminder:'Recordatorio',change:'Proponer otro horario',ready:'Vehículo listo',thanks:'Agradecimiento',cancelled:'Cancelación'};
    if(['pending','confirmed'].includes(record.state)) action(row,'Cancelar reserva',()=>{if(confirm('¿Cancelar la reserva de '+record.plate+'?'))transition(record.id,record.state,'cancelled')});
    const group=document.createElement('div');
    group.className='wa-options';
    for(const kind of options[record.state]) action(group,labels[kind],()=>preview(record,kind));
    row.append(group);
    return row;
  }));
  if (!agenda.length) $('appointments').append(item('Aún no hay reservas', 'Creá una solicitud desde el formulario.'));
  const candidates = lastVisits(records).filter(record => record.consent && (record.completedDate || record.date) <= ago(30) &&
    !records.some(other => other.plate === record.plate && !['completed','cancelled'].includes(other.state)));
  $('campaign').replaceChildren(...candidates.map(record => {
    const lastDate = record.completedDate || record.date;
    const days = Math.round((Date.parse(ago(0)) - Date.parse(lastDate)) / day);
    const row = item(record.name + ' · ' + record.plate, packages[record.package] + ' · Última visita hace ' + days + ' días');
    action(row, 'Preparar mensaje de retorno', () => preview(record, true));
    return row;
  }));
  if (!candidates.length) $('campaign').append(item('Sin clientes elegibles', 'No hay visitas que cumplan las condiciones de la campaña.'));
  if ($('search').elements.query.value.trim()) showHistory(records);
}

function showHistory(records) {
  const query = $('search').elements.query.value.trim();
  const normalizedPhone = /^[+\d ()-]+$/.test(query) ? phoneKey(query) : '';
  const matches = records.filter(record => record.state === 'completed' && (record.plate === plateKey(query) ||
    (normalizedPhone && phoneKey(record.phone) === normalizedPhone)));
  $('search-status').textContent = matches.length ? 'Visitas encontradas: ' + matches.length : 'No hay visitas completadas para esta búsqueda.';
  $('history-results').replaceChildren(...matches.reverse().map(record => item(packages[record.package],
    record.name + ' · ' + record.plate + ' · ' + (record.completedDate || record.date))));
}

$('sample').onclick=()=>{
  if(!active())return;
  const records=read();
  const n=records.filter(r=>r.plate.startsWith('TEST')).length+1;
  write([...records,{id:crypto.randomUUID(),name:'María Demo',plate:'TEST'+n,phone:'',package:'exterior',date:ago(-n),time:'11:30',consent:true,state:'pending'}]);
  render();
};
$('auto').onclick=()=>{$('user').value='admin';$('pass').value='demo';$('error').textContent=''};
$('enter').addEventListener('submit',e=>{
e.preventDefault();
if($('user').value.trim()!=='admin'||$('pass').value!=='demo'){$('error').textContent='Datos incorrectos. Probá Autorrellenar demo.';return}
$('enter').reset();$('error').textContent='';
  sessionStorage.setItem(session, '1');
  render();
  $('exit').focus();
});
$('exit').addEventListener('click', () => {
  sessionStorage.removeItem(session);
  $('search').reset();
  $('history-results').replaceChildren();
  $('search-status').textContent = '';
  $('agenda-status').textContent = '';
  render();
  $('enter').focus();
});
$('search').addEventListener('submit', event => {
  event.preventDefault();
  if (active()) showHistory(read());
});
window.addEventListener('storage', event => {
  if (event.key === key) render();
});
render();


