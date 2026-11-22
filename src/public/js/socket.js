const socket = io();

socket.on("service:created", (service) => {
  //buscamos un elemento del html por su ID
  const servicesList = document.getElementById("services-list");
  if (!servicesList) return;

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

  servicesList.appendChild(li);
  document.getElementById("empty-message")?.remove();
});
