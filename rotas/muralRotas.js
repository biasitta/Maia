import express from "express";
import MuralController from "../controller/MuralController.js";

const exigirSessao = (req, res, next) =>
  req.session?.usuarioEmail ? next() : res.status(401).json({ mensagem: "Entre na sua conta para acessar o mural." });

const router = express.Router();

router.get("/", exigirSessao, MuralController.listar);
router.post("/", exigirSessao, MuralController.salvarPost);
router.post("/:id/curtir", exigirSessao, MuralController.curtirPost);
router.post("/:id/resposta", exigirSessao, MuralController.salvarResposta);

export default router;