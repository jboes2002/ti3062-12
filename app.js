const STORAGE_KEY = 'ti3062_12_proyecto_data_v1';
let proyectoData = null;

// Navegación por pestañas
document.querySelectorAll('#navTabs button').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#navTabs button').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
  });
});

async function init() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      proyectoData = JSON.parse(saved);
      renderAll();
      return;
    } catch (e) { console.error(e); }
  }
  await recargarDesdeRepo(true);
}

async function recargarDesdeRepo(silent = false) {
  try {
    const res = await fetch('./data/proyecto-12.json?t=' + Date.now());
    if (!res.ok) throw new Error('No se pudo cargar proyecto-12.json');
    proyectoData = await res.json();
    saveData();
    renderAll();
    if (!silent) alert('Datos base restaurados desde /data/proyecto-12.json');
  } catch (err) {
    alert('Si abriste index.html directamente desde el explorador sin servidor web, usa el botón "Importar JSON" y selecciona data/proyecto-12.json.');
  }
}

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(proyectoData));
    document.getElementById('saveStatus').textContent =
      'Estado: Guardado automáticamente (' + new Date().toLocaleTimeString() + ')';
  } catch (e) {
    alert('Límite de almacenamiento alcanzado. Reduce el tamaño de alguna imagen.');
  }
  renderKPIs();
}

function updateNested(path, value) {
  const keys = path.split('.');
  let obj = proyectoData;
  for (let i = 0; i < keys.length - 1; i++) obj = obj[keys[i]];
  obj[keys[keys.length - 1]] = value;
  saveData();
}

function updateField(field, value) {
  proyectoData[field] = value;
  saveData();
}

function updateArrayItem(arrName, idx, key, value) {
  proyectoData[arrName][idx][key] = value;
  saveData();
}

function eliminarItem(arrName, idx) {
  proyectoData[arrName].splice(idx, 1);
  saveData();
  renderAll();
}

function agregarItem(arrName) {
  const templates = {
    hitos: { id: 'H' + (proyectoData.hitos.length + 1), nombre: 'Nuevo Hito', fecha: '2026-12-10', estado: 'Completado' },
    tareas: { id: 'T' + (proyectoData.tareas.length + 1), hito: 'H1', nombre: 'Nueva tarea técnica', responsable: 'admin12', rol: 'administración', inicio: '2026-12-08', termino: '2026-12-09', dependencia: '-', estado: 'Completada' },
    requerimientos: { id: 'RF-0' + (proyectoData.requerimientos.length + 1), tipo: 'Funcional', descripcion: 'Descripción del requerimiento', controlNist: 'AC-6' },
    proveedoresCloud: { proveedor: 'Nuevo Proveedor', servicioEquivalente: 'VM + DB', seguridad: 'SG + IAM', disponibilidad: '99.9%', costoMensual: '$XX USD (Calculadora oficial)', beneficios: 'Escalabilidad', limitaciones: 'Curva de aprendizaje', riesgos: 'Vendor lock-in' },
    componentesAcceso: { componente: 'Nuevo componente', usuariosRoles: 'admin12 / app_ti3062_12', controlAcceso: 'Mínimo privilegio', rolProtector: 'Evita escalada de privilegios' },
    controlesNist: { codigo: 'AC-2', nombre: 'Gestión de Cuentas', riesgoMitigado: 'Acceso no autorizado', puntoAplicacion: 'web-12 y bd-12', capa: 'Identidad', requerimiento: 'RF-02', impacto: 'Trazabilidad total' },
    bitacora: { fecha: '2026-12-09', responsable: 'admin12', titulo: 'Nueva evidencia técnica', referencia: 'T10 / SC-7', descripcion: 'Descripción de la configuración y comando aplicado.', imagen: '' },
    pruebas: { id: 'P' + (proyectoData.pruebas.length + 1), objetivo: 'Validar control', comando: 'comando ejecutado', esperado: 'Resultado esperado', obtenido: 'Resultado obtenido', estado: 'Aprobada', interpretacion: 'Control verificado', controlNist: 'SC-7', imagen: '' },
    hallazgos: { id: 'HALL-0' + (proyectoData.hallazgos.length + 1), tipo: 'comportamiento esperado', descripcion: 'Detalle del hallazgo', riesgoImpacto: 'Bajo', reqAsociado: 'RNF-01', controlNist: 'AU-2' },
    riesgosResiduales: { id: 'RR-0' + (proyectoData.riesgosResiduales.length + 1), riesgo: 'Descripción del riesgo residual', nivel: 'Medio', impactoContinuidad: 'Impacto operativo', mitigacion: 'Control compensatorio' },
    accionesMejora: { id: 'AM-0' + (proyectoData.accionesMejora.length + 1), accion: 'Acción de mejora propuesta', controlNist: 'SI-4', pilarGobTI: 'Monitoreo', evidenciaImpacto: 'Reducción de superficie de ataque' }
  };
  proyectoData[arrName].push(templates[arrName]);
  saveData();
  renderAll();
}

function handleImageUpload(event, arrName, idx) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    const img = new Image();
    img.onload = function() {
      const canvas = document.createElement('canvas');
      const maxW = 900;
      const scale = img.width > maxW ? maxW / img.width : 1;
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const compressed = canvas.toDataURL('image/jpeg', 0.75);
      proyectoData[arrName][idx].imagen = compressed;
      saveData();
      renderAll();
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function renderKPIs() {
  const totalT = proyectoData.tareas.length;
  const compT = proyectoData.tareas.filter(t => t.estado === 'Completada').length;
  const progT = proyectoData.tareas.filter(t => t.estado === 'En progreso').length;
  const pendT = totalT - compT - progT;
  const avance = totalT ? Math.round((compT / totalT) * 100) : 0;

  const totalP = proyectoData.pruebas.length;
  const okP = proyectoData.pruebas.filter(p => p.estado === 'Aprobada').length;
  const failP = totalP - okP;

  document.getElementById('kpiContainer').innerHTML = `
    <div class="kpi"><div class="val">${avance}%</div><div class="lbl">Avance General (${compT}/${totalT} tareas)</div></div>
    <div class="kpi"><div class="val">${compT} / ${progT} / ${pendT}</div><div class="lbl">Comp. / En Progreso / Pend.</div></div>
    <div class="kpi"><div class="val">${proyectoData.controlesNist.length}</div><div class="lbl">Controles NIST SP 800-53</div></div>
    <div class="kpi"><div class="val">${okP} / ${failP}</div><div class="lbl">Pruebas Aprobadas / Fallidas</div></div>
    <div class="kpi"><div class="val">${proyectoData.riesgosResiduales.length}</div><div class="lbl">Riesgos Residuales</div></div>
  `;

  const roles = ['administración', 'desarrollo', 'auditoría'];
  const roleRows = roles.map(r => {
    const rt = proyectoData.tareas.filter(t => t.rol.toLowerCase() === r);
    const rc = rt.filter(t => t.estado === 'Completada').length;
    return `<tr><td><strong>${r.toUpperCase()}</strong></td><td>${rt.length}</td><td>${rc}</td><td>${rt.length - rc}</td></tr>`;
  }).join('');

  document.getElementById('resumenTablas').innerHTML = `
    <table>
      <thead><tr><th>Rol Responsable</th><th>Total Tareas</th><th>Completadas</th><th>Pendientes / En Curso</th></tr></thead>
      <tbody>${roleRows}</tbody>
    </table>
  `;
}

function renderAll() {
  renderKPIs();

  // Portada
  const p = proyectoData.portada;
  document.getElementById('portadaForm').innerHTML = `
    <div><label>Título del Proyecto</label><input value="${esc(p.titulo)}" onchange="updateNested('portada.titulo', this.value)"></div>
    <div><label>Estudiante</label><input value="${esc(p.estudiante)}" onchange="updateNested('portada.estudiante', this.value)"></div>
    <div><label>Número de Lista (NN)</label><input value="${esc(p.numeroLista)}" onchange="updateNested('portada.numeroLista', this.value)"></div>
    <div><label>Docente</label><input value="${esc(p.docente)}" onchange="updateNested('portada.docente', this.value)"></div>
    <div><label>Asignatura / Sede</label><input value="${esc(p.asignatura)}" onchange="updateNested('portada.asignatura', this.value)"></div>
    <div><label>URL Sistema Cloudflare Pages</label><input value="${esc(p.urlSistema)}" onchange="updateNested('portada.urlSistema', this.value)"></div>
    <div><label>URL Repositorio GitHub</label><input value="${esc(p.urlRepositorio)}" onchange="updateNested('portada.urlRepositorio', this.value)"></div>
    <div><label>URL Aplicación AWS (web-12)</label><input value="${esc(p.urlAplicacionAws)}" onchange="updateNested('portada.urlAplicacionAws', this.value)"></div>
  `;

  // Hitos
  document.getElementById('hitosContainer').innerHTML = `<table>
    <thead><tr><th>ID</th><th>Nombre del Hito</th><th>Fecha</th><th>Estado</th><th></th></tr></thead>
    <tbody>${proyectoData.hitos.map((h, i) => `<tr>
      <td><input value="${esc(h.id)}" onchange="updateArrayItem('hitos',${i},'id',this.value)"></td>
      <td><input value="${esc(h.nombre)}" onchange="updateArrayItem('hitos',${i},'nombre',this.value)"></td>
      <td><input type="date" value="${esc(h.fecha)}" onchange="updateArrayItem('hitos',${i},'fecha',this.value)"></td>
      <td><select onchange="updateArrayItem('hitos',${i},'estado',this.value)">
        ${['Completado','En progreso','Pendiente'].map(s => `<option ${h.estado===s?'selected':''}>${s}</option>`).join('')}
      </select></td>
      <td><button class="btn btn-del" onclick="eliminarItem('hitos',${i})">X</button></td>
    </tr>`).join('')}</tbody></table>`;

  // Tareas
  document.getElementById('tareasContainer').innerHTML = `<table>
    <thead><tr><th>ID</th><th>Hito</th><th>Tarea</th><th>Resp.</th><th>Rol</th><th>Inicio</th><th>Término</th><th>Dep.</th><th>Estado</th><th></th></tr></thead>
    <tbody>${proyectoData.tareas.map((t, i) => `<tr>
      <td style="width:60px"><input value="${esc(t.id)}" onchange="updateArrayItem('tareas',${i},'id',this.value)"></td>
      <td style="width:60px"><input value="${esc(t.hito)}" onchange="updateArrayItem('tareas',${i},'hito',this.value)"></td>
      <td><input value="${esc(t.nombre)}" onchange="updateArrayItem('tareas',${i},'nombre',this.value)"></td>
      <td style="width:90px"><input value="${esc(t.responsable)}" onchange="updateArrayItem('tareas',${i},'responsable',this.value)"></td>
      <td style="width:125px"><select onchange="updateArrayItem('tareas',${i},'rol',this.value)">
        ${['administración','desarrollo','auditoría'].map(r => `<option ${t.rol===r?'selected':''}>${r}</option>`).join('')}
      </select></td>
      <td><input type="date" value="${esc(t.inicio)}" onchange="updateArrayItem('tareas',${i},'inicio',this.value)"></td>
      <td><input type="date" value="${esc(t.termino)}" onchange="updateArrayItem('tareas',${i},'termino',this.value)"></td>
      <td style="width:65px"><input value="${esc(t.dependencia)}" onchange="updateArrayItem('tareas',${i},'dependencia',this.value)"></td>
      <td style="width:120px"><select onchange="updateArrayItem('tareas',${i},'estado',this.value)">
        ${['Completada','En progreso','Pendiente'].map(s => `<option ${t.estado===s?'selected':''}>${s}</option>`).join('')}
      </select></td>
      <td><button class="btn btn-del" onclick="eliminarItem('tareas',${i})">X</button></td>
    </tr>`).join('')}</tbody></table>`;

  // Problematica
  const prob = proyectoData.problematica;
  document.getElementById('problematicaForm').innerHTML = `
    <div><label>Contexto Organizacional</label><textarea onchange="updateNested('problematica.contexto',this.value)">${esc(prob.contexto)}</textarea></div>
    <div><label>Actores y Procesos Afectados</label><textarea onchange="updateNested('problematica.actoresProcesos',this.value)">${esc(prob.actoresProcesos)}</textarea></div>
    <div><label>Necesidades Críticas e Impacto</label><textarea onchange="updateNested('problematica.necesidadesImpacto',this.value)">${esc(prob.necesidadesImpacto)}</textarea></div>
    <div><label>Características Clave del Diseño (3 a 5)</label><textarea onchange="updateNested('problematica.caracteristicasClave',this.value)">${esc(prob.caracteristicasClave)}</textarea></div>
    <div style="grid-column:1/-1"><label>Dependencias y Limitaciones Técnicas (AWS Academy / Arquitectura)</label><textarea onchange="updateNested('problematica.dependenciasLimitaciones',this.value)">${esc(prob.dependenciasLimitaciones)}</textarea></div>
  `;

  // Requerimientos
  document.getElementById('requerimientosContainer').innerHTML = `<table>
    <thead><tr><th>ID</th><th>Tipo</th><th>Descripción Técnica</th><th>Control NIST Asociado</th><th></th></tr></thead>
    <tbody>${proyectoData.requerimientos.map((r, i) => `<tr>
      <td style="width:90px"><input value="${esc(r.id)}" onchange="updateArrayItem('requerimientos',${i},'id',this.value)"></td>
      <td style="width:140px"><select onchange="updateArrayItem('requerimientos',${i},'tipo',this.value)">
        ${['Funcional','No Funcional (Seguridad)','No Funcional (Disponibilidad)','No Funcional (Rendimiento)'].map(tp => `<option ${r.tipo===tp?'selected':''}>${tp}</option>`).join('')}
      </select></td>
      <td><input value="${esc(r.descripcion)}" onchange="updateArrayItem('requerimientos',${i},'descripcion',this.value)"></td>
      <td style="width:130px"><input value="${esc(r.controlNist)}" onchange="updateArrayItem('requerimientos',${i},'controlNist',this.value)"></td>
      <td><button class="btn btn-del" onclick="eliminarItem('requerimientos',${i})">X</button></td>
    </tr>`).join('')}</tbody></table>`;

  // Cloud
  document.getElementById('cloudContainer').innerHTML = `<table>
    <thead><tr><th>Proveedor</th><th>Servicio Equivalente</th><th>Seguridad</th><th>Disponibilidad</th><th>Costo Mensual (Fuente)</th><th>Beneficios / Limitaciones / Riesgos</th><th></th></tr></thead>
    <tbody>${proyectoData.proveedoresCloud.map((c, i) => `<tr>
      <td><input value="${esc(c.proveedor)}" onchange="updateArrayItem('proveedoresCloud',${i},'proveedor',this.value)"></td>
      <td><textarea onchange="updateArrayItem('proveedoresCloud',${i},'servicioEquivalente',this.value)">${esc(c.servicioEquivalente)}</textarea></td>
      <td><textarea onchange="updateArrayItem('proveedoresCloud',${i},'seguridad',this.value)">${esc(c.seguridad)}</textarea></td>
      <td><input value="${esc(c.disponibilidad)}" onchange="updateArrayItem('proveedoresCloud',${i},'disponibilidad',this.value)"></td>
      <td><textarea onchange="updateArrayItem('proveedoresCloud',${i},'costoMensual',this.value)">${esc(c.costoMensual)}</textarea></td>
      <td>
        <input placeholder="Beneficios" value="${esc(c.beneficios)}" onchange="updateArrayItem('proveedoresCloud',${i},'beneficios',this.value)" style="margin-bottom:4px">
        <input placeholder="Limitaciones" value="${esc(c.limitaciones)}" onchange="updateArrayItem('proveedoresCloud',${i},'limitaciones',this.value)" style="margin-bottom:4px">
        <input placeholder="Riesgos" value="${esc(c.riesgos)}" onchange="updateArrayItem('proveedoresCloud',${i},'riesgos',this.value)">
      </td>
      <td><button class="btn btn-del" onclick="eliminarItem('proveedoresCloud',${i})">X</button></td>
    </tr>`).join('')}</tbody></table>`;
  document.getElementById('justificacionCloud').value = proyectoData.justificacionCloud;

  // Componentes Acceso y NIST
  document.getElementById('componentesContainer').innerHTML = `<table>
    <thead><tr><th>Componente</th><th>Usuarios / Roles</th><th>Control de Acceso</th><th>Rol Protector</th><th></th></tr></thead>
    <tbody>${proyectoData.componentesAcceso.map((ca, i) => `<tr>
      <td><input value="${esc(ca.componente)}" onchange="updateArrayItem('componentesAcceso',${i},'componente',this.value)"></td>
      <td><input value="${esc(ca.usuariosRoles)}" onchange="updateArrayItem('componentesAcceso',${i},'usuariosRoles',this.value)"></td>
      <td><input value="${esc(ca.controlAcceso)}" onchange="updateArrayItem('componentesAcceso',${i},'controlAcceso',this.value)"></td>
      <td><input value="${esc(ca.rolProtector)}" onchange="updateArrayItem('componentesAcceso',${i},'rolProtector',this.value)"></td>
      <td><button class="btn btn-del" onclick="eliminarItem('componentesAcceso',${i})">X</button></td>
    </tr>`).join('')}</tbody></table>`;

  document.getElementById('nistContainer').innerHTML = `<table>
    <thead><tr><th>Código</th><th>Control NIST</th><th>Riesgo Mitigado</th><th>Punto Aplicación</th><th>Capa</th><th>Req.</th><th>Impacto</th><th></th></tr></thead>
    <tbody>${proyectoData.controlesNist.map((n, i) => `<tr>
      <td style="width:85px"><input value="${esc(n.codigo)}" onchange="updateArrayItem('controlesNist',${i},'codigo',this.value)"></td>
      <td><input value="${esc(n.nombre)}" onchange="updateArrayItem('controlesNist',${i},'nombre',this.value)"></td>
      <td><textarea onchange="updateArrayItem('controlesNist',${i},'riesgoMitigado',this.value)">${esc(n.riesgoMitigado)}</textarea></td>
      <td><input value="${esc(n.puntoAplicacion)}" onchange="updateArrayItem('controlesNist',${i},'puntoAplicacion',this.value)"></td>
      <td style="width:110px"><select onchange="updateArrayItem('controlesNist',${i},'capa',this.value)">
        ${['Identidad','Red','Aplicación','Proveedor'].map(cp => `<option ${n.capa===cp?'selected':''}>${cp}</option>`).join('')}
      </select></td>
      <td style="width:85px"><input value="${esc(n.requerimiento)}" onchange="updateArrayItem('controlesNist',${i},'requerimiento',this.value)"></td>
      <td><input value="${esc(n.impacto)}" onchange="updateArrayItem('controlesNist',${i},'impacto',this.value)"></td>
      <td><button class="btn btn-del" onclick="eliminarItem('controlesNist',${i})">X</button></td>
    </tr>`).join('')}</tbody></table>`;

  // Implementación y Bitácora
  const imp = proyectoData.implementacion;
  document.getElementById('implResumenForm').innerHTML = `
    <div><label>Topología VPC y Subredes</label><textarea onchange="updateNested('implementacion.topologia',this.value)">${esc(imp.topologia)}</textarea></div>
    <div><label>Reglas de Security Groups y UFW</label><textarea onchange="updateNested('implementacion.securityGroups',this.value)">${esc(imp.securityGroups)}</textarea></div>
    <div><label>Endurecimiento SO (Usuarios, SSH, MFA, Auditd)</label><textarea onchange="updateNested('implementacion.endurecimiento',this.value)">${esc(imp.endurecimiento)}</textarea></div>
    <div><label>Disponibilidad, Cifrado LUKS, Respaldos y Snapshots</label><textarea onchange="updateNested('implementacion.disponibilidadRespaldo',this.value)">${esc(imp.disponibilidadRespaldo)}</textarea></div>
  `;

  document.getElementById('bitacoraContainer').innerHTML = `<div class="ev-grid">${proyectoData.bitacora.map((b, i) => `
    <div class="ev-card">
      <div style="display:flex;justify-content:space-between;gap:6px;margin-bottom:6px">
        <input type="date" value="${esc(b.fecha)}" onchange="updateArrayItem('bitacora',${i},'fecha',this.value)" style="width:135px">
        <input value="${esc(b.referencia)}" placeholder="Tarea / Control" onchange="updateArrayItem('bitacora',${i},'referencia',this.value)">
        <button class="btn btn-del" onclick="eliminarItem('bitacora',${i})">X</button>
      </div>
      <input value="${esc(b.titulo)}" placeholder="Título de la evidencia" onchange="updateArrayItem('bitacora',${i},'titulo',this.value)" style="font-weight:700;margin-bottom:6px">
      <textarea placeholder="Comando / archivo y descripción" onchange="updateArrayItem('bitacora',${i},'descripcion',this.value)">${esc(b.descripcion)}</textarea>
      <label style="margin-top:6px">Adjuntar Captura (PNG/JPG):</label>
      <input type="file" accept="image/*" onchange="handleImageUpload(event,'bitacora',${i})">
      ${b.imagen ? `<img src="${b.imagen}" alt="Evidencia">` : '<p style="font-size:11px;color:#64748b">Sin imagen adjunta aún</p>'}
    </div>
  `).join('')}</div>`;

  // Pruebas y Hallazgos
  document.getElementById('pruebasContainer').innerHTML = proyectoData.pruebas.map((pr, i) => `
    <div class="card" style="background:#f8fafc;margin-bottom:12px">
      <div class="grid-2">
        <div><label>ID y Objetivo</label>
          <div style="display:flex;gap:6px">
            <input style="width:70px;font-weight:700" value="${esc(pr.id)}" onchange="updateArrayItem('pruebas',${i},'id',this.value)">
            <input value="${esc(pr.objetivo)}" onchange="updateArrayItem('pruebas',${i},'objetivo',this.value)">
          </div>
        </div>
        <div><label>Estado y Control NIST</label>
          <div style="display:flex;gap:6px">
            <select onchange="updateArrayItem('pruebas',${i},'estado',this.value)">
              <option ${pr.estado==='Aprobada'?'selected':''}>Aprobada</option>
              <option ${pr.estado==='Fallida'?'selected':''}>Fallida</option>
            </select>
            <input value="${esc(pr.controlNist)}" onchange="updateArrayItem('pruebas',${i},'controlNist',this.value)">
            <button class="btn btn-del" onclick="eliminarItem('pruebas',${i})">X</button>
          </div>
        </div>
        <div><label>Comando Ejecutado</label><input value="${esc(pr.comando)}" onchange="updateArrayItem('pruebas',${i},'comando',this.value)"></div>
        <div><label>Resultado Esperado / Obtenido</label>
          <input value="${esc(pr.obtenido)}" onchange="updateArrayItem('pruebas',${i},'obtenido',this.value)">
        </div>
        <div><label>Interpretación Técnica</label><input value="${esc(pr.interpretacion)}" onchange="updateArrayItem('pruebas',${i},'interpretacion',this.value)"></div>
        <div><label>Captura de Prueba ${esc(pr.id)}</label>
          <input type="file" accept="image/*" onchange="handleImageUpload(event,'pruebas',${i})">
          ${pr.imagen ? `<img src="${pr.imagen}" style="max-height:130px;margin-top:6px;border-radius:4px">` : ''}
        </div>
      </div>
    </div>
  `).join('');

  document.getElementById('hallazgosContainer').innerHTML = `<table>
    <thead><tr><th>ID</th><th>Clasificación</th><th>Descripción</th><th>Riesgo e Impacto</th><th>Req.</th><th>NIST</th><th></th></tr></thead>
    <tbody>${proyectoData.hallazgos.map((h, i) => `<tr>
      <td style="width:85px"><input value="${esc(h.id)}" onchange="updateArrayItem('hallazgos',${i},'id',this.value)"></td>
      <td style="width:165px"><select onchange="updateArrayItem('hallazgos',${i},'tipo',this.value)">
        ${['falla','desviación','comportamiento esperado','riesgo'].map(tp => `<option ${h.tipo===tp?'selected':''}>${tp}</option>`).join('')}
      </select></td>
      <td><textarea onchange="updateArrayItem('hallazgos',${i},'descripcion',this.value)">${esc(h.descripcion)}</textarea></td>
      <td><input value="${esc(h.riesgoImpacto)}" onchange="updateArrayItem('hallazgos',${i},'riesgoImpacto',this.value)"></td>
      <td style="width:80px"><input value="${esc(h.reqAsociado)}" onchange="updateArrayItem('hallazgos',${i},'reqAsociado',this.value)"></td>
      <td style="width:85px"><input value="${esc(h.controlNist)}" onchange="updateArrayItem('hallazgos',${i},'controlNist',this.value)"></td>
      <td><button class="btn btn-del" onclick="eliminarItem('hallazgos',${i})">X</button></td>
    </tr>`).join('')}</tbody></table>`;

  // Cierre: CIA, Riesgos, Gobierno TI, Mejoras
  document.getElementById('ciaContainer').innerHTML = `<table>
    <thead><tr><th>Dimensión</th><th>Controles que la Protegen</th><th>Verificación Realizada</th><th>Impacto Operativo</th></tr></thead>
    <tbody>${proyectoData.analisisCia.map((c, i) => `<tr>
      <td><strong>${esc(c.dimension)}</strong></td>
      <td><textarea onchange="updateArrayItem('analisisCia',${i},'controles',this.value)">${esc(c.controles)}</textarea></td>
      <td><textarea onchange="updateArrayItem('analisisCia',${i},'verificacion',this.value)">${esc(c.verificacion)}</textarea></td>
      <td><textarea onchange="updateArrayItem('analisisCia',${i},'impactoOperativo',this.value)">${esc(c.impactoOperativo)}</textarea></td>
    </tr>`).join('')}</tbody></table>`;

  document.getElementById('riesgosContainer').innerHTML = `<table>
    <thead><tr><th>ID</th><th>Riesgo Residual</th><th>Nivel</th><th>Impacto en Continuidad</th><th>Mitigación / Control Compensatorio</th><th></th></tr></thead>
    <tbody>${proyectoData.riesgosResiduales.map((r, i) => `<tr>
      <td style="width:75px"><input value="${esc(r.id)}" onchange="updateArrayItem('riesgosResiduales',${i},'id',this.value)"></td>
      <td><textarea onchange="updateArrayItem('riesgosResiduales',${i},'riesgo',this.value)">${esc(r.riesgo)}</textarea></td>
      <td style="width:95px"><select onchange="updateArrayItem('riesgosResiduales',${i},'nivel',this.value)">
        ${['Bajo','Medio','Alto'].map(nv => `<option ${r.nivel===nv?'selected':''}>${nv}</option>`).join('')}
      </select></td>
      <td><textarea onchange="updateArrayItem('riesgosResiduales',${i},'impactoContinuidad',this.value)">${esc(r.impactoContinuidad)}</textarea></td>
      <td><textarea onchange="updateArrayItem('riesgosResiduales',${i},'mitigacion',this.value)">${esc(r.mitigacion)}</textarea></td>
      <td><button class="btn btn-del" onclick="eliminarItem('riesgosResiduales',${i})">X</button></td>
    </tr>`).join('')}</tbody></table>`;

  const gob = proyectoData.gobiernoTi;
  document.getElementById('gobiernoForm').innerHTML = `
    <div><label>Gestión de Identidad y Acceso</label><textarea onchange="updateNested('gobiernoTi.identidadAcceso',this.value)">${esc(gob.identidadAcceso)}</textarea></div>
    <div><label>Monitoreo y Auditoría Continua</label><textarea onchange="updateNested('gobiernoTi.monitoreo',this.value)">${esc(gob.monitoreo)}</textarea></div>
    <div style="grid-column:1/-1"><label>Continuidad Operativa y Respaldos</label><textarea onchange="updateNested('gobiernoTi.continuidadRespaldo',this.value)">${esc(gob.continuidadRespaldo)}</textarea></div>
  `;

  document.getElementById('mejorasContainer').innerHTML = `<table>
    <thead><tr><th>ID</th><th>Acción de Mejora</th><th>Control NIST</th><th>Pilar Gobierno TI</th><th>Evidencia / Impacto Esperado</th><th></th></tr></thead>
    <tbody>${proyectoData.accionesMejora.map((m, i) => `<tr>
      <td style="width:75px"><input value="${esc(m.id)}" onchange="updateArrayItem('accionesMejora',${i},'id',this.value)"></td>
      <td><textarea onchange="updateArrayItem('accionesMejora',${i},'accion',this.value)">${esc(m.accion)}</textarea></td>
      <td style="width:95px"><input value="${esc(m.controlNist)}" onchange="updateArrayItem('accionesMejora',${i},'controlNist',this.value)"></td>
      <td style="width:130px"><input value="${esc(m.pilarGobTI)}" onchange="updateArrayItem('accionesMejora',${i},'pilarGobTI',this.value)"></td>
      <td><textarea onchange="updateArrayItem('accionesMejora',${i},'evidenciaImpacto',this.value)">${esc(m.evidenciaImpacto)}</textarea></td>
      <td><button class="btn btn-del" onclick="eliminarItem('accionesMejora',${i})">X</button></td>
    </tr>`).join('')}</tbody></table>`;
}

function exportarJSON() {
  const blob = new Blob([JSON.stringify(proyectoData, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'proyecto-12.json';
  a.click();
}

function importarJSON(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      proyectoData = JSON.parse(e.target.result);
      saveData();
      renderAll();
      alert('Proyecto restaurado correctamente desde el archivo JSON.');
    } catch (err) {
      alert('El archivo JSON seleccionado no es válido.');
    }
  };
  reader.readAsText(file);
}

function esc(str) {
  return String(str ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// =========================================================================
// GENERADOR DINÁMICO DE PDF (SECCIONES 0 A 7 SEGÚN PAUTA OFICIAL)
// =========================================================================
async function generarPDF() {
  const statusEl = document.getElementById('saveStatus');
  if (statusEl) {
    statusEl.textContent = 'Estado: Consultando base de datos en AWS y generando PDF...';
  }

  // Lectura en tiempo real desde MariaDB (bd-12 vía web-12) al exportar el PDF
  let incidentesBD = [];
  let infoSyncBD = 'Sin conexión en vivo con MariaDB (bd-12) al momento de generar el PDF.';
  try {
    const resp = await fetch('/api/incidentes?t=' + Date.now(), { cache: 'no-store' });
    const jsonBD = await resp.json();
    if (jsonBD.ok && Array.isArray(jsonBD.incidentes)) {
      incidentesBD = jsonBD.incidentes;
      infoSyncBD = `Sincronizado en tiempo real desde web-12 -> bd-12 (${jsonBD.actualizado || new Date().toLocaleString('es-CL')}) — Total: ${incidentesBD.length} registro(s).`;
    }
  } catch (e) {
    console.warn('No se pudo consultar /api/incidentes al generar el PDF:', e);
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const d = proyectoData;
  const p = d.portada;
  const fechaGen = new Date().toLocaleString('es-CL');

  const sectionTitle = (num, title) => {
    doc.addPage();
    doc.setFillColor(183, 28, 28);
    doc.rect(14, 14, 182, 10, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(`${num}. ${title.toUpperCase()}`, 17, 20.5);
    doc.setTextColor(15, 23, 42);
    return 30;
  };

  const writeBlock = (y, label, text) => {
    if (y > 265) { doc.addPage(); y = 20; }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    const labelLines = doc.splitTextToSize(String(label || ''), 182);
    doc.text(labelLines, 14, y);
    y += labelLines.length * 4.8 + 1;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    const lines = doc.splitTextToSize(String(text || '-'), 182);
    doc.text(lines, 14, y);
    return y + lines.length * 4.5 + 4;
  };

  // SECCIÓN 0: PORTADA
  doc.setFillColor(30, 41, 59);
  doc.rect(0, 0, 210, 65, 'F');
  doc.setFillColor(183, 28, 28);
  doc.rect(0, 65, 210, 5, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('INACAP — SEDE LA SERENA', 20, 24);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text('Área Académica: Informática, Ciberseguridad y Telecomunicaciones', 20, 32);
  doc.setFontSize(17);
  doc.setFont('helvetica', 'bold');
  doc.text('DOCUMENTO TÉCNICO DEL PROYECTO INTEGRADOR', 20, 48);
  doc.setFontSize(12);
  doc.text('Evaluación 4: Seguridad en Infraestructura Cloud y Redes (TI3062)', 20, 56);

  doc.setTextColor(15, 23, 42);
  let y = 85;
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  const tituloLines = doc.splitTextToSize(p.titulo, 170);
  doc.text(tituloLines, 20, y);
  y += tituloLines.length * 7 + 10;

  doc.autoTable({
    startY: y,
    margin: { left: 20, right: 20 },
    theme: 'grid',
    headStyles: { fillColor: [183, 28, 28] },
    head: [['Campo de Identificación', 'Detalle del Proyecto']],
    body: [
      ['Estudiante', p.estudiante],
      ['Número de Lista (Identificador NN)', p.numeroLista],
      ['Asignatura y Sede', p.asignatura],
      ['Docente Evaluador', p.docente],
      ['Fecha y Hora de Generación PDF', fechaGen],
      ['URL Sistema Web (Cloudflare Pages)', p.urlSistema],
      ['URL Repositorio Público (GitHub)', p.urlRepositorio],
      ['URL Aplicación Dinámica AWS', p.urlAplicacionAws]
    ]
  });

  // SECCIÓN 1: PLANIFICACIÓN Y GESTIÓN
  y = sectionTitle('1', 'Planificación y Gestión del Proyecto');
  const totalT = d.tareas.length;
  const compT = d.tareas.filter(t => t.estado === 'Completada').length;
  const pct = totalT ? Math.round((compT / totalT) * 100) : 0;
  y = writeBlock(y, 'Resumen de Avance:', `Avance global: ${pct}% (${compT} de ${totalT} tareas completadas).`);

  doc.autoTable({
    startY: y,
    headStyles: { fillColor: [30, 41, 59] },
    styles: { fontSize: 8.5 },
    head: [['Hito', 'Descripción del Hito', 'Fecha', 'Estado']],
    body: d.hitos.map(h => [h.id, h.nombre, h.fecha, h.estado])
  });

  doc.autoTable({
    startY: doc.lastAutoTable.finalY + 6,
    headStyles: { fillColor: [183, 28, 28] },
    styles: { fontSize: 7.5 },
    head: [['ID', 'Hito', 'Tarea', 'Resp.', 'Rol', 'Inicio', 'Término', 'Dep.', 'Estado']],
    body: d.tareas.map(t => [t.id, t.hito, t.nombre, t.responsable, t.rol, t.inicio, t.termino, t.dependencia, t.estado])
  });

  // SECCIÓN 2: PROBLEMÁTICA Y REQUERIMIENTOS
  y = sectionTitle('2', 'Problemática, Requerimientos, Dependencias y Limitaciones');
  y = writeBlock(y, '2.1 Contexto Organizacional:', d.problematica.contexto);
  y = writeBlock(y, '2.2 Actores y Procesos Afectados:', d.problematica.actoresProcesos);
  y = writeBlock(y, '2.3 Necesidades Críticas e Impacto:', d.problematica.necesidadesImpacto);
  y = writeBlock(y, '2.4 Características Clave del Diseño:', d.problematica.caracteristicasClave);
  y = writeBlock(y, '2.5 Dependencias y Limitaciones Técnicas:', d.problematica.dependenciasLimitaciones);

  doc.autoTable({
    startY: y + 2,
    headStyles: { fillColor: [30, 41, 59] },
    styles: { fontSize: 8.5 },
    head: [['ID', 'Tipo', 'Requerimiento Técnico', 'Control NIST']],
    body: d.requerimientos.map(r => [r.id, r.tipo, r.descripcion, r.controlNist])
  });

  // SECCIÓN 3: ALTERNATIVAS CLOUD
  y = sectionTitle('3', 'Alternativas Cloud, Tabla Comparativa y Selección');
  doc.autoTable({
    startY: y,
    headStyles: { fillColor: [30, 41, 59] },
    styles: { fontSize: 7.5 },
    head: [['Proveedor', 'Servicio Equiv.', 'Seguridad', 'Disp.', 'Costo Mensual (Fuente)', 'Pros / Contras / Riesgos']],
    body: d.proveedoresCloud.map(c => [
      c.proveedor,
      c.servicioEquivalente,
      c.seguridad,
      c.disponibilidad,
      c.costoMensual,
      `Pros: ${c.beneficios}\nContras: ${c.limitaciones}\nRiesgos: ${c.riesgos}`
    ])
  });
  writeBlock(doc.lastAutoTable.finalY + 6, '3.2 Justificación de Selección (RF/RNF y Gobierno TI):', d.justificacionCloud);

  // SECCIÓN 4: CONTROLES NIST
  y = sectionTitle('4', 'Controles NIST SP 800-53 Rev. 5 e Integración por Capas');
  doc.autoTable({
    startY: y,
    headStyles: { fillColor: [30, 41, 59] },
    styles: { fontSize: 8 },
    head: [['Componente', 'Usuarios / Roles', 'Control de Acceso', 'Rol Protector']],
    body: d.componentesAcceso.map(ca => [ca.componente, ca.usuariosRoles, ca.controlAcceso, ca.rolProtector])
  });

  doc.autoTable({
    startY: doc.lastAutoTable.finalY + 6,
    headStyles: { fillColor: [183, 28, 28] },
    styles: { fontSize: 7.5 },
    head: [['Código', 'Control NIST', 'Riesgo Mitigado', 'Punto Aplicación', 'Capa', 'Req.', 'Impacto']],
    body: d.controlesNist.map(n => [n.codigo, n.nombre, n.riesgoMitigado, n.puntoAplicacion, n.capa, n.requerimiento, n.impacto])
  });

  // SECCIÓN 5: IMPLEMENTACIÓN Y EVIDENCIAS
  y = sectionTitle('5', 'Implementación Técnica y Evidencias');
  y = writeBlock(y, '5.1 Topología de Red VPC-12:', d.implementacion.topologia);
  y = writeBlock(y, '5.2 Security Groups y Firewall de Host (UFW):', d.implementacion.securityGroups);
  y = writeBlock(y, '5.3 Endurecimiento de Sistemas Operativos (Unidad 2):', d.implementacion.endurecimiento);
  y = writeBlock(y, '5.4 Disponibilidad, Cifrado LUKS, Respaldos y Snapshots:', d.implementacion.disponibilidadRespaldo);

  d.bitacora.forEach((b, idx) => {
    if (b.imagen && y > 175) { doc.addPage(); y = 20; }
    else if (y > 240) { doc.addPage(); y = 20; }
    y = writeBlock(y, `Evidencia 5.${idx + 1} [${b.fecha}] — ${b.titulo} (Ref: ${b.referencia})`, b.descripcion);
    if (b.imagen) {
      try {
        if (y > 195) { doc.addPage(); y = 20; }
        doc.addImage(b.imagen, 'JPEG', 18, y, 170, 75);
        y += 80;
      } catch (e) { console.warn('Imagen omitida', e); }
    }
  });

  // SECCIÓN 6: VALIDACIÓN Y HALLAZGOS
  y = sectionTitle('6', 'Validación Técnica, Pruebas y Hallazgos');
  doc.autoTable({
    startY: y,
    headStyles: { fillColor: [30, 41, 59] },
    styles: { fontSize: 7.5 },
    head: [['ID', 'Objetivo', 'Comando Ejecutado', 'Obtenido', 'Estado', 'Interpretación', 'NIST']],
    body: d.pruebas.map(pr => [pr.id, pr.objetivo, pr.comando, pr.obtenido, pr.estado, pr.interpretacion, pr.controlNist])
  });

  y = doc.lastAutoTable.finalY + 6;
  d.pruebas.filter(pr => pr.imagen).forEach(pr => {
    if (y > 195) { doc.addPage(); y = 20; }
    y = writeBlock(y, `Captura Prueba ${pr.id} (${pr.controlNist}) — ${pr.objetivo}:`, pr.obtenido);
    try {
      doc.addImage(pr.imagen, 'JPEG', 18, y, 170, 72);
      y += 77;
    } catch (e) {}
  });

  if (y > 235) { doc.addPage(); y = 20; }
  doc.autoTable({
    startY: y + 2,
    headStyles: { fillColor: [183, 28, 28] },
    styles: { fontSize: 8 },
    head: [['ID', 'Clasificación', 'Descripción del Hallazgo', 'Riesgo e Impacto', 'Req.', 'NIST']],
    body: d.hallazgos.map(h => [h.id, h.tipo, h.descripcion, h.riesgoImpacto, h.reqAsociado, h.controlNist])
  });

  // 6.3 Consulta en tiempo real a MariaDB (bd-12) al exportar el PDF
  let yBD = doc.lastAutoTable.finalY + 8;
  if (yBD > 245) {
    doc.addPage();
    yBD = 20;
  }
  yBD = writeBlock(yBD, '6.3 Registros Actuales en Base de Datos MariaDB (ti3062_12 — bd-12):', infoSyncBD);
  doc.autoTable({
    startY: yBD,
    headStyles: { fillColor: [30, 41, 59] },
    styles: { fontSize: 7.5 },
    head: [['ID', 'Título del Incidente', 'Categoría (Criticidad)', 'Estado', 'Descripción', 'Fecha Registro']],
    body: incidentesBD.length > 0
      ? incidentesBD.map(r => [
          `#${r.id}`,
          r.titulo || '-',
          r.categoria ? `${r.categoria} (${r.criticidad || '-'})` : (r.categoria_id || '-'),
          r.estado || '-',
          r.descripcion || '-',
          r.fecha_registro || '-'
        ])
      : [['-', 'Sin registros o instancias AWS (web-12 / bd-12) apagadas al generar el PDF', '-', '-', '-', '-']]
  });

  // SECCIÓN 7: EVALUACIÓN FINAL
  y = sectionTitle('7', 'Evaluación Final: Análisis CIA, Riesgos, Gobierno TI y Mejoras');
  doc.autoTable({
    startY: y,
    headStyles: { fillColor: [30, 41, 59] },
    styles: { fontSize: 8 },
    head: [['Dimensión CIA', 'Controles Protectores', 'Verificación', 'Impacto Operativo']],
    body: d.analisisCia.map(c => [c.dimension, c.controles, c.verificacion, c.impactoOperativo])
  });

  doc.autoTable({
    startY: doc.lastAutoTable.finalY + 6,
    headStyles: { fillColor: [183, 28, 28] },
    styles: { fontSize: 8 },
    head: [['ID', 'Riesgo Residual', 'Nivel', 'Impacto en Continuidad', 'Mitigación']],
    body: d.riesgosResiduales.map(r => [r.id, r.riesgo, r.nivel, r.impactoContinuidad, r.mitigacion])
  });

  y = doc.lastAutoTable.finalY + 6;
  y = writeBlock(y, '7.3 Coherencia con Gobierno TI — Identidad y Acceso:', d.gobiernoTi.identidadAcceso);
  y = writeBlock(y, '7.3 Coherencia con Gobierno TI — Monitoreo y Auditoría:', d.gobiernoTi.monitoreo);
  y = writeBlock(y, '7.3 Coherencia con Gobierno TI — Continuidad y Respaldo:', d.gobiernoTi.continuidadRespaldo);

  doc.autoTable({
    startY: y + 2,
    headStyles: { fillColor: [30, 41, 59] },
    styles: { fontSize: 8 },
    head: [['ID', 'Acción de Mejora', 'Control NIST', 'Pilar Gobierno TI', 'Evidencia / Impacto']],
    body: d.accionesMejora.map(m => [m.id, m.accion, m.controlNist, m.pilarGobTI, m.evidenciaImpacto])
  });

  // Numeración de páginas
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 2; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(100);
    doc.text(`TI3062 — Proyecto Integrador (Lista N° 12: ${p.estudiante}) | Página ${i} de ${totalPages}`, 14, 290);
  }

  doc.save(`Informe_Tecnico_TI3062_Lista_${p.numeroLista}.pdf`);
  if (statusEl) {
    statusEl.textContent = 'Estado: PDF generado con datos actualizados (' + new Date().toLocaleTimeString() + ')';
  }
}

init();
