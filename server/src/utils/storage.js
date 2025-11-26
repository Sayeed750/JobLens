const fs = require('fs/promises');
const path = require('path');

const USERS_PATH = path.resolve(__dirname, '../../data/users.json');

const ensureStore = async () => {
  try {
    await fs.access(USERS_PATH);
  } catch (err) {
    await fs.mkdir(path.dirname(USERS_PATH), { recursive: true });
    await fs.writeFile(USERS_PATH, '[]', 'utf8');
  }
};

const readUsers = async () => {
  await ensureStore();
  const raw = await fs.readFile(USERS_PATH, 'utf8');
  const data = JSON.parse(raw);
  return Array.isArray(data) ? data : [];
};

const writeUsers = async (users) => {
  await fs.writeFile(USERS_PATH, JSON.stringify(users, null, 2), 'utf8');
};

const findUserByEmail = async (email) => {
  const users = await readUsers();
  const normalizedEmail = email.toLowerCase();
  return users.find((user) => user.email.toLowerCase() === normalizedEmail) || null;
};

module.exports = {
  readUsers,
  writeUsers,
  findUserByEmail
};
