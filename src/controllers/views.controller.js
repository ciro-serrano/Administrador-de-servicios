import servicesService from "../services/services.service.js";

export const renderServices = async (req, res) => {
  try {
    const services = await servicesService.getServices();

    return res.render("services", { services });
  } catch (error) {
    return res.status(error.status || 500).send(error.message);
  }
};

export const renderAvailability = async (req, res) => {
  try {
    const availableServices = await servicesService.getServices({
      available: "true",
    });

    const unavailableServices = await servicesService.getServices({
      available: "false",
    });

    res.render("availability", {
      availableServices,
      unavailableServices,
    });
  } catch (error) {
    return res.status(error.status || 500).send(error.message);
  }
};
