import User from '../models/User.js';


export async function listUsers(req, res) {
  const users = await User.find().select('name email role').sort('name');
  res.json(users);
}
