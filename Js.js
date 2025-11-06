// Sistema de usuarios (simulado con variables locales)
let usuarios = {};
let usuarioActual = null;
let carpetas = {};

// Función para cambiar entre login y registro
function toggleForm() {
  const loginScreen = document.getElementById('loginScreen');
  const registerScreen = document.getElementById('registerScreen');
  
  if (loginScreen.style.display === 'none') {
    loginScreen.style.display = 'block';
    registerScreen.style.display = 'none';
  } else {
    loginScreen.style.display = 'none';
    registerScreen.style.display = 'block';
  }
  
  clearMessages();
}

// Función de registro
function register() {
  const username = document.getElementById('newUsername').value.trim();
  const password = document.getElementById('newPassword').value;
  const confirmPassword = document.getElementById('confirmPassword').value;
  
  if (!username || !password) {
    showMessage('registerMessageContainer', 'Por favor completa todos los campos', 'error');
    return;
  }
  
  if (password !== confirmPassword) {
    showMessage('registerMessageContainer', 'Las contraseñas no coinciden', 'error');
    return;
  }
  
  if (usuarios[username]) {
    showMessage('registerMessageContainer', 'El usuario ya existe', 'error');
    return;
  }
  
  usuarios[username] = {
    password: password,
    carpetas: {}
  };
  
  showMessage('registerMessageContainer', 'Cuenta creada exitosamente. Ahora puedes iniciar sesión', 'success');
  
  setTimeout(() => {
    toggleForm();
    document.getElementById('username').value = username;
  }, 1500);
}

// Función de login
function login() {
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;
  
  if (!username || !password) {
    showMessage('messageContainer', 'Por favor completa todos los campos', 'error');
    return;
  }
  
  if (!usuarios[username]) {
    showMessage('messageContainer', 'Usuario no encontrado', 'error');
    return;
  }
  
  if (usuarios[username].password !== password) {
    showMessage('messageContainer', 'Contraseña incorrecta', 'error');
    return;
  }
  
  usuarioActual = username;
  carpetas = usuarios[username].carpetas;
  
  document.getElementById('loginScreen').style.display = 'none';
  document.getElementById('registerScreen').style.display = 'none';
  document.getElementById('appScreen').style.display = 'block';
  document.getElementById('currentUser').textContent = username;
  
  actualizarVista();
}

// Función de logout
function logout() {
  if (usuarioActual) {
    usuarios[usuarioActual].carpetas = carpetas;
  }
  
  usuarioActual = null;
  carpetas = {};
  
  document.getElementById('appScreen').style.display = 'none';
  document.getElementById('loginScreen').style.display = 'block';
  
  document.getElementById('username').value = '';
  document.getElementById('password').value = '';
  
  clearMessages();
}

// Mostrar mensajes
function showMessage(containerId, message, type) {
  const container = document.getElementById(containerId);
  const className = type === 'error' ? 'error-message' : 'success-message';
  container.innerHTML = `<div class="${className}">${message}</div>`;
  
  setTimeout(() => {
    container.innerHTML = '';
  }, 3000);
}

// Limpiar mensajes
function clearMessages() {
  document.getElementById('messageContainer').innerHTML = '';
  document.getElementById('registerMessageContainer').innerHTML = '';
}

// ========== FUNCIONES DE LA APLICACIÓN ==========

function actualizarVista() {
  const container = document.getElementById('carpetasContainer');
  const select = document.getElementById('selectCarpeta');

  container.innerHTML = '';
  select.innerHTML = '<option value="">Selecciona una carpeta</option>';

  if (Object.keys(carpetas).length === 0) {
    container.innerHTML = '<div class="empty-message">No hay carpetas.</div>';
    return;
  }

  for (let nombreCarpeta in carpetas) {
    select.innerHTML += `<option value="${nombreCarpeta}">${nombreCarpeta}</option>`;

    const folderDiv = document.createElement('div');
    folderDiv.className = 'folder';
    
    const header = document.createElement('div');
    header.className = 'folder-header';
    
    const title = document.createElement('div');
    title.className = 'folder-title';
    title.innerHTML = `
      📁 ${nombreCarpeta}
      <button class="edit-btn" onclick="editarCarpeta('${nombreCarpeta}')">✏️ Editar</button>
    `;
    
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-folder-btn';
    deleteBtn.textContent = '🗑️ Eliminar Carpeta';
    deleteBtn.onclick = () => eliminarCarpeta(nombreCarpeta);
    
    header.appendChild(title);
    header.appendChild(deleteBtn);
    folderDiv.appendChild(header);

    const ul = document.createElement('ul');
    ul.className = 'task-list';

    if (carpetas[nombreCarpeta].length === 0) {
      ul.innerHTML = '<div class="empty-message">No hay tareas en esta carpeta</div>';
    } else {
      carpetas[nombreCarpeta].forEach((tarea, index) => {
        const li = document.createElement('li');
        li.className = 'task-item';
        li.innerHTML = `
          <span class="task-text">${tarea}</span>
          <div>
            <button class="edit-btn" onclick="editarTarea('${nombreCarpeta}', ${index})">✏️ Editar</button>
            <button class="delete-btn" onclick="eliminarTarea('${nombreCarpeta}', ${index})">🗑️ Eliminar</button>
          </div>
        `;
        ul.appendChild(li);
      });
    }

    folderDiv.appendChild(ul);
    container.appendChild(folderDiv);
  }
}

function agregarCarpeta() {
  const input = document.getElementById('nombreCarpeta');
  const nombre = input.value.trim();
  
  if (nombre === '') {
    alert('Por favor escribe un nombre para la carpeta');
    return;
  }
  
  if (carpetas[nombre]) {
    alert('Ya existe una carpeta con ese nombre');
    return;
  }

  carpetas[nombre] = [];
  input.value = '';
  actualizarVista();
}

function editarCarpeta(nombreCarpetaAntiguo) {
  const nuevoNombre = prompt(`Edita el nombre de la carpeta "${nombreCarpetaAntiguo}":`, nombreCarpetaAntiguo);

  if (nuevoNombre === null || nuevoNombre.trim() === '') {
    return;
  }

  const nombreLimpio = nuevoNombre.trim();

  if (nombreLimpio === nombreCarpetaAntiguo) {
    return;
  }

  if (carpetas[nombreLimpio]) {
    alert('Ya existe una carpeta con ese nuevo nombre.');
    return;
  }

  carpetas[nombreLimpio] = carpetas[nombreCarpetaAntiguo];
  delete carpetas[nombreCarpetaAntiguo];
  actualizarVista();
}

function agregarTarea() {
  const select = document.getElementById('selectCarpeta');
  const input = document.getElementById('nombreTarea');
  const carpetaSeleccionada = select.value;
  const tarea = input.value.trim();

  if (carpetaSeleccionada === '') {
    alert('Por favor selecciona una carpeta');
    return;
  }

  if (tarea === '') {
    alert('Por favor escribe una tarea');
    return;
  }

  carpetas[carpetaSeleccionada].push(tarea);
  input.value = '';
  actualizarVista();
}

function editarTarea(nombreCarpeta, index) {
  const tareaAntigua = carpetas[nombreCarpeta][index];
  const nuevaTarea = prompt('Edita la tarea:', tareaAntigua);

  if (nuevaTarea === null || nuevaTarea.trim() === '') {
    return;
  }
  carpetas[nombreCarpeta][index] = nuevaTarea.trim();
  actualizarVista();
}

function eliminarTarea(nombreCarpeta, index) {
  carpetas[nombreCarpeta].splice(index, 1);
  actualizarVista();
}

function eliminarCarpeta(nombreCarpeta) {
  if (confirm(`¿Estás seguro de eliminar la carpeta "${nombreCarpeta}" y todas sus tareas?`)) {
    delete carpetas[nombreCarpeta];
    actualizarVista();
  }
}