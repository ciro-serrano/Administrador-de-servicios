import servicesService from "../services/services.service.js";

export const renderServices = async (req, res) => {
  try {
    const result = await servicesService.getServices({
      limit: 100,
      ...req.query,
    });

    return res.render("services", {
      services: result.items,
    });
  } catch (error) {
    return res.status(error.status || 500).send(error.message);
  }
};

export const renderAvailability = async (req, res) => {
  try {
    const availableServices = await servicesService.getServices({
      available: "true",
      limit: 100,
    });

    const unavailableServices = await servicesService.getServices({
      available: "false",
      limit: 100,
    });

    res.render("availability", {
      availableServices: availableServices.items,
      unavailableServices: unavailableServices.items,
    });
  } catch (error) {
    return res.status(error.status || 500).send(error.message);
  }
};
