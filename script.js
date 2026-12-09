const $ = (s) => document.querySelector(s);
const depot = [14.6515, 121.0493];
const members = [
  [
    'Zachary C. Dumadapat',
    'UP Town Center, Katipunan Ave., Brgy. Loyola Heights, 1108',
    [14.6495, 121.0745],
  ],
  [
    'Carlos Miguel P. Ernacio',
    'Eastwood City Mall, Eastwood Ave., Brgy. Bagumbayan, 1110',
    [14.6086, 121.0802],
  ],
  [
    'Cris Albert A. Jimenez',
    'Trinoma Mall, North Ave. cor. EDSA, Brgy. Bagong Pag-asa, 1105',
    [14.6537, 121.0334],
  ],
  [
    'Jedidiah Jubal V. Tio',
    'Gateway Mall, Gen. Roxas Ave., Brgy. Socorro (Cubao), 1109',
    [14.6208, 121.053],
  ],
  [
    'Mary Margarette Viray',
    'SM City Fairview, Quirino Hwy., Brgy. Greater Lagro, 1118',
    [14.7338, 121.0577],
  ],
  [
    'Ruben C. Manalansan',
    'Quezon City Hall, Elliptical Rd., Brgy. Central, 1100',
    [14.651, 121.0495],
  ],
  [
    'Jedi A. Dela Cruz',
    'Philippine Heart Center, East Ave., Brgy. Pinyahan, 1100',
    [14.6445, 121.0457],
  ],
  [
    'Angela M. Panganiban',
    'Capitol Medical Center, Quezon Ave., Brgy. Sacred Heart, 1103',
    [14.633, 121.0225],
  ],
  [
    'Sarah N. Nabati',
    'Maginhawa St., Brgy. Teachers Village East, 1101',
    [14.653, 121.057],
  ],
];
let importOrder = [4, 7, 1, 5, 0, 8, 2, 6, 3];
function hav(a, b) {
  const R = 6371,
    r = (x) => (x * Math.PI) / 180,
    dl = r(b[0] - a[0]),
    dn = r(b[1] - a[1]);
  const h =
    Math.sin(dl / 2) ** 2 +
    Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(dn / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
function nn(list) {
  let left = (list || importOrder).slice(),
    cur = depot,
    o = [];
  while (left.length) {
    let bi = 0,
      bd = 1e9;
    left.forEach((i, k) => {
      const d = hav(cur, members[i][2]);
      if (d < bd) {
        bd = d;
        bi = k;
      }
    });
    const i = left.splice(bi, 1)[0];
    o.push(i);
    cur = members[i][2];
  }
  return o;
}
let optOrder = nn();
function stats(o) {
  if (!o.length) return { km: '0.0', t: '0 h 00 min' };
  let d = hav(depot, members[o[0]][2]);
  for (let k = 1; k < o.length; k++)
    d += hav(members[o[k - 1]][2], members[o[k]][2]);
  d += hav(members[o[o.length - 1]][2], depot);
  d *= 1.35;
  const min = Math.round((d / 22) * 60 + o.length * 6);
  return {
    km: d.toFixed(1),
    t:
      Math.floor(min / 60) + ' h ' + String(min % 60).padStart(2, '0') + ' min',
  };
}
let routeState = { optimized: false, assigned: null };
let curDriver = null,
  drvIdx = 0,
  drvDone = [],
  role = 'disp',
  page = 'dash';
const routes = [
  ['R-01', 'Jedidiah R. Mendoza', 24, 70, 'In progress'],
  ['R-02', 'Carlos Oishi', 22, 40, 'In progress'],
  ['R-03', 'Nova Crackers', 25, 100, 'Completed'],
  ['R-04', 'Farerx Delivery Rider1', 20, 0, 'Not started'],
];

function toast(t) {
  const e = $('#toast');
  e.textContent = t;
  e.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => e.classList.remove('show'), 2200);
}
function pickRole(r) {
  role = r;
  $('#pw').value = r == 'disp' ? 'password' : '';
  $('#r-disp').classList.toggle('on', r == 'disp');
  $('#r-drv').classList.toggle('on', r == 'drv');
  $('#em').value = r == 'disp' ? 'dispatcher@farerx.example' : '';
  $('#em').placeholder = 'Driver username';
  $('#pw').placeholder = 'Driver password';
}
function doLogin() {
  if (role == 'drv') {
    const u = $('#em').value.trim().toLowerCase(),
      p = $('#pw').value;
    const d = drivers.find((x) => x.user.toLowerCase() == u && x.pass == p);
    if (!d) {
      toast('Invalid driver username or password');
      return;
    }
    curDriver = d;
    drvIdx = 0;
    drvDone = [];
    drvPhoto = null;
  }
  $('#login').classList.add('hidden');
  if (role == 'disp') {
    $('#app').classList.remove('hidden');
    go('dash');
  } else {
    $('#driver').classList.remove('hidden');
    renderDriver();
  }
}
function logout() {
  ['#app', '#driver'].forEach((s) => $(s).classList.add('hidden'));
  $('#login').classList.remove('hidden');
}
const nav = [
  ['dash', 'Dashboard'],
  ['members', 'Members'],
  ['day', 'Delivery Day'],
  ['planner', 'Route Planner'],
  ['fleet', 'Drivers'],
  ['reports', 'Reports'],
];
function go(p) {
  page = p;
  $('#side').innerHTML = nav
    .map(
      (n) =>
        `<div class="${n[0] == p ? 'on' : ''}" onclick="go('${n[0]}')">${n[1]}</div>`,
    )
    .join('');
  $('#ttl').textContent = {
    dash: 'Dispatcher Dashboard',
    members: 'Members',
    day: 'Delivery Day',
    planner: 'Route Planner (Delivery Day: Dec 12)',
    fleet: 'Drivers and Vehicles',
    reports: 'Reports',
  }[p];
  $('#main').innerHTML = { dash, members: memb, day, planner, fleet, reports }[
    p
  ]();
  if (p == 'planner') drawMap();
}
function dash() {
  return `<div class="stats">${[
    ['Deliveries today', '123'],
    ['Routes active', '12'],
    ['Completed', '456'],
    ['Failed / Retry', '7'],
  ]
    .map(
      (s) =>
        `<div class="card stat"><div class="l">${s[0]}</div><div class="v">${s[1]}</div></div>`,
    )
    .join('')}</div>
<div class="card"><h3>Today's Routes</h3><table><tr><th>Route</th><th>Driver</th><th>Stops</th><th>Progress</th><th>Status</th></tr>
${routes.map((r) => `<tr class="click" onclick="go('planner')"><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td><span class="bar"><i style="width:${r[3]}%"></i></span>${r[3]}%</td><td><span class="tag ${r[4] == 'Completed' ? 'ok' : r[4] == 'In progress' ? 'prog' : ''}">${r[4]}</span></td></tr>`).join('')}</table>
<div style="text-align:right;margin-top:12px"><button class="btn" onclick="go('planner')">Plan New Routes</button></div></div>`;
}
function memb() {
  return `<div class="card"><div class="row" style="justify-content:space-between;margin-bottom:8px"><h3 style="margin:0">Members</h3><button class="btn" onclick="openAdd()">+ Add Member</button></div>
<table><tr><th>ID</th><th>Name</th><th>Address</th><th>Status</th><th></th></tr>${members.map((m, i) => (importOrder.includes(i) ? `<tr><td>M-${String(i + 1).padStart(4, '0')}</td><td>${m[0]}</td><td>${m[1]}, Quezon City</td><td><span class="tag ok">Active</span></td><td><a style="color:var(--m);cursor:pointer;font-size:12.5px" onclick="showOnMap(${i})">Show on map</a> &nbsp; <a style="color:#b00020;cursor:pointer;font-size:12.5px" onclick="delMember(${i})">Delete</a></td></tr>` : '')).join('')}</table></div>`;
}
function delMember(i) {
  if (
    !confirm(
      'Delete ' +
        members[i][0] +
        '? This removes the member and their stop from the map, planner and delivery list.',
    )
  )
    return;
  importOrder = importOrder.filter((x) => x !== i);
  optOrder = optOrder.filter((x) => x !== i);
  Object.values(plan).forEach((p) => {
    p.order = p.order.filter((x) => x !== i);
    if (p.assigned) p.assigned = p.assigned.filter((x) => x !== i);
    p.opt = false;
    p.orig = null;
  });
  if (focusIdx === i) focusIdx = null;
  toast(members[i][0] + ' deleted');
  go('members');
}
function day() {
  return `<div class="card"><h3>Delivery Day: Dec 12</h3><div class="banner">Import a CSV or add members to build the day's list. Addresses are validated automatically.</div>
<div class="row" style="margin-bottom:12px"><button class="btn" onclick="toast('Imported '+importOrder.length+' stops, all addresses validated')">Import Delivery List (CSV)</button><button class="btn gray" onclick="go('planner')">Go to Route Planner</button></div>
<table><tr><th>#</th><th>Member</th><th>Address</th><th>Validation</th></tr>${importOrder.map((i, k) => `<tr><td>${k + 1}</td><td>${members[i][0]}</td><td>${members[i][1]}</td><td><span class="tag ok">Validated</span></td></tr>`).join('')}</table></div>`;
}
let lmap = null,
  layer = null;
let plan = {},
  selDrv = null;
function getP(id) {
  if (!plan[id])
    plan[id] = {
      order: id == drivers[0].id ? importOrder.slice() : [],
      opt: false,
      orig: null,
      assigned: null,
    };
  return plan[id];
}
function selD() {
  let d = drivers.find((x) => x.id == selDrv);
  if (!d && drivers.length) {
    d = drivers[0];
    selDrv = d.id;
  }
  return d;
}
function curP() {
  const d = selD();
  return d ? getP(d.id) : null;
}
function planner() {
  const d = selD();
  if (!d)
    return `<div class="card"><h3>Route Planner</h3><div class="banner">No drivers yet. Add a driver under Drivers and Vehicles first.</div></div>`;
  const p = getP(d.id),
    ord = p.order,
    st = stats(ord);
  const avail = importOrder.filter((i) => !ord.includes(i));
  const same = p.assigned && JSON.stringify(p.assigned) == JSON.stringify(ord);
  const tag = same
    ? `<span class="tag ok">Assigned to ${d.name} (${ord.length} stops)</span>`
    : p.assigned
      ? `<span class="tag prog">Unsaved changes. Click Assign to Driver.</span>`
      : `<span class="tag">Not assigned yet</span>`;
  return `<div class="planner"><div class="stops"><h3 style="margin-bottom:4px">Route R-01</h3>
 <label style="font-size:12px">Driver</label><select id="asg" onchange="selDrv=+this.value;planner_refresh()">${drivers.map((x) => `<option value="${x.id}" ${x.id == d.id ? 'selected' : ''}>${x.name} (${x.van})</option>`).join('')}</select>
 <div style="margin:6px 0">${tag}</div>
 <div id="stoplist">${ord.length ? ord.map((i, k) => `<div class="stop"><b>${k + 1}</b><span style="flex:1">${members[i][0]}<br><small>${members[i][1]}</small></span><a title="Remove stop" style="color:#b00020;cursor:pointer;font-size:18px;padding:0 4px" onclick="rmStop(${i})">&times;</a></div>`).join('') : '<div class="small" style="padding:14px 4px">No stops yet. Add members below.</div>'}</div>
 <div class="row" style="margin-top:6px;gap:6px"><select id="addsel" style="flex:1" ${avail.length ? '' : 'disabled'}>${avail.length ? avail.map((i) => `<option value="${i}">${members[i][0]}</option>`).join('') : '<option>All members added</option>'}</select><button class="btn" onclick="addStop()" ${avail.length ? '' : 'disabled'}>Add</button></div>
 <div class="row" style="margin-top:6px;gap:6px"><button class="btn gray" style="flex:1" onclick="addAll()" ${avail.length ? '' : 'disabled'}>Add all</button><button class="btn gray" style="flex:1" onclick="clearStops()" ${ord.length ? '' : 'disabled'}>Clear list</button></div>
 <button class="btn" style="width:100%;margin-top:8px" onclick="optimize()" ${p.opt || ord.length < 2 ? 'disabled' : ''}>Optimize Route</button>
 <button class="btn gray" style="width:100%;margin-top:6px" onclick="resetRoute()" ${p.opt ? '' : 'disabled'}>Reset to Unoptimized</button>
 <button class="btn" style="width:100%;margin-top:6px;background:#2b6a3a" onclick="assign()" ${ord.length ? '' : 'disabled'}>Assign to Driver</button>
 <button class="btn green" style="width:100%;margin-top:6px" onclick="logout();pickRole('drv');toast('Log in with '+'${d.user}')">Open Driver View</button></div>
 <div class="map"><div id="lmap"></div><div class="info" id="mapinfo">${p.opt ? 'Optimized' : 'Unoptimized (list order)'} | ${ord.length} stops | Total: ${st.km} km | Est. time: ${st.t}</div></div></div>`;
}
function addStop() {
  const p = curP(),
    v = +$('#addsel').value;
  if (!importOrder.includes(v) || p.order.includes(v)) return;
  p.order.push(v);
  p.opt = false;
  p.orig = null;
  planner_refresh();
}
function addAll() {
  const p = curP();
  importOrder.forEach((i) => {
    if (!p.order.includes(i)) p.order.push(i);
  });
  p.opt = false;
  p.orig = null;
  planner_refresh();
}
function rmStop(i) {
  const p = curP();
  p.order = p.order.filter((x) => x !== i);
  p.opt = false;
  p.orig = null;
  planner_refresh();
}
function clearStops() {
  const p = curP();
  p.order = [];
  p.opt = false;
  p.orig = null;
  toast('Stop list cleared');
  planner_refresh();
}
function mk(n, cls) {
  return L.divIcon({
    className: '',
    html: `<div class="mk ${cls || ''}">${n}</div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
  });
}
let focusIdx = null;
function drawMap() {
  const pp = curP();
  if (!pp || !$('#lmap')) return;
  const ord = pp.order,
    optimized = pp.opt;
  if (lmap) {
    lmap.remove();
  }
  lmap = L.map('lmap').setView(depot, 12);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap contributors',
  }).addTo(lmap);
  const pts = [depot, ...ord.map((i) => members[i][2]), depot];
  L.polyline(pts, {
    color: optimized ? '#7A1F1F' : '#555',
    weight: optimized ? 5 : 3,
    dashArray: optimized ? null : '8 8',
    opacity: 0.9,
  }).addTo(lmap);
  L.marker(depot, { icon: mk('D', 'dep') })
    .addTo(lmap)
    .bindTooltip('Depot (Quezon Memorial Circle area)');
  ord.forEach((i, k) =>
    L.marker(members[i][2], { icon: mk(k + 1) })
      .addTo(lmap)
      .bindTooltip(members[i][0] + ' - ' + members[i][1]),
  );
  if (ord.length) lmap.fitBounds(L.latLngBounds(pts).pad(0.12));
  if (focusIdx !== null) {
    const m = members[focusIdx];
    lmap.setView(m[2], 15);
    L.popup()
      .setLatLng(m[2])
      .setContent('<b>' + m[0] + '</b><br>' + m[1] + ', Quezon City')
      .openOn(lmap);
    focusIdx = null;
  }
}
function showOnMap(i) {
  focusIdx = i;
  go('planner');
}
function optimize() {
  const p = curP();
  if (p.order.length < 2) return;
  const u = stats(p.order);
  p.orig = p.order.slice();
  p.order = nn(p.order);
  p.opt = true;
  const o = stats(p.order);
  toast('Optimized: ' + o.km + ' km (was ' + u.km + ' km), ' + o.t);
  planner_refresh();
}
function resetRoute() {
  const p = curP();
  if (p.orig) p.order = p.orig.slice();
  p.opt = false;
  p.orig = null;
  toast('Reset to unoptimized order');
  planner_refresh();
}
function planner_refresh() {
  $('#main').innerHTML = planner();
  drawMap();
}
function assign() {
  const d = selD(),
    p = curP();
  if (!d || !p.order.length) {
    toast('Add stops first');
    return;
  }
  p.assigned = p.order.slice();
  toast(
    'Route assigned to ' +
      d.name +
      ' (' +
      p.order.length +
      ' stops). Log in as ' +
      d.user +
      ' to see it.',
  );
  planner_refresh();
}
let drivers = [
  {
    id: 1,
    name: 'Jedidiah R. Mendoza',
    user: 'jedidiah.mendoza',
    pass: 'demo-jedidiah1',
    van: 'VAN-001',
  },
  {
    id: 2,
    name: 'Carlos Oishi',
    user: 'carlos.oishi',
    pass: 'demo-carlos2',
    van: 'VAN-002',
  },
  {
    id: 3,
    name: 'Nova Crackers',
    user: 'nova.crackers',
    pass: 'demo-nova3',
    van: 'VAN-003',
  },
  {
    id: 4,
    name: 'Farerx Delivery Rider1',
    user: 'farerx.rider1',
    pass: 'demo-farerx4',
    van: 'VAN-004',
  },
];
let nextDid = 5,
  drvForm = null;
function drvStatus(d) {
  const p = plan[d.id];
  return p && p.assigned && p.assigned.length
    ? `<span class="tag prog">Route R-01 (${p.assigned.length} stops)</span>`
    : '<span class="tag ok">Available</span>';
}
function drvFormHtml() {
  if (drvForm === null) return '';
  const d =
    drvForm == -1
      ? { name: '', user: '', pass: '', van: 'VAN-001' }
      : drivers.find((x) => x.id == drvForm);
  return `<div class="card" style="background:#faf4f4;margin-bottom:10px"><h3>${drvForm == -1 ? 'Add Driver' : 'Edit Driver'}</h3><div class="row"><div style="flex:1;min-width:160px"><label>Full name</label><input id="dn" value="${d.name}"></div><div style="flex:1;min-width:160px"><label>Vehicle</label><select id="dv">${['VAN-001', 'VAN-002', 'VAN-003', 'VAN-004'].map((v) => `<option ${v == d.van ? 'selected' : ''}>${v}</option>`).join('')}</select></div></div>
 <div class="row"><div style="flex:1;min-width:160px"><label>Username</label><input id="du" value="${d.user}"></div><div style="flex:1;min-width:160px"><label>Password (demo only)</label><input id="dp" value="${d.pass}"></div></div>
 <div class="row" style="margin-top:8px"><button class="btn" onclick="saveDriver()">Save Driver</button><button class="btn gray" onclick="drvForm=null;go('fleet')">Cancel</button></div></div>`;
}
function saveDriver() {
  const n = $('#dn').value.trim(),
    u = $('#du').value.trim(),
    p = $('#dp').value.trim(),
    v = $('#dv').value;
  if (!n || !u || !p) {
    toast('Name, username and password are required');
    return;
  }
  if (
    drivers.some(
      (x) => x.user.toLowerCase() == u.toLowerCase() && x.id != drvForm,
    )
  ) {
    toast('Username already taken');
    return;
  }
  if (drvForm == -1) {
    drivers.push({ id: nextDid++, name: n, user: u, pass: p, van: v });
    toast(n + ' added');
  } else {
    const d = drivers.find((x) => x.id == drvForm);
    Object.assign(d, { name: n, user: u, pass: p, van: v });
    toast('Driver updated');
  }
  drvForm = null;
  go('fleet');
}
function editDriver(id) {
  drvForm = id;
  go('fleet');
}
function delDriver(id) {
  const d = drivers.find((x) => x.id == id);
  if (!confirm('Delete driver ' + d.name + '? Their login will stop working.'))
    return;
  drivers = drivers.filter((x) => x.id != id);
  delete plan[id];
  if (selDrv == id) selDrv = null;
  toast(d.name + ' deleted');
  go('fleet');
}
function fleet() {
  return `<div class="card"><div class="row" style="justify-content:space-between;margin-bottom:8px"><h3 style="margin:0">Drivers</h3><button class="btn" onclick="drvForm=-1;go('fleet')">+ Add Driver</button></div>${drvFormHtml()}
<table><tr><th>Name</th><th>Vehicle</th><th>Username</th><th>Password</th><th>Status</th><th></th></tr>${drivers.map((d) => `<tr><td>${d.name}</td><td>${d.van}</td><td><code>${d.user}</code></td><td><code>${d.pass}</code></td><td>${drvStatus(d)}</td><td><a style="color:var(--m);cursor:pointer;font-size:12.5px" onclick="editDriver(${d.id})">Edit</a> &nbsp; <a style="color:#b00020;cursor:pointer;font-size:12.5px" onclick="delDriver(${d.id})">Delete</a></td></tr>`).join('')}</table>
<div class="small" style="margin-top:8px">Demo credentials only (not real accounts). Drivers sign in on the login page with their username and password and see only the route assigned to them.</div></div>
<div class="row" style="align-items:flex-start;margin-top:12px">
<div class="card" style="flex:1;min-width:260px"><h3>Vehicles</h3><table><tr><th>Plate</th><th>Capacity</th><th>Status</th></tr><tr><td>VAN-001</td><td>60 boxes</td><td><span class="tag prog">In use</span></td></tr><tr><td>VAN-002</td><td>60 boxes</td><td><span class="tag prog">In use</span></td></tr><tr><td>VAN-003</td><td>50 boxes</td><td><span class="tag ok">Returned</span></td></tr><tr><td>VAN-004</td><td>50 boxes</td><td><span class="tag">Available</span></td></tr></table></div></div>`;
}
function reports() {
  return `<div class="card"><h3>Reports</h3><div class="stats"><div class="card stat"><div class="l">Completion rate</div><div class="v">94%</div></div><div class="card stat"><div class="l">Avg. distance / route</div><div class="v">36 km</div></div><div class="card stat"><div class="l">Avg. time / route</div><div class="v">3.0 h</div></div><div class="card stat"><div class="l">Failed deliveries</div><div class="v">6</div></div></div>
<div class="row"><button class="btn" onclick="toast('Report exported as PDF')">Export PDF</button><button class="btn gray" onclick="toast('Report exported as CSV')">Export CSV</button></div></div>`;
}

/* add member */
let amap = null,
  amark = null,
  apos = null;
const QCB = { la: [14.58, 14.79], lo: [120.97, 121.16] };
function inQC(p) {
  return (
    p[0] >= QCB.la[0] &&
    p[0] <= QCB.la[1] &&
    p[1] >= QCB.lo[0] &&
    p[1] <= QCB.lo[1]
  );
}
function setPin(p) {
  apos = p;
  if (!amark) {
    amark = L.marker(p, { draggable: true, icon: mk('+') }).addTo(amap);
    amark.on('dragend', () => {
      const q = amark.getLatLng();
      apos = [q.lat, q.lng];
      $('#asave').disabled = false;
    });
  } else amark.setLatLng(p);
  amap.setView(p, 16);
  $('#asave').disabled = false;
}
function openAdd() {
  $('#addm').classList.remove('hidden');
  ['an', 'ac', 'as', 'ab'].forEach((i) => ($('#' + i).value = ''));
  apos = null;
  amark = null;
  $('#asave').disabled = true;
  $('#amsg').textContent =
    'Enter the address, then click Find on map. You can also click the map or drag the pin to adjust the location.';
  if (amap) {
    amap.remove();
  }
  amap = L.map('amap').setView(depot, 12);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
  }).addTo(amap);
  amap.on('click', (e) => {
    setPin([e.latlng.lat, e.latlng.lng]);
    $('#amsg').textContent = 'Location set from the map.';
  });
  setTimeout(() => amap.invalidateSize(), 50);
}
function closeAdd() {
  $('#addm').classList.add('hidden');
}
async function geo(q, bounded) {
  const u =
    'https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=ph&q=' +
    encodeURIComponent(q) +
    (bounded ? '&viewbox=120.97,14.79,121.16,14.58&bounded=1' : '');
  const r = await fetch(u, { headers: { Accept: 'application/json' } });
  const j = await r.json();
  return j.length ? [parseFloat(j[0].lat), parseFloat(j[0].lon)] : null;
}
async function findAddr() {
  const st = $('#as').value.trim(),
    br = $('#ab').value.trim();
  if (!st) {
    $('#amsg').textContent = 'Please enter a street address.';
    return;
  }
  $('#amsg').textContent = 'Searching...';
  try {
    let p = null;
    const tries = [
      [
        st + (br ? ', ' + br : '') + ', Quezon City, Metro Manila, Philippines',
        true,
      ],
      [st + ', Quezon City, Philippines', true],
      [(br ? br + ', ' : '') + 'Quezon City, Metro Manila, Philippines', true],
    ];
    let which = 0;
    for (const [q, b] of tries) {
      p = await geo(q, b);
      if (p && inQC(p)) break;
      p = null;
      which++;
    }
    if (p) {
      setPin(p);
      $('#amsg').textContent =
        which == 0
          ? 'Address found. Drag the pin to fine-tune if needed.'
          : 'Exact address not found. Placed near the barangay/street. Drag the pin or click the map to adjust.';
    } else
      $('#amsg').textContent =
        'Address not found. Click the map to place the pin manually.';
  } catch (e) {
    $('#amsg').textContent =
      'Could not reach the address search. Click the map to place the pin manually.';
  }
}
function saveMember() {
  const n = $('#an').value.trim(),
    st = $('#as').value.trim(),
    br = $('#ab').value.trim();
  if (!n || !st) {
    $('#amsg').textContent = 'Name and street address are required.';
    return;
  }
  if (!apos) return;
  members.push([n, st + (br ? ', Brgy. ' + br : ''), apos]);
  const i = members.length - 1;
  importOrder.push(i);
  optOrder = nn();
  closeAdd();
  toast(n + ' added and placed on the map');
  focusIdx = i;
  go('planner');
}
/* driver */
let drvPhoto = null;
function curOrder() {
  const p = curDriver && plan[curDriver.id];
  return p && p.assigned
    ? p.assigned.filter((i) => importOrder.includes(i))
    : [];
}
function renderDriver() {
  const o = curOrder();
  const tot = o.length;
  const b = $('#dbody');
  if (!tot) {
    b.innerHTML = `<div style="text-align:center;padding:30px 0"><h3>Hi, ${curDriver ? curDriver.name : 'Driver'}</h3><div class="small">No route assigned to you yet.<br>Ask the dispatcher to assign you a route.</div><button class="btn gray" onclick="renderDriver()">Refresh</button></div>`;
    return;
  }
  if (drvIdx >= tot) {
    b.innerHTML = `<div style="text-align:center;padding:30px 0"><div style="font-size:46px">&#10003;</div><h3>Route complete</h3><div class="small">${drvDone.length} of ${tot} delivered</div><button class="btn gray" onclick="drvIdx=0;drvDone=[];drvPhoto=null;renderDriver()">Restart route</button></div>`;
    return;
  }
  const m = members[o[drvIdx]];
  const eta =
    [
      '10:05',
      '10:15',
      '10:25',
      '10:40',
      '10:55',
      '11:10',
      '11:20',
      '11:35',
      '11:50',
      '12:05',
      '12:20',
      '12:35',
    ][drvIdx] || '12:50';
  b.innerHTML = `<div class="small" style="margin-bottom:4px">${curDriver ? curDriver.name : ''} | Route R-01</div><b>Next stop ${drvIdx + 1} of ${tot}</b>
 <div class="card" style="margin-top:8px"><b style="color:var(--m);font-size:16px">${m[0]}</b><div style="margin:8px 0;font-size:13px">${m[1]}, Quezon City</div><div class="small">ETA ${eta} AM &nbsp;|&nbsp; ${(1.2 + drvIdx * 0.4).toFixed(1)} km</div>
 <div class="two"><button class="btn" onclick="toast('Opening navigation')">Navigate</button><button class="btn gray" onclick="toast('Calling member')">Call Member</button></div></div>
 <div class="mini" id="dmap"></div>
 ${drvPhoto ? `<div style="display:flex;gap:10px;align-items:center;margin-top:6px"><img src="${drvPhoto}" style="width:64px;height:64px;object-fit:cover;border-radius:8px;border:1.5px solid var(--d)"><div class="small"><b style="color:var(--ok)">Proof photo attached</b><br><a style="color:var(--m);cursor:pointer" onclick="document.getElementById('pf').click()">Replace photo</a></div></div>` : `<div class="small" style="margin-top:6px">Attach a proof photo to mark this stop as delivered.</div>`}
 <input id="pf" type="file" accept="image/*" capture="environment" class="hidden" onchange="setPhoto(this)">
 <button class="btn gray" onclick="document.getElementById('pf').click()">${drvPhoto ? 'Replace Proof Photo' : 'Attach Proof Photo'}</button>
 <button class="btn green" onclick="deliver(true)" ${drvPhoto ? '' : 'disabled'}>Mark as Delivered</button>
 <button class="btn red" onclick="deliver(false)">Report Problem</button>`;
  drawDmap();
}
function setPhoto(inp) {
  const f = inp.files && inp.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    drvPhoto = r.result;
    renderDriver();
    toast('Photo attached');
  };
  r.readAsDataURL(f);
}
let dm = null;
function drawDmap() {
  const o = curOrder();
  if (dm) {
    dm.remove();
  }
  dm = L.map('dmap', { zoomControl: false, attributionControl: false }).setView(
    depot,
    12,
  );
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(dm);
  const pts = [depot, ...o.map((i) => members[i][2])];
  L.polyline(pts, { color: '#7A1F1F', weight: 4 }).addTo(dm);
  o.forEach((i, k) =>
    L.marker(members[i][2], {
      icon: mk(k + 1, k < drvIdx ? 'done' : k == drvIdx ? 'now' : ''),
    }).addTo(dm),
  );
  dm.fitBounds(L.latLngBounds(pts).pad(0.1));
}
function deliver(ok) {
  if (ok && !drvPhoto) {
    toast('Attach a proof photo first');
    return;
  }
  if (ok) drvDone.push(drvIdx);
  drvPhoto = null;
  toast(ok ? 'Marked delivered' : 'Problem reported, stop skipped');
  drvIdx++;
  renderDriver();
}
