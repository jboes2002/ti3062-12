# TI3062-12 — Sistema de Gestión, Documentación Cloud y Auditoría en Tiempo Real

Proyecto técnico de la asignatura **Seguridad en Infraestructura Cloud y Redes (TI3062)** — **INACAP Sede La Serena**.

* **Estudiante:** Jason Santiagos (Lista N° 12)
* **Docente:** Daniel Ruz Moreno
* **Infraestructura:** Amazon Web Services (VPC `10.12.0.0/16`) + Cloudflare Pages + GitHub

---

## Descripción General

Este repositorio aloja el portal web de gestión documental y auditoría en tiempo real desplegado en **Cloudflare Pages**, conectado mediante un proxy serverless (`worker.js`) a una arquitectura de dos capas en **AWS** (`web-12` y `bd-12`).

El sistema permite administrar incidentes de ciberseguridad con persistencia en **MariaDB**, auditar en vivo la configuración de seguridad de ambos servidores Linux (reglas de cortafuegos **UFW**, usuarios del sistema, grupos locales y cuentas de base de datos) y generar automáticamente el **Informe Técnico en PDF** con todos los datos y evidencias incrustadas.

---

## Arquitectura del Sistema

```text
[ Navegador Web (HTTPS) ]
          │
          ▼
[ Cloudflare Pages + worker.js ]  ──► Proxy /api/estado_infra & /api/incidentes
          │
          ▼ (HTTP Interno / EC2)
┌──────────────────────────────────────────────────────────────────────┐
│ AWS VPC: 10.12.0.0/16                                                │
│                                                                      │
│  ┌────────────────────────────────┐   ┌───────────────────────────┐  │
│  │ Subred Pública: web-12         │   │ Subred Privada: bd-12     │  │
│  │ IP Pública: 50.17.224.223      │   │ IP Privada: 10.12.2.208   │  │
│  │ IP Privada: 10.12.1.63         │   │                           │  │
│  │                                │   │ • MariaDB (ti3062_12)     │  │
│  │ • Nginx + PHP-FPM              │──►│ • API Auditoría (:9100)   │  │
│  │ • index.php (CRUD Incidentes)  │   │ • UFW + auditd            │  │
│  │ • estado_infra.php (JSON Vivo) │   │ • Respaldos LUKS + Cron   │  │
│  │ • SSH + Llave + MFA (TOTP)     │   └───────────────────────────┘  │
│  └────────────────────────────────┘                                  │
└──────────────────────────────────────────────────────────────────────┘
```

### Componentes Principales

| Capa / Nodo | Tecnología / Dirección | Función Principal |
| :--- | :--- | :--- |
| **Frontend & Edge** | Cloudflare Pages (`index.html`, `app.js`) | Interfaz documental (Secciones 0 a 7), visualización de telemetría en vivo y exportación a PDF (`jsPDF`). |
| **API Proxy** | Cloudflare Worker (`worker.js`) | Enruta `/api/estado_infra` y `/api/incidentes` hacia AWS evitando bloqueos de contenido mixto (`HTTPS` → `HTTP`). |
| **Servidor Web (`web-12`)** | Ubuntu Server · Nginx + PHP (`50.17.224.223`) | Aplicación CRUD de incidentes con patrón PRG y endpoint unificado `estado_infra.php`. |
| **Servidor BD (`bd-12`)** | Ubuntu Server · MariaDB (`10.12.2.208`) | Base de datos `ti3062_12`, servicio interno `auditoria-bd.service` (puerto `9100`) y respaldos cifrados LUKS. |

---

## Funcionalidades Implementadas

### 1. Gestión CRUD de Incidentes en AWS (`web-12` → `bd-12`)
* **Operaciones completas:** Creación, lectura, edición y eliminación de incidentes sincronizados en tiempo real con MariaDB (`ti3062_12`).
* **Patrón Post/Redirect/Get (PRG):** Evita la duplicación o repetición accidental de registros al recargar el navegador (`F5`).
* **Correlatividad automática de IDs:** Al eliminar un incidente, los identificadores restantes se renumeran secuencialmente y se reinicia el `AUTO_INCREMENT`.

### 2. Auditoría de Infraestructura en Tiempo Real (Sección 6.3)
Desde la pestaña **6. Pruebas & Hallazgos** (y al presionar **Actualizar en Tiempo Real**), el portal consulta en vivo:
* **Reglas de Firewall UFW:** Estado y reglas numeradas activas tanto en `web-12` como en `bd-12`.
* **Usuarios del Sistema Operativo (`UID ≥ 1000`):** Cuentas locales (`admin12`, `dev12`, `audit12`, usuarios de prueba, etc.), `UID`, `GID` y `shell`.
* **Grupos Locales (`GID ≥ 1000`):** Grupos configurados (como `alumnos`) y sus miembros efectivos.
* **Cuentas de Base de Datos MariaDB:** Listado en vivo de `Usuario@Host` registrados en `mysql.user`.
* **Incidentes de Seguridad:** Tabla sincronizada directamente desde `ti3062_12.incidentes`.

### 3. Generación Dinámica de Informe Técnico PDF
* El botón **Generar PDF Técnico** compila las 8 secciones del proyecto junto con las capturas de evidencia comprimidas.
* Antes de descargar el archivo, consulta `/api/estado_infra` e incrusta automáticamente la **Sección 6.3** con la fotografía exacta de las reglas UFW, usuarios, grupos e incidentes al momento de la exportación.

### 4. Controles de Seguridad y Hardening
* **Control de Acceso y Autenticación:** Acceso SSH restringido mediante llaves asimétricas y doble factor **MFA TOTP (Google Authenticator)** en `web-12`.
* **Segmentación y Cortafuegos:** `bd-12` ubicada en subred privada sin IP pública; `UFW` permite tráfico hacia los puertos `3306` (MariaDB) y `9100` (API de auditoría) exclusivamente desde `10.12.1.63` (`web-12`).
* **Auditoría y Respaldos:** Monitoreo de eventos críticos mediante `auditd` y respaldos automatizados comprimidos (`.sql.gz`) almacenados en volumen cifrado con **LUKS** (`/respaldos`).

---

## Estructura del Repositorio

```text
ti3062-12/
├── index.html   # Interfaz web principal, panel de auditoría en vivo (6.3) e integración PDF
├── app.js       # Gestión de estado, formularios, persistencia local y motor base jsPDF
├── worker.js    # Proxy Cloudflare Pages hacia los endpoints PHP de web-12 en AWS
└── README.md    # Documentación técnica del proyecto
```

---

## Endpoints de Telemetría

| Ruta en Cloudflare Pages | Destino en AWS (`web-12`) | Descripción |
| :--- | :--- | :--- |
| `GET /api/estado_infra` | `http://ec2-50-17-224-223.compute-1.amazonaws.com/estado_infra.php` | Devuelve JSON en tiempo real con reglas UFW, usuarios, grupos, cuentas MariaDB e incidentes. |
| `GET /api/incidentes` | `http://ec2-50-17-224-223.compute-1.amazonaws.com/api_incidentes.php` | Devuelve el listado JSON de incidentes registrados en `ti3062_12`. |

---

## Validación de Cambios en Tiempo Real

Para comprobar la sincronización inmediata entre los servidores AWS y el informe en Cloudflare Pages:

1. **Aplicar regla UFW, grupo y usuario de prueba en el servidor (`web-12` o `bd-12`):**
   ```bash
   sudo ufw allow 21/tcp && sudo groupadd -f alumnos && sudo useradd -m -s /bin/bash -g alumnos alumno12
   ```
2. **Verificar en Cloudflare Pages:** Abrir la pestaña **6. Pruebas & Hallazgos**, presionar **Actualizar en Tiempo Real** y descargar el documento con **Generar PDF Técnico** para confirmar su inclusión en la **Sección 6.3**.
3. **Revertir configuración de prueba (mantener hardening):**
   ```bash
   sudo ufw delete allow 21/tcp && sudo userdel -r alumno12 && sudo groupdel alumnos
   ```
