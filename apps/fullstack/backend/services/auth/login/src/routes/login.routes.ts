import { Router } from "express";
import bcrypt from "bcrypt";
import { GetCommand } from "@aws-sdk/lib-dynamodb";
import { docClient, USERS_TABLE } from "../db/dynamodb";

const router = Router();

router.post("/auth/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    // Busca o usuário pelo email
    const result = await docClient.send(
      new GetCommand({
        TableName: USERS_TABLE,
        Key: { email }
      })
    );

    if (!result.Item) {
      return res.status(404).json({ error: "Usuário não encontrado" });
    }

    // Compara a senha
    const isPasswordValid = await bcrypt.compare(password, result.Item.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: "Senha incorreta" });
    }

    res.status(200).json({ 
      message: "Login bem-sucedido", 
      user: { 
        id: result.Item.id,
        email: result.Item.email, 
        username: result.Item.username 
      } 
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Erro ao realizar login" });
  }
});

export default router;