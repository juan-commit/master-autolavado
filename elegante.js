const hero=document.querySelector('.hero'),slides=[...hero.querySelectorAll('.hero-images img')],reduce=matchMedia('(prefers-reduced-motion:reduce)');
let current=0;
setInterval(()=>{if(reduce.matches||document.hidden||hero.matches(':hover,:focus-within'))return;slides[current].classList.remove('active');current=(current+1)%slides.length;slides[current].classList.add('active')},5000);
const filters=[...document.querySelectorAll('.filters button')];
function selectFilter(i){filters.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));document.querySelectorAll('#servicios article').forEach(a=>a.hidden=i!==0&&(a.id==='interior')!==(i===2))}
filters.forEach((b,i)=>b.onclick=()=>selectFilter(i));document.querySelector('.hero-card').onclick=()=>selectFilter(0);
const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{if(isIntersecting){target.style.animationPlayState='running';observer.unobserve(target)}}));document.querySelectorAll('.section').forEach(s=>{s.style.animationPlayState='paused';observer.observe(s)});