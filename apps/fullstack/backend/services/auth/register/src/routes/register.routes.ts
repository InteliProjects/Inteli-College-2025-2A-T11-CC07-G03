import { Router } from "express";
import bcrypt from "bcrypt";
import { PutCommand, GetCommand } from "@aws-sdk/lib-dynamodb";
import { docClient, USERS_TABLE } from "../db/dynamodb";
import { v4 as uuidv4 } from "uuid";

const router = Router();

router.post("/auth/register", async (req, res) => {
  const { username, email, password } = req.body;

  try {
    // Verifica se o usuário já existe
    const existingUser = await docClient.send(
      new GetCommand({
        TableName: USERS_TABLE,
        Key: { email }
      })
    );

    if (existingUser.Item) {
      return res.status(400).json({ error: "Usuário já existe" });
    }

    // Hash da senha
    const hashedPassword = await bcrypt.hash(password, 10);

    // Cria o novo usuário
    const newUser = {
      id: uuidv4(),
      username,
      email,
      password: hashedPassword,
      createdAt: new Date().toISOString()
    };

    await docClient.send(
      new PutCommand({
        TableName: USERS_TABLE,
        Item: newUser
      })
    );

    res.status(201).json({ message: "Usuário registrado com sucesso" });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Erro ao registrar usuário" });
  }
});

export default router;