// Completar con datos verificados del negocio antes de compartir una demo.
const modernBusiness = {
  name: 'Master Autolavado',
  countryCode: '505',
  localPhoneLength: 8,
  address: 'Masaya, Nicaragua · Dirección exacta por confirmar.',
  phone: '',
  facebook: '',
  tiktok: '',
  directions: '',
  whatsapp: '', instagram: '', correo: '', mapEmbed: 'https://www.google.com/maps?ll=11.974,-86.094&z=13&output=embed',
};

document.querySelectorAll('[data-contact]').forEach(link => {
  const field = link.dataset.contact;
  const value = modernBusiness[field];
  if (!value) return;
  link.href = field === 'phone' ? 'tel:' + value : value;
  link.hidden = false;
});

const businessAddress = document.getElementById('business-address');
if (businessAddress && modernBusiness.address) {
  businessAddress.textContent = modernBusiness.address;
}

const businessMap = document.getElementById('business-map');
if (businessMap && modernBusiness.mapEmbed) {
  businessMap.src = modernBusiness.mapEmbed;
  businessMap.hidden = false;
}
