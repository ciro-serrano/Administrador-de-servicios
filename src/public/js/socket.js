const socket = io();

const servicesList = document.getElementById("services-list");

// Construye un elemento HTML para un servicio
const buildServiceItem = (service) => {
  const li = document.createElement("li");
  li.dataset.id = service._id;

  const article = document.createElement("article");

  const h2 = document.createElement("h2");
  h2.textContent = service.name;

  const description = document.createElement("p");
  description.textContent = service.description;

  const duration = document.createElement("p");
  duration.textContent = `Duracion: ${service.duration}`;

  const price = document.createElement("p");
  price.textContent = `Precio: $${service.price}`;

  const category = document.createElement("p");
  category.textContent = `Categoria: ${service.category}`;

  const available = document.createElement("p");
  available.textContent = service.available ? "Disponible" : "No disponible";

  article.append(h2, description, duration, price, category, available);

  li.appendChild(article);

  return li;
};

// Servicio creado
socket.on("service:created", (service) => {
  if (!servicesList) return;

  servicesList.appendChild(buildServiceItem(service));

  document.getElementById("empty-message")?.remove();
});

// Servicio actualizado
socket.on("service:updated", (service) => {
  if (!servicesList) return;

  const existingItem = document.querySelector(`[data-id="${service._id}"]`);

  if (!existingItem) return;

  const updatedItem = buildServiceItem(service);

  existingItem.replaceWith(updatedItem);
});

// Servicio eliminado
socket.on("service:deleted", ({ _id }) => {
  const existingItem = document.querySelector(`[data-id="${_id}"]`);

  if (!existingItem) return;

  existingItem.remove();

  // Si ya no quedan servicios, mostramos el mensaje
  if (servicesList && servicesList.children.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.id = "empty-message";
    emptyMessage.textContent = "No hay servicios cargados";

    servicesList.after(emptyMessage);
  }
});
