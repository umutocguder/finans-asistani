/**
 * Created by 11Hopem
 */
import { esc, say } from '../assets/brand.js';
import { balances, minimums, payoff, readProfile, withLoan, yearlyRate } from './payoff.js';

const find = (id) => document.getElementById(id);
const TYPES = { credit_card: 'Kredi kartı', kmh: 'Ek hesap (KMH)', consumer_loan: 'İhtiyaç kredisi', personal: 'Elden borç' };
const debt = (name, type, balance, minPayment, interestRateMonthly) => ({ id: crypto.randomUUID(), name, type, balance, minPayment, interestRateMonthly });

let profile = {
  monthlyNetIncome: 90000, monthlyFixedExpenses: 55000, emergencyFund: 60000, extraPayment: 6000,
  debts: [debt('Kredi kartı', 'credit_card', 65000, 13000, 4.25), debt('İhtiyaç kredisi', 'consumer_loan', 24000, 2000, 3.1), debt('Ek hesap', 'kmh', 40000, 2000, 5)]
};
let sample = true;
let order = 'rate';
let at = 0;

const money = (amount) => `${Math.round(amount).toLocaleString('tr-TR')} TL`;
const rate = (value) => `%${value.toLocaleString('tr-TR', { maximumFractionDigits: 2 })}`;
const month = (count) => { const now = new Date(); return new Date(now.getFullYear(), now.getMonth() + count, 1).toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' }); };
const figures = (list) => list.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('');
const budget = () => minimums(profile.debts) + profile.extraPayment;
const named = (id) => profile.debts.find((item) => item.id === id);

function drawAnswer(plan) {
  const empty = !profile.debts.length;
  find('chart').hidden = empty || plan.endless;
  if (empty) {
    find('answer').textContent = 'Listende borç yok';
    find('answerText').textContent = 'Bir borç ekle, planın burada çıksın.';
    return;
  }
  if (plan.endless) {
    const interest = profile.debts.reduce((total, item) => total + item.balance * item.interestRateMonthly / 100, 0);
    find('answer').textContent = 'Bu ödemeyle bitmiyor';
    find('answerText').textContent = `Borçlarına ayda ${money(interest)} faiz biniyor, ayırdığın para ${money(budget())}. Ödemen artmadan borç azalmaz.`;
    return;
  }
  find('answer').textContent = `Son ödemen ${month(plan.count)}`;
  find('answerText').textContent = `${sample ? 'Örnek borçlarla ' : ''}${plan.count} ayda ${money(plan.interest)} faiz ödersin.`;
  const step = Math.ceil(plan.count / 60);
  at = Math.min(at, plan.count);
  find('at').max = plan.count;
  find('at').value = at;
  find('stairs').innerHTML = plan.months.map((item, index) => (index % step && index !== plan.count ? '' : `<i data-month="${index}" style="height:${(item.left / plan.months[0].left * 100).toFixed(2)}%"></i>`)).join('');
  drawMonth(plan);
}

function drawMonth(plan) {
  const { left, paid } = plan.months[at];
  const text = at === 0 ? `Bugün: ${money(left)} borç` : `${month(at)}: ${money(paid)} öder, ${left ? `${money(left)} borçla kalırsın` : 'borçsuz kalırsın'}`;
  find('readout').textContent = text;
  find('at').setAttribute('aria-valuetext', text);
  const bars = [...find('stairs').children];
  const near = bars.findLast((bar) => Number(bar.dataset.month) <= at);
  for (const bar of bars) bar.classList.toggle('on', bar === near);
}

function drawBudget() {
  const { monthlyNetIncome: income, monthlyFixedExpenses: costs, emergencyFund, extraPayment, debts } = profile;
  const left = income - costs - budget();
  find('budget').innerHTML = figures([
    ['Zorunlu ödemelerin', money(minimums(debts))],
    ['Ödemelerden sonra kalan', money(left)],
    ['Gelirinden borca giden', income ? rate(Math.round(budget() / income * 100)) : 'Gelir yaz'],
    ['Kenardaki para yeter', costs ? `${(emergencyFund / costs).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} ay` : 'Gider yaz']
  ]);
  find('short').hidden = left >= 0;
  find('short').textContent = `Bütçen ayda ${money(-left)} açık veriyor.${extraPayment ? ' Ek ödemeyi azalt ya da giderine yeniden bak.' : ''}`;
}

function drawDebts() {
  find('debtList').innerHTML = profile.debts.map((item) => `<li><div><strong>${esc(item.name)}</strong><small>${TYPES[item.type] ?? 'Borç'}, aylık faiz ${rate(item.interestRateMonthly)} (yılda ${rate(Math.round(yearlyRate(item.interestRateMonthly)))}), ayda en az ${money(item.minPayment)}</small></div><strong class="amount">${money(item.balance)}</strong><button class="link" type="button" data-edit="${item.id}" aria-label="${esc(item.name)}, düzelt">Düzelt</button></li>`).join('');
  find('total').textContent = profile.debts.length ? `Toplam ${money(balances(profile.debts))}` : 'Henüz borç yazmadın.';
  find('sampleNote').hidden = !sample;
}

function compare(plans) {
  const { rate: dear, size: small } = plans;
  if (!profile.debts.length) return 'Borç ekleyince iki yolu burada karşılaştırırsın.';
  if (dear.endless || small.endless) return 'Bu ödemeyle borçların kapanmıyor, bu yüzden iki yol karşılaştırılamıyor.';
  const less = small.interest - dear.interest;
  const sooner = small.count - dear.count;
  if (less < 1) return 'Senin borçlarında iki yol da aynı sonuca çıkıyor.';
  const first = (plan) => Math.min(...Object.values(plan.ends));
  const earlier = first(dear) - first(small);
  return `Önce en pahalı borcu kapatmak ${money(less)} daha az faiz ödetir${sooner > 0 ? ` ve ${sooner} ay erken bitirir` : ''}.${earlier > 0 ? ` Önce en küçüğünü kapatmak ise ilk borcu ${earlier} ay önce sildirir.` : ''}`;
}

function drawPlan(plans) {
  const plan = plans[order];
  const ready = profile.debts.length > 0 && !plan.endless;
  for (const button of document.querySelectorAll('[data-order]')) button.setAttribute('aria-pressed', String(button.dataset.order === order));
  find('compare').textContent = compare(plans);
  find('ladder').innerHTML = ready ? [...plan.order].sort((a, b) => plan.ends[a] - plan.ends[b]).map((id) => `<li><div><strong>${esc(named(id).name)}</strong><span>${month(plan.ends[id])}</span></div><i style="width:${Math.max(2, plan.ends[id] / plan.count * 100).toFixed(1)}%"></i></li>`).join('') : '';
  const first = plan.months[1]?.payments ?? {};
  find('payments').innerHTML = plan.order.filter((id) => first[id]).map((id) => `<li><div><strong>${esc(named(id).name)}</strong><small>${first[id] > named(id).minPayment + 1 ? `${money(named(id).minPayment)} zorunlu, ${money(first[id] - named(id).minPayment)} ek` : 'yalnız zorunlu ödeme'}</small></div><strong class="amount">${money(first[id])}</strong></li>`).join('');
  find('planParts').hidden = !ready;
  find('months').innerHTML = plan.months.slice(1).map((item, index) => `<tr><td>${month(index + 1)}</td><td class="num">${money(item.paid)}</td><td class="num">${money(item.interest)}</td><td class="num">${money(item.left)}</td></tr>`).join('');
}

function drawLump(now) {
  const lump = Number(find('lump').value) || 0;
  const box = find('lumpText');
  if (!profile.debts.length || lump <= 0) { box.textContent = 'Borçlarını ve eline geçen parayı yaz.'; return; }
  const then = payoff(profile.debts, { order, budget: budget(), lump });
  if (then.endless) { box.textContent = 'Bu para yatınca bile aylık ödemen faizi karşılamıyor. Ek ödemeyi artırman gerekir.'; return; }
  const target = named(now.order[0]).name;
  const where = then.count === 0 ? `Bütün borcunu bugün kapatır${then.change >= 1 ? `, ${money(then.change)} de artar` : ''}.` : `Önce ${target} için kullanılır. Son ödemen ${month(then.count)} olur.`;
  box.textContent = now.endless ? where : `${where} ${money(now.interest - then.interest)} daha az faiz ödersin${now.count > then.count ? `, ${now.count - then.count} ay erken kurtulursun` : ''}.`;
}

function drawLoan() {
  const { amount, installment, term, purpose } = Object.fromEntries(new FormData(find('loan')));
  const offer = { amount: Number(amount), installment: Number(installment), term: Number(term), order, budget: budget() };
  const ready = offer.amount > 0 && offer.installment > 0 && offer.term > 0;
  find('loanFigures').hidden = !ready;
  if (!ready) { find('loanText').textContent = 'Bankanın teklifindeki üç sayıyı yaz.'; return; }
  const repaid = offer.installment * offer.term;
  if (repaid < offer.amount) { find('loanFigures').hidden = true; find('loanText').textContent = 'Taksitlerin toplamı kredi tutarından az çıkıyor. Sayıları teklifle karşılaştır.'; return; }
  const free = profile.monthlyNetIncome - profile.monthlyFixedExpenses - budget();
  if (purpose === 'other') {
    const left = free - offer.installment;
    find('loanFigures').innerHTML = figures([['Geri ödeyeceğin', money(repaid)], ['Kredinin maliyeti', money(repaid - offer.amount)], ['Taksitten sonra kalan', money(left)], ['Gelirinden borca giden', profile.monthlyNetIncome ? rate(Math.round((budget() + offer.installment) / profile.monthlyNetIncome * 100)) : 'Gelir yaz']]);
    find('loanText').textContent = left < 0 ? `Bu taksit bütçene sığmıyor: ayda ${money(-left)} açık verirsin.` : `Bu taksit bütçene sığıyor, ayda ${money(left)} kalıyor.`;
    return;
  }
  if (!profile.debts.length) { find('loanFigures').hidden = true; find('loanText').textContent = 'Kapatılacak borç yok. Önce borçlarını yaz.'; return; }
  const result = withLoan(profile.debts, offer);
  find('loanFigures').innerHTML = figures([['Kredinin maliyeti', money(result.cost)], ['Şimdiki planının faizi', result.now.endless ? 'Bitmiyor' : money(result.now.interest)], ['Zorunlu ödemen, bugün', money(result.minimumNow)], ['Zorunlu ödemen, krediyle', money(result.minimumThen)]]);
  const rest = result.uncovered >= 1 ? ` Kredi bütün borcunu kapatmıyor, ${money(result.uncovered)} kalıyor.` : '';
  if (result.rest.endless) find('loanText').textContent = `Taksitten sonra kalan borçlarına ayıracak para yetmiyor.${rest}`;
  else if (result.now.endless) find('loanText').textContent = `Şimdiki ödemenle borcun bitmiyor, krediyle bitiyor.${rest}`;
  else find('loanText').textContent = `${result.saved >= 0 ? `Bu teklif ${money(result.saved)} daha ucuza geliyor.` : `Bu teklif ${money(-result.saved)} daha pahalıya geliyor.`}${rest}`;
}

let plans;
function draw() {
  plans = { rate: payoff(profile.debts, { order: 'rate', budget: budget() }), size: payoff(profile.debts, { order: 'size', budget: budget() }) };
  drawAnswer(plans[order]);
  drawBudget();
  drawDebts();
  drawPlan(plans);
  drawLump(plans[order]);
  drawLoan();
}

const FIELDS = ['monthlyNetIncome', 'monthlyFixedExpenses', 'emergencyFund', 'extraPayment'];
const fillForm = () => { for (const name of FIELDS) find('money').elements[name].value = profile[name]; };
find('money').addEventListener('input', (event) => { profile[event.target.name] = Math.max(0, Number(event.target.value) || 0); draw(); });
find('at').addEventListener('input', (event) => { at = Number(event.target.value); drawMonth(plans[order]); });
find('stairs').addEventListener('pointermove', (event) => {
  const box = find('stairs').getBoundingClientRect();
  at = Math.min(plans[order].count, Math.max(0, Math.round((event.clientX - box.left) / box.width * plans[order].count)));
  find('at').value = at;
  drawMonth(plans[order]);
});
document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-order]');
  if (button) { order = button.dataset.order; draw(); }
});
find('lump').addEventListener('input', () => drawLump(plans[order]));
find('loan').addEventListener('input', drawLoan);
for (const id of ['money', 'loan', 'lumpForm']) find(id).addEventListener('submit', (event) => event.preventDefault());

const dialog = find('debtDialog');
const form = find('debtForm');
let editing = null;
function openDebt(item) {
  editing = item ?? null;
  form.reset();
  for (const [name, value] of Object.entries(item ?? {})) if (form.elements[name]) form.elements[name].value = value;
  find('debtTitle').textContent = item ? 'Borcu düzelt' : 'Borç ekle';
  find('remove').hidden = !item;
  dialog.showModal();
}
find('add').addEventListener('click', () => openDebt());
find('debtList').addEventListener('click', (event) => {
  const button = event.target.closest('[data-edit]');
  if (button) openDebt(named(button.dataset.edit));
});
form.addEventListener('submit', () => {
  const { name, type, balance, minPayment, interestRateMonthly } = Object.fromEntries(new FormData(form));
  const next = debt(name.trim(), type, Number(balance), Number(minPayment), Number(interestRateMonthly));
  if (editing) Object.assign(editing, next, { id: editing.id }); else profile.debts.push(next);
  draw();
});
find('cancel').addEventListener('click', () => dialog.close());
find('remove').addEventListener('click', () => {
  profile.debts = profile.debts.filter((item) => item !== editing);
  dialog.close();
  draw();
  say('Borç silindi.');
});
find('clear').addEventListener('click', () => {
  profile = { monthlyNetIncome: 0, monthlyFixedExpenses: 0, emergencyFund: 0, extraPayment: 0, debts: [] };
  sample = false;
  fillForm();
  draw();
  find('money').elements.monthlyNetIncome.focus();
});

find('save').addEventListener('click', () => {
  const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([JSON.stringify(profile, null, 2)], { type: 'application/json' })), download: `11payoffs-${new Date().toLocaleDateString('sv')}.json` });
  link.click();
  URL.revokeObjectURL(link.href);
});
find('file').addEventListener('change', async (event) => {
  const [file] = event.target.files;
  event.target.value = '';
  if (!file) return;
  try { profile = readProfile(await file.text()); } catch { say('Bu dosya 11Payoffs dosyası değil ya da bozuk.'); return; }
  sample = false;
  fillForm();
  draw();
  say('Dosya açıldı.');
});
find('open').addEventListener('click', () => find('file').click());

fillForm();
draw();
