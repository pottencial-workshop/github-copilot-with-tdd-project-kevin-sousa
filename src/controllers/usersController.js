let users = [];
let nextId = 1;

const resetDatabase = () => {
  users = [];
  nextId = 1;
};

const getAllUsers = (req, res) => {
  res.json(users);
};

const getUserById = (req, res) => {
  const id = parseInt(req.params.id);
  const user = users.find(u => u.id === id);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json(user);
};

const createUser = (req, res) => {
  const { name, lastName, age, location } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'Name is required' });
  }

  if (!lastName) {
    return res.status(400).json({ error: 'Last name is required' });
  }

  if (age === undefined || age === null) {
    return res.status(400).json({ error: 'Age is required' });
  }

  if (typeof age !== 'number' || isNaN(age)) {
    return res.status(400).json({ error: 'Age must be a valid number' });
  }

  if (age < 0) {
    return res.status(400).json({ error: 'Age must be a positive number' });
  }

  if (!location) {
    return res.status(400).json({ error: 'Location is required' });
  }

  const newUser = {
    id: nextId++,
    name,
    lastName,
    age,
    location
  };

  users.push(newUser);
  res.status(201).json(newUser);
};

const updateUser = (req, res) => {
  const id = parseInt(req.params.id);
  const { name, lastName, age, location } = req.body;

  const userIndex = users.findIndex(u => u.id === id);

  if (userIndex === -1) {
    return res.status(404).json({ error: 'User not found' });
  }

  if (age !== undefined && (typeof age !== 'number' || isNaN(age))) {
    return res.status(400).json({ error: 'Age must be a valid number' });
  }

  if (age !== undefined && age < 0) {
    return res.status(400).json({ error: 'Age must be a positive number' });
  }

  if (name !== undefined) {
    users[userIndex].name = name;
  }

  if (lastName !== undefined) {
    users[userIndex].lastName = lastName;
  }

  if (age !== undefined) {
    users[userIndex].age = age;
  }

  if (location !== undefined) {
    users[userIndex].location = location;
  }

  res.json(users[userIndex]);
};

const deleteUser = (req, res) => {
  const id = parseInt(req.params.id);
  const userIndex = users.findIndex(u => u.id === id);

  if (userIndex === -1) {
    return res.status(404).json({ error: 'User not found' });
  }

  users.splice(userIndex, 1);
  res.json({ message: 'User deleted successfully' });
};

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  resetDatabase
};
