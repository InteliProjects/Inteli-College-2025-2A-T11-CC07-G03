import { Router } from "express";
import bcrypt from "bcrypt";
import { User } from "../model/user.model";

const router = Router();

router.post("/auth/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    // busca o usuário pelo email
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(404).json({ error: "Usuário não encontrado" });
    }

    // compara a senha enviada com o hash armazenado
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: "Senha incorreta" });
    }

    res.status(200).json({ message: "Login bem-sucedido" });
  } catch (error: any) {
    res
      .status(400)
      .json({ error: error.message || "Erro ao realizar login" });
  }
});

export default router;
