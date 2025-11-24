import { Router } from "express";
import bcrypt from "bcrypt";
import { User } from "../model/user.model";

const router = Router();

router.post("/auth/delete-user", async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({
      where: { email },
      attributes: ['id', 'username', 'email', 'password'] // pra tentar garantir que a maldita senha venha
    });

    if (!user) {
      return res.status(404).json({ error: "Usuário não encontrado" });
    }

    // comparando senha do usuário com a senha digitada
    const hash = user.getDataValue('password');
    const isPasswordValid = await bcrypt.compare(password, hash);
    if (!isPasswordValid) {
      return res.status(401).json({ error: "Senha incorreta" });
    }

    const deletedCount = await User.destroy({ where: { id: user.id } });
    if (deletedCount === 0) {
      return res.status(500).json({ error: "Não foi possível deletar o usuário" });
    }

    res.status(200).json({ message: "Usuário deletado com sucesso" });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Erro ao realizar operação" });
  }
});

export default router;

