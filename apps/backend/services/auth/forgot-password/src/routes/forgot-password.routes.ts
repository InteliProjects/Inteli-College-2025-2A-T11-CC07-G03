import { Router } from "express";
import bcrypt from "bcrypt";
import { User } from "../model/user.model";

const router = Router();

router.post("/auth/reset-password", async (req, res) => {
  const { email, newPassword } = req.body;

  try {
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(404).json({ error: "Usuário não encontrado" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    const [numberOfAffectedRows] = await User.update(
      { password: hashedPassword },
      { where: { id: user.id } }
    );

    if (numberOfAffectedRows === 0) {
      return res.status(500).json({ error: "Não foi possível atualizar a senha" });
    }

    res.status(200).json({ message: "Senha atualizada com sucesso" });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Erro ao atualizar senha" });
  }
});

export default router;
