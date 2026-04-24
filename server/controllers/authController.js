
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/users/userModel.js';

export const updateProfile = async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ success: false, message: 'Non autorisé' });

  const token = authHeader.split(' ')[1];
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_key_dev');
    const userId = decoded.id;
    const { name, email, currentPassword, newPassword } = req.body;

    // 1. Cas du changement de mot de passe
    if (currentPassword && newPassword) {
      const user = await new Promise((res, rej) => User.findById(userId, (err, r) => err ? rej(err) : res(r[0])));
      
      const isMatch = await bcrypt.compare(currentPassword, user.password);
      if (!isMatch) return res.status(400).json({ success: false, message: 'Mot de passe actuel incorrect' });

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(newPassword, salt);
      
      await User.updateById(userId, { password: hashedPassword });
      return res.json({ success: true, message: 'Mot de passe mis à jour' });
    }

    // 2. Cas des informations simples
    const updateData = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;

    if (Object.keys(updateData).length > 0) {
      await User.updateById(userId, updateData);
      return res.json({ success: true, message: 'Profil mis à jour' });
    }

    res.status(400).json({ success: false, message: 'Aucune donnée fournie' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};


