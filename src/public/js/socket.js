const socket = io();

const servicesList = document.getElementById("services-list");

// Arma un bloque de la lista de datos: <div><dt>Etiqueta</dt><dd>Valor</dd></div>
const buildMetaItem = (label, value) => {
  const div = document.createElement("div");

  const dt = document.createElement("dt");
  dt.textContent = label;

  const dd = document.createElement("dd");
  dd.textContent = value;

  div.append(dt, dd);

  return div;
};

// Construye un elemento HTML para un servicio (misma estructura que services.handlebars)
const buildServiceItem = (service) => {
  const li = document.createElement("li");
  li.classList.add("service-card");
  li.dataset.id = service._id;

  const article = document.createElement("article");

  const category = document.createElement("span");
  category.classList.add("service-card__category");
  category.textContent = service.category;

  const h2 = document.createElement("h2");
  h2.textContent = service.name;

  const description = document.createElement("p");
  description.classList.add("service-card__description");
  description.textContent = service.description;

  const meta = document.createElement("dl");
  meta.classList.add("service-card__meta");
  meta.append(
    buildMetaItem("Duración", `${service.duration} min`),
    buildMetaItem("Precio", `$${service.price}`),
  );

  const badge = document.createElement("span");
  badge.classList.add("badge");
  badge.classList.add(
    service.available ? "badge--available" : "badge--unavailable",
  );
  badge.textContent = service.available ? "Disponible" : "No disponible";

  article.append(category, h2, description, meta, badge);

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

  existingItem.replaceWith(buildServiceItem(service));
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
    emptyMessage.classList.add("empty");
    emptyMessage.textContent = "No hay servicios cargados";

    servicesList.after(emptyMessage);
  }
});
