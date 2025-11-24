import { Router } from 'express';
import bcrypt from 'bcrypt'
import { User } from '../model/user.model';

const router = Router();

router.post('/auth/register', async (req: any, res: any) => {
  const { username, email, password } = req.body;
  try {
    const user = await User.findOne({ where: { email } });
    if (!user) {
      const hashedPassword = await bcrypt.hash(password, 10)
      const newUser = await User.create({ username, email, password: hashedPassword });
      res.status(201).json(newUser)
    } else {
      res.status(409).json({ error: "email de usuário já cadastrado"})
    }
  } catch (error: any) {
    res
      .status(400)
      .json({ error: error.message || "Não foi possível criar o usuário"});
  }
});

export default router;
