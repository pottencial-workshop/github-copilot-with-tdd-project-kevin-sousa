let locations = [];
let nextId = 1;

const resetDatabase = () => {
  locations = [];
  nextId = 1;
};

const getAllLocations = (req, res) => {
  res.json(locations);
};

const getLocationById = (req, res) => {
  const id = parseInt(req.params.id);
  const location = locations.find(l => l.id === id);

  if (!location) {
    return res.status(404).json({ error: 'Location not found' });
  }

  res.json(location);
};

const createLocation = (req, res) => {
  const { name } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'Name is required' });
  }

  const newLocation = {
    id: nextId++,
    name
  };

  locations.push(newLocation);
  res.status(201).json(newLocation);
};

const updateLocation = (req, res) => {
  const id = parseInt(req.params.id);
  const { name } = req.body;

  const locationIndex = locations.findIndex(l => l.id === id);

  if (locationIndex === -1) {
    return res.status(404).json({ error: 'Location not found' });
  }

  if (!name) {
    return res.status(400).json({ error: 'Name is required' });
  }

  locations[locationIndex].name = name;
  res.json(locations[locationIndex]);
};

const deleteLocation = (req, res) => {
  const id = parseInt(req.params.id);
  const locationIndex = locations.findIndex(l => l.id === id);

  if (locationIndex === -1) {
    return res.status(404).json({ error: 'Location not found' });
  }

  locations.splice(locationIndex, 1);
  res.json({ message: 'Location deleted successfully' });
};

module.exports = {
  getAllLocations,
  getLocationById,
  createLocation,
  updateLocation,
  deleteLocation,
  resetDatabase
};
