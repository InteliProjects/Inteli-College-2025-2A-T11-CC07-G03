// src/controller/ticket.controller.ts
import { Request, Response } from 'express';
import { Ticket } from '../model/ticket.model';

// helper mini: aceita id_user_associado ou id_usuario_associado
const getUserId = (b: any) =>
  b?.id_user_associado ?? b?.id_usuario_associado;

export const getTickets = async (_req: Request, res: Response) => {
  try {
    const rows = await Ticket.findAll();
    res.json(rows);
  } catch (e:any) {
    res.status(500).json({ error: e.message });
  }
};

export const getTicketById = async (req: Request, res: Response) => {
  try {
    const row = await Ticket.findByPk(Number(req.params.id));
    if (!row) return res.status(404).json({ error: 'Ticket não encontrado' });
    res.json(row);
  } catch (e:any) {
    res.status(500).json({ error: e.message });
  }
};

export const createTicket = async (req: Request, res: Response) => {
  try {
    const b = req.body;
    const userIdRaw = b.id_user_associado ?? b.id_usuario_associado;
    if (userIdRaw === undefined) {
      return res.status(400).json({ error: 'id_user_associado é obrigatório' });
    }
    if (b.preco === undefined) {
      return res.status(400).json({ error: 'preco é obrigatório' });
    }

    const ticket = await Ticket.create({
      status: b.status,
      id_user_associado: Number(userIdRaw),
      event: b.event,
      tipo_ingresso: b.tipo_ingresso,
      preco: Number(b.preco).toFixed(2), 
      descricao: b.descricao ?? null,
      local: b.local ?? null,
    });

    return res.status(201).json(ticket);
  } catch (e: any) {
    return res.status(400).json({ error: e.message });
  }
};


export const updateTicket = async (req: Request, res: Response) => {
  try {
    const row = await Ticket.findByPk(Number(req.params.id));
    if (!row) return res.status(404).json({ error: 'Ticket não encontrado' });

    const b = req.body;
    // patch simples: só inclui o que veio
    const patch: any = {};
    if (b.status !== undefined) patch.status = b.status;
    if (b.event !== undefined) patch.event = b.event;
    if (b.tipo_ingresso !== undefined) patch.tipo_ingresso = b.tipo_ingresso;
    if (b.descricao !== undefined) patch.descricao = b.descricao ?? null;
    if (b.local !== undefined) patch.local = b.local ?? null;

    if (b.preco !== undefined) patch.preco = Number(b.preco).toFixed(2);
    if (b.id_user_associado !== undefined || b.id_usuario_associado !== undefined) {
      patch.id_user_associado = Number(getUserId(b));
    }

    await row.update(patch);
    res.json(row);
  } catch (e:any) {
    res.status(400).json({ error: e.message });
  }
};

export const deleteTicket = async (req: Request, res: Response) => {
  try {
    const row = await Ticket.findByPk(Number(req.params.id));
    if (!row) return res.status(404).json({ error: 'Ticket não encontrado' });

    await row.destroy();

    res.status(200).json({ message: 'Ticket apagado com sucesso' });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
};

